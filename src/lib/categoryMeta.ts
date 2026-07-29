import { Plane, CreditCard, Car, FileText, Shield, FileSignature, GraduationCap, Receipt, Stethoscope, Stamp, FileQuestion, type LucideIcon } from 'lucide-react';
import { CATEGORIES } from '@/lib/types';

const ICONS: Record<string, LucideIcon> = {
  'Passeport': Plane,
  "Carte d'identité": CreditCard,
  'Permis de conduire': Car,
  'Carte grise': Car,
  'Assurance': Shield,
  'Contrat': FileSignature,
  'Diplôme': GraduationCap,
  'Facture': Receipt,
  'Certificat médical': Stethoscope,
  'Visa': Stamp,
  'Autre': FileQuestion,
};

const COLORS: Record<string, string> = {
  'Passeport': 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  "Carte d'identité": 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  'Permis de conduire': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  'Carte grise': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  'Assurance': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  'Contrat': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  'Diplôme': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  'Facture': 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  'Certificat médical': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  'Visa': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
  'Autre': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export function categoryIcon(category: string): LucideIcon {
  return ICONS[category] ?? FileText;
}

export function categoryColor(category: string): string {
  return COLORS[category] ?? COLORS['Autre'];
}

export function allCategoryIcons() {
  return CATEGORIES.map((c) => ({ name: c, Icon: ICONS[c] ?? FileText, color: COLORS[c] }));
}
