import { ShieldCheck, ArrowRight, Moon, Sun, Bell, Sparkles, FolderOpen, Plane, CreditCard, GraduationCap, Check } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { navigate } from '@/lib/router';

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Nav */}
      <nav className="sticky top-0 z-30 border-b border-gray-100 dark:border-gray-900 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="font-semibold tracking-tight">Smart Documents</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="btn-ghost !p-2.5 rounded-full" aria-label="Thème">
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button onClick={() => navigate('/login')} className="btn-ghost">Connexion</button>
            <button onClick={() => navigate('/signup')} className="btn-primary">Commencer</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-60 dark:opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, #3366ff22 0%, transparent 50%), radial-gradient(circle at 70% 80%, #ff7d1018 0%, transparent 50%)' }} />
        <div className="max-w-6xl mx-auto px-4 lg:px-6 py-20 lg:py-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 mb-6 shadow-soft">
            <Sparkles className="h-3.5 w-3.5 text-brand-500" />
            Assistant IA intégré
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] max-w-3xl mx-auto">
            Vos documents administratifs,
            <span className="text-brand-600 dark:text-brand-400"> organisés et sécurisés</span>
          </h1>
          <p className="mt-6 text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            Stockez, suivez et retrouvez tous vos documents importants. Ne laissez plus jamais un document expirer.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <button onClick={() => navigate('/signup')} className="btn-primary text-base !px-6 !py-3">
              Créer un compte gratuit <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => navigate('/login')} className="btn-secondary text-base !px-6 !py-3">
              Se connecter
            </button>
          </div>
          <p className="mt-4 text-xs text-gray-400 flex items-center justify-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-green-500" /> Gratuit · Sécurisé · Aucune carte requise
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 lg:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Feature
            icon={FolderOpen}
            title="Tout au même endroit"
            description="Passeports, cartes d'identité, assurances, contrats... Organisez tous vos documents par catégorie."
          />
          <Feature
            icon={Bell}
            title="Rappels d'expiration"
            description="Recevez des alertes 30, 15 et 7 jours avant l'expiration. Ne soyez plus jamais pris au dépourvu."
          />
          <Feature
            icon={Sparkles}
            title="Assistant IA"
            description="Posez des questions en langage naturel. L'IA répond en utilisant vos documents, rien d'autre."
          />
        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 dark:bg-gray-900/50 py-16">
        <div className="max-w-6xl mx-auto px-4 lg:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-center mb-2">Toutes vos catégories</h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-10">10 catégories prêtes à l'emploi</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { icon: Plane, label: 'Passeport' },
              { icon: CreditCard, label: "Carte d'identité" },
              { icon: GraduationCap, label: 'Diplôme' },
              { icon: ShieldCheck, label: 'Assurance' },
              { icon: ShieldCheck, label: 'Et plus' },
            ].map((c) => (
              <div key={c.label} className="card p-4 flex flex-col items-center gap-2 text-center">
                <c.icon className="h-7 w-7 text-brand-500" />
                <span className="text-sm font-medium">{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 lg:px-6 py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight">Prêt à organiser vos documents ?</h2>
        <p className="mt-3 text-gray-500 dark:text-gray-400">Rejoignez Smart Documents et ne perdez plus jamais un document de vue.</p>
        <button onClick={() => navigate('/signup')} className="btn-primary text-base !px-6 !py-3 mt-6">
          Commencer gratuitement <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      <footer className="border-t border-gray-100 dark:border-gray-900 py-8 text-center text-sm text-gray-400">
        Smart Documents · Vos documents, sécurisés.
      </footer>
    </div>
  );
}

function Feature({ icon: Icon, title, description }: { icon: React.ComponentType<{ className?: string }>; title: string; description: string }) {
  return (
    <div className="card p-6 hover:shadow-card transition-shadow">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300 mb-4">
        <Icon className="h-5.5 w-5.5" />
      </div>
      <h3 className="font-semibold mb-1.5">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  );
}
