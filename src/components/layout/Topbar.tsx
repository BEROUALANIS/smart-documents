import { Menu, Search, Plus } from 'lucide-react';
import { navigate } from '@/lib/router';

interface TopbarProps {
  onMenu: () => void;
  search: string;
  onSearch: (v: string) => void;
}

export function Topbar({ onMenu, search, onSearch }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 h-16 px-4 lg:px-6 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80">
      <button
        onClick={onMenu}
        className="lg:hidden btn-ghost !p-2"
        aria-label="Menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="search"
          placeholder="Rechercher un document..."
          className="input pl-10 !py-2"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && search.trim()) navigate('/documents');
          }}
        />
      </div>

      <button onClick={() => navigate('/documents/new')} className="btn-primary !py-2 hidden sm:inline-flex">
        <Plus className="h-4 w-4" /> Ajouter
      </button>
      <button onClick={() => navigate('/documents/new')} className="btn-primary !p-2 sm:hidden">
        <Plus className="h-4 w-4" />
      </button>
    </header>
  );
}
