import { useEffect, useState, type FormEvent } from 'react';
import { navigate } from '@/lib/router';
import { ArrowLeft, Save, Loader2, Upload, X, FileText, Tag as TagIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { createDocument, updateDocument, fetchDocument, uploadFile, deleteFile } from '@/lib/documents';
import { CATEGORIES, PRIORITIES, type Priority, type DocumentInput } from '@/lib/types';
import { categoryIcon } from '@/lib/categoryMeta';

export function DocumentFormPage({ id }: { id?: string }) {
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [country, setCountry] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [priority, setPriority] = useState<Priority>('medium');
  const [file, setFile] = useState<File | null>(null);
  const [existingFileName, setExistingFileName] = useState<string | null>(null);
  const [existingFilePath, setExistingFilePath] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchDocument(id)
      .then((d) => {
        if (!d) return;
        setName(d.name);
        setCategory(d.category);
        setIssueDate(d.issue_date ?? '');
        setExpiryDate(d.expiry_date ?? '');
        setCountry(d.country ?? '');
        setDocNumber(d.document_number ?? '');
        setDescription(d.description ?? '');
        setTags(d.tags ?? []);
        setPriority(d.priority);
        setExistingFileName(d.file_name);
        setExistingFilePath(d.file_path);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast('Le nom du document est requis', 'error');
      return;
    }
    if (!user) return;
    setSaving(true);
    try {
      let filePath = existingFilePath;
      let fileName = existingFileName;
      let fileType: string | null = null;

      if (file) {
        if (existingFilePath) {
          await deleteFile(existingFilePath).catch(() => {});
        }
        filePath = await uploadFile(file, user.id);
        fileName = file.name;
        fileType = file.type;
      }

      const input: DocumentInput = {
        name: name.trim(),
        category,
        issue_date: issueDate || null,
        expiry_date: expiryDate || null,
        country: country.trim() || null,
        document_number: docNumber.trim() || null,
        description: description.trim() || null,
        tags,
        priority,
        file_path: filePath,
        file_name: fileName,
        file_type: fileType,
      };

      if (isEdit && id) {
        await updateDocument(id, input);
        toast('Document mis à jour', 'success');
      } else {
        await createDocument(input);
        toast('Document ajouté', 'success');
      }
      navigate('/documents');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <button
        onClick={() => navigate(isEdit ? `/documents/${id}` : '/documents')}
        className="btn-ghost !px-2"
      >
        <ArrowLeft className="h-4 w-4" /> Retour
      </button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEdit ? 'Modifier le document' : 'Ajouter un document'}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {isEdit ? 'Mettez à jour les informations de votre document.' : 'Renseignez les informations de votre document.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-5 space-y-5">
        {/* Category quick pick */}
        <div>
          <label className="label">Catégorie</label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((c) => {
              const Icon = categoryIcon(c);
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-all ${
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                      : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-center leading-tight">{c}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="name">Nom du document *</label>
          <input
            id="name"
            required
            className="input"
            placeholder="Ex: Passeport français"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="issue">Date d'émission</label>
            <input id="issue" type="date" className="input" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="expiry">Date d'expiration</label>
            <input id="expiry" type="date" className="input" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="country">Pays</label>
            <input id="country" className="input" placeholder="Ex: France" value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="docnum">Numéro du document</label>
            <input id="docnum" className="input" placeholder="Ex: 12AB34567" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="label">Priorité</label>
          <div className="flex gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                  priority === p.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                    : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="label">Tags</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                className="input pl-10"
                placeholder="Ajouter un tag et appuyer sur Entrée"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
            </div>
            <button type="button" onClick={addTag} className="btn-secondary">Ajouter</button>
          </div>
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span key={t} className="badge bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {t}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((x) => x !== t))}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="label" htmlFor="desc">Description</label>
          <textarea
            id="desc"
            rows={3}
            className="input resize-none"
            placeholder="Notes ou détails supplémentaires..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* File upload */}
        <div>
          <label className="label">Fichier (PDF ou image)</label>
          {existingFileName && !file && (
            <div className="mb-2 flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
              <FileText className="h-4 w-4 text-gray-400" />
              <span className="text-sm flex-1 truncate">{existingFileName}</span>
              <button
                type="button"
                onClick={() => {
                  setExistingFileName(null);
                  setExistingFilePath(null);
                }}
                className="text-gray-400 hover:text-red-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <label className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 px-4 py-6 cursor-pointer hover:border-brand-400 transition-colors dark:border-gray-700 dark:hover:border-brand-600">
            {file ? (
              <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                <FileText className="h-5 w-5 text-brand-500" />
                <span className="font-medium">{file.name}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setFile(null);
                  }}
                  className="ml-2 text-gray-400 hover:text-red-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                <Upload className="h-6 w-6 text-gray-400" />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Cliquez pour sélectionner un fichier
                </span>
                <span className="text-xs text-gray-400">PDF, PNG, JPG (max 10 Mo)</span>
              </>
            )}
            <input
              type="file"
              accept="application/pdf,image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f && f.size > 10 * 1024 * 1024) {
                  toast('Le fichier dépasse 10 Mo', 'error');
                  return;
                }
                setFile(f ?? null);
              }}
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate('/documents')} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isEdit ? 'Enregistrer' : 'Ajouter'}
          </button>
        </div>
      </form>
    </div>
  );
}
