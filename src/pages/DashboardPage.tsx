import { useEffect, useMemo, useState } from 'react';
import { FileText, AlertTriangle, Clock, Plus, FolderOpen, Sparkles, CalendarClock, TrendingUp } from 'lucide-react';
import { fetchDocuments } from '@/lib/documents';
import type { Document } from '@/lib/types';
import { getExpiryStatus, CATEGORIES } from '@/lib/types';
import { categoryColor } from '@/lib/categoryMeta';
import { Loading, EmptyState } from '@/components/ui/States';
import { DocumentCard } from '@/components/DocumentCard';
import { navigate } from '@/lib/router';

export function DashboardPage() {
  const [docs, setDocs] = useState<Document[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDocuments()
      .then(setDocs)
      .catch((e) => setError(e.message));
  }, []);

  const stats = useMemo(() => {
    if (!docs) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    let expired = 0;
    let expiring30 = 0;
    const byCategory: Record<string, number> = {};
    for (const d of docs) {
      byCategory[d.category] = (byCategory[d.category] ?? 0) + 1;
      const status = getExpiryStatus(d.expiry_date);
      if (status === 'expired') expired++;
      if (['today', '7days', '15days', '30days'].includes(status)) expiring30++;
    }
    return { total: docs.length, expired, expiring30, byCategory };
  }, [docs]);

  const upcoming = useMemo(() => {
    if (!docs) return [];
    return docs
      .filter((d) => d.expiry_date)
      .map((d) => ({ ...d, status: getExpiryStatus(d.expiry_date) }))
      .filter((d) => d.status !== 'expired' && d.status !== 'safe' && d.status !== 'none')
      .sort((a, b) => new Date(a.expiry_date!).getTime() - new Date(b.expiry_date!).getTime())
      .slice(0, 5);
  }, [docs]);

  const alerts = useMemo(() => {
    if (!docs) return [];
    return docs
      .filter((d) => d.expiry_date)
      .map((d) => ({ doc: d, status: getExpiryStatus(d.expiry_date) }))
      .filter((x) => ['expired', 'today', '7days', '15days', '30days'].includes(x.status))
      .sort((a, b) => new Date(a.doc.expiry_date!).getTime() - new Date(b.doc.expiry_date!).getTime())
      .slice(0, 6);
  }, [docs]);

  if (error) return <div className="text-red-500 text-sm">Erreur: {error}</div>;
  if (!stats) return <Loading />;

  const maxCat = Math.max(...Object.values(stats.byCategory), 1);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Vue d'ensemble de vos documents
          </p>
        </div>
        <button onClick={() => navigate('/documents/new')} className="btn-primary">
          <Plus className="h-4 w-4" /> Ajouter un document
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FileText}
          label="Total documents"
          value={stats.total}
          color="brand"
          onClick={() => navigate('/documents')}
        />
        <StatCard
          icon={AlertTriangle}
          label="Documents expirés"
          value={stats.expired}
          color="red"
          onClick={() => navigate('/documents?filter=expired')}
        />
        <StatCard
          icon={Clock}
          label="Expirent sous 30 jours"
          value={stats.expiring30}
          color="amber"
          onClick={() => navigate('/documents?filter=expiring')}
        />
        <StatCard
          icon={Sparkles}
          label="Assistant IA"
          value="—"
          color="brand"
          onClick={() => navigate('/assistant')}
          isAction
        />
      </div>

      {stats.total === 0 ? (
        <div className="card p-6">
          <EmptyState
            icon={FolderOpen}
            title="Aucun document pour le moment"
            description="Commencez par ajouter votre premier document administratif pour suivre ses dates d'expiration."
            action={
              <button onClick={() => navigate('/documents/new')} className="btn-primary">
                <Plus className="h-4 w-4" /> Ajouter un document
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart by category */}
          <div className="card p-5 lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-4 w-4 text-brand-500" />
              <h2 className="font-semibold">Documents par catégorie</h2>
            </div>
            <div className="space-y-2.5">
              {CATEGORIES.filter((c) => stats.byCategory[c]).map((cat) => {
                const count = stats.byCategory[cat];
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 dark:text-gray-400 w-32 truncate shrink-0">{cat}</span>
                    <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden">
                      <div
                        className={`h-full rounded-md transition-all duration-500 ${categoryColor(cat)}`}
                        style={{ width: `${(count / maxCat) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming expirations */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CalendarClock className="h-4 w-4 text-amber-500" />
              <h2 className="font-semibold">Prochaines expirations</h2>
            </div>
            {upcoming.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 py-4 text-center">
                Aucune expiration à venir
              </p>
            ) : (
              <ul className="space-y-2">
                {upcoming.map((d) => (
                  <li key={d.id}>
                    <button
                      onClick={() => navigate(`/documents/${d.id}`)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{d.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{d.category}</p>
                      </div>
                      <span className="text-xs text-amber-600 dark:text-amber-400 shrink-0">
                        {new Date(d.expiry_date!).toLocaleDateString('fr-FR')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <h2 className="font-semibold">Alertes d'expiration</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {alerts.map(({ doc, status }) => {
              const color =
                status === 'expired' || status === 'today'
                  ? 'border-red-200 bg-red-50 dark:border-red-900/40 dark:bg-red-900/20'
                  : status === '7days'
                  ? 'border-orange-200 bg-orange-50 dark:border-orange-900/40 dark:bg-orange-900/20'
                  : 'border-amber-200 bg-amber-50 dark:border-amber-900/40 dark:bg-amber-900/20';
              return (
                <button
                  key={doc.id}
                  onClick={() => navigate(`/documents/${doc.id}`)}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-left transition-all hover:shadow-soft ${color}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{doc.name}</p>
                    <p className="text-xs opacity-80">{doc.category}</p>
                  </div>
                  <span className="text-xs font-medium shrink-0">
                    {new Date(doc.expiry_date!).toLocaleDateString('fr-FR')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent documents */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Derniers documents ajoutés</h2>
          <button
            onClick={() => navigate('/documents')}
            className="text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            Voir tout
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {docs!.slice(0, 6).map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  onClick,
  isAction,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  color: 'brand' | 'red' | 'amber';
  onClick?: () => void;
  isAction?: boolean;
}) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
  };
  return (
    <button
      onClick={onClick}
      className="card p-4 text-left hover:shadow-card transition-all duration-200 group"
    >
      <div className="flex items-center justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
        {isAction && <Plus className="h-4 w-4 text-gray-300 group-hover:text-brand-500" />}
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </button>
  );
}
