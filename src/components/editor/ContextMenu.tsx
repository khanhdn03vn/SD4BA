import { useEffect, useRef } from 'react';
import { Node } from 'reactflow';
import { Copy, Trash2, RefreshCw } from 'lucide-react';

interface ContextMenuProps {
  x: number;
  y: number;
  node: Node;
  onDelete: (nodeId: string) => void;
  onDuplicate: (node: Node) => void;
  onChangeType: (nodeId: string, newType: string) => void;
  onClose: () => void;
}

export function ContextMenu({ x, y, node, onDelete, onDuplicate, onChangeType, onClose }: ContextMenuProps) {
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

  const taskTypes = [
    { value: 'userTask', label: 'User Task' },
    { value: 'serviceTask', label: 'Service Task' },
  ];

  const canChangeType = node.type === 'userTask' || node.type === 'serviceTask';

  return (
    <div
      ref={menuRef}
      className="fixed bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 py-2 min-w-[200px] z-50"
      style={{ left: x, top: y }}
    >
      <button
        onClick={() => onDuplicate(node)}
        className="w-full px-4 py-2.5 text-left hover:bg-blue-50 flex items-center gap-3 text-gray-700 transition-colors"
      >
        <Copy className="size-4 text-blue-600" />
        Nhân bản
      </button>

      {canChangeType && (
        <>
          <div className="border-t border-gray-200/50 my-2" />
          <div className="px-4 py-2 text-gray-500">Thay đổi loại Task</div>
          {taskTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => onChangeType(node.id, type.value)}
              className="w-full px-4 py-2.5 text-left hover:bg-blue-50 flex items-center gap-3 text-gray-700 pl-8 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={node.type === type.value}
            >
              <RefreshCw className="size-4 text-purple-600" />
              <span>{type.label}</span>
              {node.type === type.value && <span className="ml-auto text-blue-600 font-semibold">✓</span>}
            </button>
          ))}
        </>
      )}

      <div className="border-t border-gray-200/50 my-2" />
      <button
        onClick={() => onDelete(node.id)}
        className="w-full px-4 py-2.5 text-left hover:bg-red-50 flex items-center gap-3 text-red-600 transition-colors"
      >
        <Trash2 className="size-4" />
        <span>Xóa</span>
      </button>
    </div>
  );
}