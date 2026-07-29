import { type ReactNode } from 'react';
import { ShieldCheck, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="min-h-screen flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, white 0%, transparent 40%), radial-gradient(circle at 80% 70%, white 0%, transparent 40%)' }} />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-8 w-8" />
            <span className="text-xl font-semibold tracking-tight">Smart Documents</span>
          </div>
          <div className="space-y-4 max-w-md">
            <h2 className="text-3xl font-bold leading-tight">
              Vos documents administratifs, organisés et sécurisés.
            </h2>
            <p className="text-brand-100 text-lg">
              Stockez, suivez et retrouvez tous vos documents importants en un seul endroit.
              Ne laissez plus aucun document expirer.
            </p>
          </div>
          <div className="flex items-center gap-6 text-sm text-brand-100">
            <div>
              <div className="text-2xl font-bold text-white">10+</div>
              <div>Catégories</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">IA</div>
              <div>Assistant intégré</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">100%</div>
              <div>Sécurisé</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col">
        <div className="flex justify-end p-6">
          <button
            onClick={toggleTheme}
            className="btn-ghost !p-2.5 rounded-full"
            aria-label="Changer de thème"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center px-6 pb-12">
          <div className="w-full max-w-sm animate-fade-in">
            <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
              <ShieldCheck className="h-7 w-7 text-brand-600 dark:text-brand-400" />
              <span className="text-lg font-semibold tracking-tight">Smart Documents</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-gray-500 dark:text-gray-400">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
