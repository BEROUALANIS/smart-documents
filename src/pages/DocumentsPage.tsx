import { useEffect, useMemo, useState } from 'react';
import { Plus, SlidersHorizontal, X, FolderOpen, Filter } from 'lucide-react';
import { fetchDocuments } from '@/lib/documents';
import type { Document, ExpiryStatus } from '@/lib/types';
import { CATEGORIES, getExpiryStatus, PRIORITIES } from '@/lib/types';
import { Loading, EmptyState } from '@/components/ui/States';
import { DocumentCard } from '@/components/DocumentCard';
import { useSearch } from '@/context/SearchContext';
import { navigate } from '@/lib/router';

type SortKey = 'recent' | 'name' | 'expiry';

export function DocumentsPage() {
  const { search, setSearch } = useSearch();
  const [docs, setDocs] = useState<Document[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('all');
  const [country, setCountry] = useState('all');
  const [status, setStatus] = useState<ExpiryStatus | 'all'>('all');
  const [priority, setPriority] = useState('all');
  const [sort, setSort] = useState<SortKey>('recent');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchDocuments()
      .then(setDocs)
      .catch((e) => setError(e.message));
  }, []);

  const countries = useMemo(() => {
    if (!docs) return [];
    return [...new Set(docs.map((d) => d.country).filter(Boolean))] as string[];
  }, [docs]);

  const filtered = useMemo(() => {
    if (!docs) return [];
    let result = docs;
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          (d.country ?? '').toLowerCase().includes(q) ||
          (d.document_number ?? '').toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (category !== 'all') result = result.filter((d) => d.category === category);
    if (country !== 'all') result = result.filter((d) => d.country === country);
    if (priority !== 'all') result = result.filter((d) => d.priority === priority);
    if (status !== 'all') result = result.filter((d) => getExpiryStatus(d.expiry_date) === status);

    const sorted = [...result];
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'expiry')
      sorted.sort((a, b) => {
        if (!a.expiry_date) return 1;
        if (!b.expiry_date) return -1;
        return new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime();
      });
    else sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return sorted;
  }, [docs, search, category, country, status, priority, sort]);

  const clearFilters = () => {
    setCategory('all');
    setCountry('all');
    setStatus('all');
    setPriority('all');
    setSearch('');
  };

  const hasFilters = category !== 'all' || country !== 'all' || status !== 'all' || priority !== 'all' || search;

  if (error) return <div className="text-red-500 text-sm">Erreur: {error}</div>;
  if (!docs) return <Loading />;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mes documents</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {filtered.length} document{filtered.length > 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => navigate('/documents/new')} className="btn-primary">
          <Plus className="h-4 w-4" /> Ajouter
        </button>
      </div>

      {/* Filter bar */}
      <div className="card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowFilters((s) => !s)}
            className={`btn-secondary !py-2 ${showFilters ? 'border-brand-400 text-brand-600' : ''}`}
          >
            <SlidersHorizontal className="h-4 w-4" /> Filtres
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="input !w-auto !py-2"
          >
            <option value="recent">Plus récents</option>
            <option value="name">Nom (A-Z)</option>
            <option value="expiry">Date d'expiration</option>
          </select>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost !py-2 text-gray-500">
              <X className="h-4 w-4" /> Effacer
            </button>
          )}
        </div>

        {showFilters && (
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in">
            <div>
              <label className="label">Catégorie</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
                <option value="all">Toutes</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Pays</label>
              <select value={country} onChange={(e) => setCountry(e.target.value)} className="input">
                <option value="all">Tous</option>
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Expiration</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ExpiryStatus | 'all')}
                className="input"
              >
                <option value="all">Toutes</option>
                <option value="expired">Expiré</option>
                <option value="today">Aujourd'hui</option>
                <option value="7days">7 jours</option>
                <option value="15days">15 jours</option>
                <option value="30days">30 jours</option>
                <option value="safe">Valide</option>
                <option value="none">Sans expiration</option>
              </select>
            </div>
            <div>
              <label className="label">Priorité</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input">
                <option value="all">Toutes</option>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="card p-6">
          {docs.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title="Aucun document"
              description="Vous n'avez pas encore ajouté de document. Commencez maintenant."
              action={
                <button onClick={() => navigate('/documents/new')} className="btn-primary">
                  <Plus className="h-4 w-4" /> Ajouter un document
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={Filter}
              title="Aucun résultat"
              description="Aucun document ne correspond à votre recherche. Essayez de modifier les filtres."
              action={
                <button onClick={clearFilters} className="btn-secondary">
                  Effacer les filtres
                </button>
              }
            />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      )}
    </div>
  );
}
