import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<UserProfile | null>;
  signUp: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data() as Omit<UserProfile, 'uid'>;
  return { uid, ...data };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  // While registering we write the profile ourselves, so the listener must not overwrite it.
  const registering = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && !registering.current) {
        try {
          setProfile(await fetchProfile(firebaseUser.uid));
        } catch {
          setProfile(null);
        }
      } else if (!firebaseUser) {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isAdmin: profile?.role === 'admin',
      async signIn(email, password) {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        let p: UserProfile | null = null;
        try {
          p = await fetchProfile(cred.user.uid);
        } catch {
          p = null;
        }
        setProfile(p);
        return p;
      },
      async signUp(name, email, phone, password) {
        registering.current = true;
        try {
          const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
          await updateProfile(cred.user, { displayName: name.trim() });
          const data = {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            role: 'patient' as const,
            createdAt: Date.now(),
          };
          await setDoc(doc(db, 'users', cred.user.uid), data);
          setProfile({ uid: cred.user.uid, name: data.name, email: data.email, phone: data.phone, role: 'patient' });
        } finally {
          registering.current = false;
        }
      },
      async logOut() {
        await signOut(auth);
      },
    }),
    [user, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
