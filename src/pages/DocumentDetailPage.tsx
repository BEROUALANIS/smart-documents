import { useEffect, useState } from 'react';
import { ArrowLeft, Pencil, Trash2, Download, Loader2, FileText, Calendar, MapPin, Hash, Tag, AlertTriangle, Paperclip, ShieldCheck } from 'lucide-react';
import { fetchDocument, deleteDocument, deleteFile, getFilePublicUrl } from '@/lib/documents';
import type { Document as Doc } from '@/lib/types';
import { getExpiryStatus, EXPIRY_LABELS, PRIORITIES } from '@/lib/types';
import { categoryIcon, categoryColor } from '@/lib/categoryMeta';
import { Loading, EmptyState } from '@/components/ui/States';
import { useToast } from '@/context/ToastContext';
import { navigate } from '@/lib/router';

export function DocumentDetailPage({ id }: { id: string }) {
  const { toast } = useToast();
  const [doc, setDoc] = useState<Doc | null | undefined>(undefined);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchDocument(id)
      .then(async (d) => {
        setDoc(d);
        if (d?.file_path) {
          const url = await getFilePublicUrl(d.file_path);
          setFileUrl(url);
        }
      })
      .catch(() => setDoc(null));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (doc?.file_path) await deleteFile(doc.file_path).catch(() => {});
      await deleteDocument(id);
      toast('Document supprimé', 'success');
      navigate('/documents');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erreur lors de la suppression', 'error');
      setDeleting(false);
    }
  };

  if (doc === undefined) return <Loading />;
  if (doc === null) {
    return (
      <div className="card p-6">
        <EmptyState icon={FileText} title="Document introuvable" description="Ce document n'existe pas ou a été supprimé." />
      </div>
    );
  }

  const Icon = categoryIcon(doc.category);
  const status = getExpiryStatus(doc.expiry_date);
  const priority = PRIORITIES.find((p) => p.value === doc.priority);
  const isImage = doc.file_type?.startsWith('image/');
  const isPdf = doc.file_type === 'application/pdf';

  const statusColor =
    status === 'expired' || status === 'today'
      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
      : status === '7days'
      ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
      : status === '15days' || status === '30days'
      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
      : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      <button onClick={() => navigate('/documents')} className="btn-ghost !px-2">
        <ArrowLeft className="h-4 w-4" /> Retour
      </button>

      {/* Header card */}
      <div className="card p-5">
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ${categoryColor(doc.category)}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold tracking-tight">{doc.name}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{doc.category}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`badge ${statusColor}`}>
                {status === 'expired' && <AlertTriangle className="h-3 w-3" />}
                {EXPIRY_LABELS[status]}
              </span>
              {priority && <span className={`badge ${priority.color}`}>Priorité {priority.label.toLowerCase()}</span>}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => navigate(`/documents/${doc.id}/edit`)} className="btn-secondary">
            <Pencil className="h-4 w-4" /> Modifier
          </button>
          {fileUrl && (
            <a href={fileUrl} download={doc.file_name ?? undefined} target="_blank" rel="noreferrer" className="btn-secondary">
              <Download className="h-4 w-4" /> Télécharger
            </a>
          )}
          <button onClick={() => setConfirmDelete(true)} className="btn-danger">
            <Trash2 className="h-4 w-4" /> Supprimer
          </button>
        </div>
      </div>

      {/* File preview */}
      {fileUrl && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Paperclip className="h-4 w-4 text-gray-400" />
            <h2 className="font-semibold text-sm">Fichier joint</h2>
          </div>
          {isImage ? (
            <img src={fileUrl} alt={doc.file_name ?? 'Aperçu'} className="rounded-lg max-h-96 mx-auto" />
          ) : isPdf ? (
            <iframe src={fileUrl} title="Aperçu PDF" className="w-full h-96 rounded-lg border border-gray-200 dark:border-gray-700" />
          ) : (
            <a href={fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
              <FileText className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-brand-600 dark:text-brand-400">{doc.file_name ?? 'Ouvrir le fichier'}</span>
            </a>
          )}
        </div>
      )}

      {/* Details */}
      <div className="card p-5">
        <h2 className="font-semibold text-sm mb-3">Informations</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          <DetailItem icon={Calendar} label="Date d'émission" value={doc.issue_date ? new Date(doc.issue_date).toLocaleDateString('fr-FR') : '—'} />
          <DetailItem icon={Calendar} label="Date d'expiration" value={doc.expiry_date ? new Date(doc.expiry_date).toLocaleDateString('fr-FR') : '—'} />
          <DetailItem icon={MapPin} label="Pays" value={doc.country ?? '—'} />
          <DetailItem icon={Hash} label="Numéro" value={doc.document_number ?? '—'} />
        </dl>

        {doc.tags.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="h-4 w-4 text-gray-400" />
              <span className="text-sm font-medium">Tags</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {doc.tags.map((t) => (
                <span key={t} className="badge bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">{t}</span>
              ))}
            </div>
          </div>
        )}

        {doc.description && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <span className="text-sm font-medium">Description</span>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{doc.description}</p>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2 text-xs text-gray-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Ajouté le {new Date(doc.created_at).toLocaleDateString('fr-FR')}
        </div>
      </div>

      {/* Delete modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in" onClick={() => setConfirmDelete(false)}>
          <div className="card p-5 max-w-sm w-full animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="font-semibold">Supprimer ce document ?</h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Cette action est irréversible. Le document et son fichier seront définitivement supprimés.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(false)} className="btn-secondary">Annuler</button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger">
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
      <div>
        <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
        <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">{value}</dd>
      </div>
    </div>
  );
}
