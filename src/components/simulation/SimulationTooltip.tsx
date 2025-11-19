import { Info } from 'lucide-react';

interface SimulationTooltipProps {
  stepNumber: number;
  stepName: string;
  description: string;
  position: { x: number; y: number };
  nodeType?: string;
}

export function SimulationTooltip({
  stepNumber,
  stepName,
  description,
  position,
  nodeType,
}: SimulationTooltipProps) {
  // Get icon based on node type
  const getNodeTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      startEvent: '🎬 Bắt đầu',
      endEvent: '🏁 Kết thúc',
      task: '📋 Tác vụ',
      userTask: '👤 Tác vụ người dùng',
      serviceTask: '⚙️ Tác vụ hệ thống',
      gateway: '🔀 Điều kiện',
      exclusiveGateway: '🔀 Rẽ nhánh',
      parallelGateway: '⚡ Song song',
    };
    return labels[type || 'task'] || '📋 Bước';
  };

  return (
    <div
      className="fixed z-50 pointer-events-none"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -120%)',
      }}
    >
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl shadow-2xl p-4 min-w-[280px] max-w-[400px] animate-in fade-in slide-in-from-bottom-2 duration-300">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center gap-2 flex-1">
            <div className="size-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <span className="text-sm">{stepNumber}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-orange-100 mb-0.5">
                {getNodeTypeLabel(nodeType)}
              </div>
              <div className="font-medium truncate">{stepName}</div>
            </div>
          </div>
          <Info className="size-4 text-orange-100 shrink-0" />
        </div>

        {/* Description */}
        <div className="text-sm text-orange-50 leading-relaxed">
          {description}
        </div>

        {/* Arrow pointer */}
        <div className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-full">
          <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-orange-600" />
        </div>
      </div>
    </div>
  );
}
