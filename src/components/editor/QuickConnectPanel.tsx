import { Plus, X } from 'lucide-react';
import { Button } from '../ui/button';

export interface NodeSuggestion {
  type: string;
  label: string;
  icon: string;
  description: string;
  color: string;
}

interface QuickConnectPanelProps {
  position: { x: number; y: number };
  suggestions: NodeSuggestion[];
  onSelectNode: (nodeType: string) => void;
  onClose: () => void;
}

export function QuickConnectPanel({
  position,
  suggestions,
  onSelectNode,
  onClose,
}: QuickConnectPanelProps) {
  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div
        className="fixed z-50 animate-in fade-in zoom-in-95 duration-200"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div className="bg-white rounded-2xl shadow-2xl border-2 border-orange-200 p-4 min-w-[320px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-orange-500 rounded-lg">
                <Plus className="size-4 text-white" />
              </div>
              <h3 className="text-gray-900">
                Thêm nối tiếp
              </h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="size-7 hover:bg-orange-50 hover:text-orange-600"
            >
              <X className="size-4" />
            </Button>
          </div>

          {/* Suggestions Grid */}
          <div className="grid grid-cols-2 gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.type}
                onClick={() => onSelectNode(suggestion.type)}
                className="group relative p-3 rounded-xl border-2 border-gray-200 hover:border-orange-400 hover:bg-orange-50 transition-all duration-200 text-left"
                style={{
                  backgroundColor: `${suggestion.color}08`,
                }}
              >
                {/* Icon & Label */}
                <div className="flex items-center gap-2 mb-1">
                  <div 
                    className="size-8 rounded-lg flex items-center justify-center text-lg group-hover:scale-110 transition-transform"
                    style={{
                      backgroundColor: `${suggestion.color}20`,
                    }}
                  >
                    {suggestion.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div 
                      className="font-medium text-sm truncate"
                      style={{ color: suggestion.color }}
                    >
                      {suggestion.label}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-gray-500 line-clamp-2">
                  {suggestion.description}
                </p>

                {/* Hover effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-orange-400/0 to-orange-600/0 group-hover:from-orange-400/5 group-hover:to-orange-600/5 transition-all duration-200 pointer-events-none" />
              </button>
            ))}
          </div>

          {/* Footer hint */}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              💡 Chọn loại node để tự động tạo và kết nối
            </p>
          </div>
        </div>

        {/* Connecting line indicator */}
        <div className="absolute -left-16 top-1/2 -translate-y-1/2">
          <div className="flex items-center gap-1">
            <div className="w-12 h-0.5 bg-gradient-to-r from-orange-400 to-orange-500 animate-pulse" />
            <div className="size-2 rounded-full bg-orange-500 animate-ping" />
          </div>
        </div>
      </div>
    </>
  );
}
