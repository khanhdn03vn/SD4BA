import { Trash2, Type, Edit3 } from 'lucide-react';
import { Edge } from 'reactflow';
import { useEffect, useRef } from 'react';

interface EdgeContextMenuProps {
  x: number;
  y: number;
  edge: Edge;
  onDelete: (edgeId: string) => void;
  onEditLabel: (edgeId: string) => void;
  onClose: () => void;
}

export function EdgeContextMenu({
  x,
  y,
  edge,
  onDelete,
  onEditLabel,
  onClose,
}: EdgeContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50 min-w-[180px]"
      style={{ left: x, top: y }}
    >
      <button
        onClick={() => {
          onEditLabel(edge.id);
          onClose();
        }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-orange-50 flex items-center gap-3 text-gray-700 transition-colors"
      >
        <Edit3 className="size-4 text-orange-500" />
        Sửa nhãn
      </button>
      
      <div className="h-px bg-gray-200 my-1" />
      
      <button
        onClick={() => {
          onDelete(edge.id);
          onClose();
        }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 flex items-center gap-3 text-red-600 transition-colors"
      >
        <Trash2 className="size-4" />
        Xóa mũi tên
      </button>
    </div>
  );
}
