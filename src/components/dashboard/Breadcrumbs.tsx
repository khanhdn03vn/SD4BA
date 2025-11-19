import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbsProps {
  path: Array<{ id: string; name: string; type: 'project' | 'folder' }>;
  onNavigate: (path: Array<{ id: string; name: string; type: 'project' | 'folder' }>) => void;
}

export function Breadcrumbs({ path, onNavigate }: BreadcrumbsProps) {
  return (
    <div className="flex items-center gap-2 text-sm bg-white/50 backdrop-blur-sm rounded-lg px-4 py-2 border border-gray-200">
      <button
        onClick={() => onNavigate([])}
        className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors"
      >
        <Home className="size-4" />
        <span>Tất cả dự án</span>
      </button>

      {path.map((item, index) => (
        <div key={item.id} className="flex items-center gap-2">
          <ChevronRight className="size-4 text-gray-400" />
          <button
            onClick={() => onNavigate(path.slice(0, index + 1))}
            className={`${
              index === path.length - 1
                ? 'text-orange-600 font-medium'
                : 'text-gray-600 hover:text-orange-600'
            } transition-colors`}
          >
            {item.name}
          </button>
        </div>
      ))}
    </div>
  );
}