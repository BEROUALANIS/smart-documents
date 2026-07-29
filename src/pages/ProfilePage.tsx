import { useEffect, useState } from 'react';
import { User as UserIcon, Mail, Calendar, FileText, Loader2, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { fetchDocuments } from '@/lib/documents';
import { Loading } from '@/components/ui/States';
import { getExpiryStatus } from '@/lib/types';

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<{ total: number; expired: number } | null>(null);

  useEffect(() => {
    fetchDocuments()
      .then((docs) => {
        const expired = docs.filter((d) => getExpiryStatus(d.expiry_date) === 'expired').length;
        setStats({ total: docs.length, expired });
      })
      .catch(() => setStats({ total: 0, expired: 0 }));
  }, []);

  if (!user) return <Loading />;

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profil</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Vos informations personnelles</p>
      </div>

      {/* Profile card */}
      <div className="card p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-2xl font-bold dark:bg-brand-900/40 dark:text-brand-300">
            {user.email![0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-semibold">{user.email}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Membre depuis le {new Date(user.created_at).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-sm">Informations du compte</h3>
        <div className="space-y-3">
          <Row icon={Mail} label="Email" value={user.email ?? '—'} />
          <Row icon={UserIcon} label="Identifiant" value={user.id.slice(0, 8) + '...'} />
          <Row icon={Calendar} label="Inscrit le" value={new Date(user.created_at).toLocaleDateString('fr-FR')} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 text-gray-400 mb-1">
            <FileText className="h-4 w-4" />
            <span className="text-xs">Documents</span>
          </div>
          {stats ? <p className="text-2xl font-bold">{stats.total}</p> : <Loader2 className="h-5 w-5 animate-spin text-gray-400" />}
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 text-gray-400 mb-1">
            <FileText className="h-4 w-4" />
            <span className="text-xs">Expirés</span>
          </div>
          {stats ? <p className="text-2xl font-bold text-red-500">{stats.expired}</p> : <Loader2 className="h-5 w-5 animate-spin text-gray-400" />}
        </div>
      </div>

      {/* Sign out */}
      <div className="card p-5">
        <button
          onClick={async () => {
            await signOut();
            toast('Déconnecté', 'info');
          }}
          className="btn-secondary w-full text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <LogOut className="h-4 w-4" /> Se déconnecter
        </button>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <Icon className="h-4 w-4 text-gray-400 shrink-0" />
      <span className="text-sm text-gray-500 dark:text-gray-400 w-24">{label}</span>
      <span className="text-sm font-medium text-gray-900 dark:text-gray-100 flex-1 truncate">{value}</span>
    </div>
  );
}
