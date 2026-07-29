export type Priority = 'low' | 'medium' | 'high';

export const CATEGORIES = [
  'Passeport',
  "Carte d'identité",
  'Permis de conduire',
  'Carte grise',
  'Assurance',
  'Contrat',
  'Diplôme',
  'Facture',
  'Certificat médical',
  'Visa',
  'Autre',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Faible', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  { value: 'medium', label: 'Moyenne', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300' },
  { value: 'high', label: 'Élevée', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
];

export interface Document {
  id: string;
  user_id: string;
  name: string;
  category: string;
  issue_date: string | null;
  expiry_date: string | null;
  country: string | null;
  document_number: string | null;
  description: string | null;
  tags: string[];
  priority: Priority;
  file_path: string | null;
  file_name: string | null;
  file_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentInput {
  name: string;
  category: string;
  issue_date: string | null;
  expiry_date: string | null;
  country: string | null;
  document_number: string | null;
  description: string | null;
  tags: string[];
  priority: Priority;
  file_path?: string | null;
  file_name?: string | null;
  file_type?: string | null;
}

export type ExpiryStatus = 'expired' | 'today' | '7days' | '15days' | '30days' | 'safe' | 'none';

export function getExpiryStatus(expiryDate: string | null): ExpiryStatus {
  if (!expiryDate) return 'none';
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffMs = expiry.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'expired';
  if (diffDays === 0) return 'today';
  if (diffDays <= 7) return '7days';
  if (diffDays <= 15) return '15days';
  if (diffDays <= 30) return '30days';
  return 'safe';
}

export const EXPIRY_LABELS: Record<ExpiryStatus, string> = {
  expired: 'Expiré',
  today: "Expire aujourd'hui",
  '7days': 'Expire dans 7 jours',
  '15days': 'Expire dans 15 jours',
  '30days': 'Expire dans 30 jours',
  safe: 'Valide',
  none: 'Sans expiration',
};
