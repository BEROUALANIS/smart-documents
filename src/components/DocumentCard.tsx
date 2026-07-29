import { Calendar, MapPin, Tag, AlertTriangle, Paperclip, ChevronRight } from 'lucide-react';
import type { Document as Doc } from '@/lib/types';
import { getExpiryStatus, EXPIRY_LABELS, PRIORITIES } from '@/lib/types';
import { categoryIcon, categoryColor } from '@/lib/categoryMeta';
import { navigate } from '@/lib/router';

const STATUS_STYLES: Record<string, string> = {
  expired: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  today: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  '7days': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  '15days': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  '30days': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  safe: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  none: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

export function DocumentCard({ doc }: { doc: Doc }) {
  const Icon = categoryIcon(doc.category);
  const status = getExpiryStatus(doc.expiry_date);
  const priority = PRIORITIES.find((p) => p.value === doc.priority);

  return (
    <button
      onClick={() => navigate(`/documents/${doc.id}`)}
      className="card p-4 text-left hover:shadow-card hover:border-brand-200 dark:hover:border-brand-800 transition-all duration-200 group animate-fade-in"
    >
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${categoryColor(doc.category)}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {doc.name}
            </h3>
            <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-brand-500 transition-colors shrink-0" />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{doc.category}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={`badge ${STATUS_STYLES[status]}`}>
          {status === 'expired' && <AlertTriangle className="h-3 w-3" />}
          {EXPIRY_LABELS[status]}
        </span>
        {priority && <span className={`badge ${priority.color}`}>{priority.label}</span>}
      </div>

      <div className="mt-3 space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
        {doc.expiry_date && (
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            Expire le {new Date(doc.expiry_date).toLocaleDateString('fr-FR')}
          </div>
        )}
        {doc.country && (
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {doc.country}
          </div>
        )}
        {doc.tags.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5" />
            {doc.tags.slice(0, 3).join(', ')}
            {doc.tags.length > 3 && ` +${doc.tags.length - 3}`}
          </div>
        )}
        {doc.file_name && (
          <div className="flex items-center gap-1.5">
            <Paperclip className="h-3.5 w-3.5" />
            <span className="truncate">{doc.file_name}</span>
          </div>
        )}
      </div>
    </button>
  );
}
