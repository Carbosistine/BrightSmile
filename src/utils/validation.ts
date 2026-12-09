import { MAX_ADVANCE_DAYS, addDays, isSunday, isValidDateStr, todayStr } from './dates';
import type { AppointmentFormValues } from '../types';

export type Errors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(v: string): boolean {
  return EMAIL_RE.test(v.trim());
}

export function isValidPhone(v: string): boolean {
  return /^\+?\d{7,15}$/.test(v.replace(/[\s()-]/g, ''));
}

export function validateLogin(v: { email: string; password: string }): Errors {
  const e: Errors = {};
  if (!v.email.trim()) e.email = 'Email is required.';
  else if (!isValidEmail(v.email)) e.email = 'Enter a valid email address.';
  if (!v.password) e.password = 'Password is required.';
  return e;
}

export function validateRegister(v: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
}): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Enter your full name (at least 2 characters).';
  if (!v.email.trim()) e.email = 'Email is required.';
  else if (!isValidEmail(v.email)) e.email = 'Enter a valid email address.';
  if (!v.phone.trim()) e.phone = 'Mobile number is required.';
  else if (!isValidPhone(v.phone)) e.phone = 'Enter a valid phone number (7-15 digits).';
  if (v.password.length < 6) e.password = 'Password must be at least 6 characters.';
  if (v.confirm !== v.password) e.confirm = 'Passwords do not match.';
  return e;
}

export function validateBooking(v: AppointmentFormValues): Errors {
  const e: Errors = {};
  if (!v.serviceId) e.serviceId = 'Please choose a service.';
  if (!v.date) e.date = 'Please choose a date.';
  else if (!isValidDateStr(v.date)) e.date = 'Enter a valid date.';
  else if (v.date < todayStr()) e.date = 'Date cannot be in the past.';
  else if (v.date > addDays(todayStr(), MAX_ADVANCE_DAYS))
    e.date = `Bookings open up to ${MAX_ADVANCE_DAYS} days ahead.`;
  else if (isSunday(v.date)) e.date = 'The clinic is closed on Sundays.';
  if (!v.time) e.time = 'Please pick a time slot.';
  if (!v.phone.trim()) e.phone = 'Contact number is required.';
  else if (!isValidPhone(v.phone)) e.phone = 'Enter a valid phone number (7-15 digits).';
  if (v.notes.length > 300) e.notes = 'Notes must be 300 characters or fewer.';
  return e;
}

export function validateServiceForm(v: {
  name: string;
  description: string;
  category: string;
  durationMins: string;
  price: string;
}): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 3) e.name = 'Name must be at least 3 characters.';
  if (v.description.trim().length < 10) e.description = 'Describe the service (at least 10 characters).';
  if (!v.category.trim()) e.category = 'Category is required.';
  const dur = Number(v.durationMins);
  if (!v.durationMins || !Number.isInteger(dur) || dur < 5 || dur > 480)
    e.durationMins = 'Enter whole minutes between 5 and 480.';
  const price = Number(v.price);
  if (v.price === '' || Number.isNaN(price) || price < 0) e.price = 'Enter a price of 0 or more.';
  return e;
}
