import { useState, type FormEvent } from 'react';
import { Mail, Loader2, ArrowLeft } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { navigate } from '@/lib/router';

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email.trim());
    setLoading(false);
    if (error) {
      toast(error, 'error');
    } else {
      setSent(true);
      toast('Email de réinitialisation envoyé', 'success');
    }
  };

  return (
    <AuthLayout title="Mot de passe oublié" subtitle="Saisissez votre email pour recevoir un lien de réinitialisation.">
      {sent ? (
        <div className="space-y-6 text-center">
          <div className="rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4">
            <p className="text-sm text-green-800 dark:text-green-300">
              Si un compte existe pour <strong>{email}</strong>, un email de réinitialisation a été envoyé.
            </p>
          </div>
          <button onClick={() => navigate('/login')} className="btn-secondary w-full">
            <ArrowLeft className="h-4 w-4" /> Retour à la connexion
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="rp-email">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                id="rp-email"
                type="email"
                required
                autoComplete="email"
                placeholder="vous@exemple.com"
                className="input pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Envoyer le lien'}
          </button>
          <button type="button" onClick={() => navigate('/login')} className="btn-ghost w-full">
            <ArrowLeft className="h-4 w-4" /> Retour
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
