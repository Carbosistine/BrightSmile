import { collection, doc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SlotTakenError } from '../lib/errors';
import type { Appointment, AppointmentFormValues, AppointmentStatus, DentalService } from '../types';

const appointmentsCol = () => collection(db, 'appointments');

/** Slot document ID. One document per booked time guarantees no double booking. */
export function slotIdFor(date: string, time: string): string {
  return `${date}_${time.replace(':', '')}`;
}

function isPermissionDenied(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code: string }).code === 'permission-denied';
}

function fromSnap(id: string, data: Omit<Appointment, 'id'>): Appointment {
  return { id, ...data };
}

// ---------- READ ----------

/** Times already booked on a given date (from the public "slots" collection). */
export async function fetchBookedTimes(date: string): Promise<string[]> {
  const snap = await getDocs(query(collection(db, 'slots'), where('date', '==', date)));
  return snap.docs.map((d) => (d.data() as { time: string }).time);
}

export async function fetchMyAppointments(uid: string): Promise<Appointment[]> {
  const snap = await getDocs(query(appointmentsCol(), where('userId', '==', uid)));
  return snap.docs.map((d) => fromSnap(d.id, d.data() as Omit<Appointment, 'id'>));
}

export async function fetchAllAppointments(): Promise<Appointment[]> {
  const snap = await getDocs(appointmentsCol());
  return snap.docs.map((d) => fromSnap(d.id, d.data() as Omit<Appointment, 'id'>));
}

// ---------- CREATE ----------

interface Patient {
  uid: string;
  name: string;
  email: string;
}

export async function createAppointment(
  patient: Patient,
  service: DentalService,
  values: AppointmentFormValues,
): Promise<void> {
  const apptRef = doc(appointmentsCol());
  const slotId = slotIdFor(values.date, values.time);
  const batch = writeBatch(db);

  batch.set(apptRef, {
    userId: patient.uid,
    patientName: patient.name,
    patientEmail: patient.email,
    patientPhone: values.phone.trim(),
    serviceId: service.id,
    serviceName: service.name,
    durationMins: service.durationMins,
    date: values.date,
    time: values.time,
    slotId,
    notes: values.notes.trim(),
    status: 'pending',
    createdAt: Date.now(),
  });
  // Creating a slot that already exists is an "update", which the rules deny,
  // so the whole batch fails if someone else got there first.
  batch.set(doc(db, 'slots', slotId), {
    date: values.date,
    time: values.time,
    userId: patient.uid,
    appointmentId: apptRef.id,
  });

  try {
    await batch.commit();
  } catch (err) {
    if (isPermissionDenied(err)) throw new SlotTakenError();
    throw err;
  }
}

// ---------- UPDATE ----------

/** Edit/reschedule. Moves the slot reservation when the date or time changes. */
export async function updateAppointment(
  appt: Appointment,
  service: DentalService,
  values: AppointmentFormValues,
): Promise<void> {
  const newSlotId = slotIdFor(values.date, values.time);
  const moved = newSlotId !== appt.slotId;
  const batch = writeBatch(db);

  batch.update(doc(db, 'appointments', appt.id), {
    serviceId: service.id,
    serviceName: service.name,
    durationMins: service.durationMins,
    patientPhone: values.phone.trim(),
    date: values.date,
    time: values.time,
    slotId: newSlotId,
    notes: values.notes.trim(),
    // A changed time needs the clinic to confirm again.
    status: moved ? 'pending' : appt.status,
  });

  if (moved) {
    batch.delete(doc(db, 'slots', appt.slotId));
    batch.set(doc(db, 'slots', newSlotId), {
      date: values.date,
      time: values.time,
      userId: appt.userId,
      appointmentId: appt.id,
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    if (moved && isPermissionDenied(err)) throw new SlotTakenError();
    throw err;
  }
}

/** Confirm / complete / cancel. Cancelling frees the time slot again. */
export async function setAppointmentStatus(appt: Appointment, status: AppointmentStatus): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'appointments', appt.id), { status });
  if (status === 'cancelled' && appt.status !== 'cancelled') {
    batch.delete(doc(db, 'slots', appt.slotId));
  }
  await batch.commit();
}

// ---------- DELETE ----------

export async function deleteAppointment(appt: Appointment): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'appointments', appt.id));
  // A cancelled appointment has already released its slot.
  if (appt.status !== 'cancelled') batch.delete(doc(db, 'slots', appt.slotId));
  await batch.commit();
}
