import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { DentalService, ServiceInput } from '../types';

const servicesCol = () => collection(db, 'services');

/** Shown (read-only) until an admin loads/creates real services in Firestore. */
export const DEFAULT_SERVICES: ServiceInput[] = [
  { name: 'Dental Consultation', category: 'General', durationMins: 30, price: 500, description: 'Oral examination, diagnosis and a personalised treatment plan.' },
  { name: 'Oral Prophylaxis (Cleaning)', category: 'Preventive', durationMins: 45, price: 1200, description: 'Professional scaling and polishing to remove plaque, tartar and stains.' },
  { name: 'Tooth Filling', category: 'Restorative', durationMins: 45, price: 1500, description: 'Tooth-coloured composite filling to repair cavities and chips.' },
  { name: 'Tooth Extraction', category: 'Surgical', durationMins: 45, price: 1500, description: 'Gentle, local-anaesthetic extraction of damaged or problem teeth.' },
  { name: 'Teeth Whitening', category: 'Cosmetic', durationMins: 60, price: 6000, description: 'In-clinic whitening for a visibly brighter smile in a single visit.' },
  { name: 'Root Canal Treatment', category: 'Restorative', durationMins: 90, price: 8000, description: 'Removes infected pulp to relieve pain and save the natural tooth.' },
  { name: 'Braces Consultation', category: 'Orthodontics', durationMins: 30, price: 1000, description: 'Assessment of bite and alignment with orthodontic options explained.' },
  { name: 'Dental X-Ray', category: 'General', durationMins: 15, price: 600, description: 'Digital periapical or panoramic imaging for accurate diagnosis.' },
];

export async function fetchServices(): Promise<DentalService[]> {
  const snap = await getDocs(servicesCol());
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as ServiceInput) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createService(input: ServiceInput): Promise<void> {
  await addDoc(servicesCol(), input);
}

export async function updateService(id: string, input: ServiceInput): Promise<void> {
  await updateDoc(doc(db, 'services', id), { ...input });
}

export async function deleteService(id: string): Promise<void> {
  await deleteDoc(doc(db, 'services', id));
}

export async function seedDefaultServices(): Promise<void> {
  const batch = writeBatch(db);
  DEFAULT_SERVICES.forEach((s) => batch.set(doc(servicesCol()), s));
  await batch.commit();
}
