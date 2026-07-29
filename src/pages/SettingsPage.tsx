import { Moon, Sun, Bell, Shield, Globe, Trash2, Loader2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { navigate } from '@/lib/router';

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const [purging, setPurging] = useState(false);

  const purgeAll = async () => {
    if (!user) return;
    setPurging(true);
    try {
      const { error } = await supabase.from('documents').delete().eq('user_id', user.id);
      if (error) throw error;
      toast('Tous vos documents ont été supprimés', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erreur', 'error');
    } finally {
      setPurging(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Paramètres</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Personnalisez votre expérience</p>
      </div>

      {/* Appearance */}
      <div className="card p-5">
        <h3 className="font-semibold text-sm mb-3">Apparence</h3>
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 transition-colors"
        >
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon className="h-5 w-5 text-brand-500" /> : <Sun className="h-5 w-5 text-amber-500" />}
            <div className="text-left">
              <p className="text-sm font-medium">Thème {theme === 'dark' ? 'sombre' : 'clair'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Basculer vers le thème {theme === 'dark' ? 'clair' : 'sombre'}</p>
            </div>
          </div>
          <span className="text-xs text-gray-400">Cliquer pour changer</span>
        </button>
      </div>

      {/* Notifications */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Bell className="h-4 w-4 text-gray-400" />
          <h3 className="font-semibold text-sm">Rappels d'expiration</h3>
        </div>
        <div className="space-y-2">
          {[
            { label: '30 jours avant expiration', color: 'bg-yellow-500' },
            { label: '15 jours avant expiration', color: 'bg-amber-500' },
            { label: '7 jours avant expiration', color: 'bg-orange-500' },
            { label: "Le jour de l'expiration", color: 'bg-red-500' },
            { label: 'Documents déjà expirés', color: 'bg-red-600' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 py-2">
              <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
              <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
              <span className="ml-auto text-xs text-gray-400">Affiché sur le tableau de bord</span>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="h-4 w-4 text-gray-400" />
          <h3 className="font-semibold text-sm">Sécurité</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Authentification</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Vos données sont protégées par mot de passe</p>
            </div>
            <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">Actif</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Isolation des données</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Chaque utilisateur ne voit que ses documents</p>
            </div>
            <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">RLS</span>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="card p-5 border-red-200 dark:border-red-900/50">
        <div className="flex items-center gap-2 mb-3">
          <Trash2 className="h-4 w-4 text-red-500" />
          <h3 className="font-semibold text-sm text-red-600 dark:text-red-400">Zone de danger</h3>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Supprimer tous mes documents</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Action irréversible. Tous vos documents seront perdus.</p>
          </div>
          <button onClick={purgeAll} disabled={purging} className="btn-danger shrink-0">
            {purging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Tout supprimer
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400 justify-center">
        <Globe className="h-3.5 w-3.5" />
        Smart Documents v1.0
        <button
          onClick={async () => {
            await signOut();
            navigate('/');
          }}
          className="ml-2 text-brand-500 hover:underline"
        >
          Déconnexion
        </button>
      </div>
    </div>
  );
}
