import { Circle, Square, Diamond, Hexagon, Workflow, Cog, Layers, Columns, Type } from 'lucide-react';

const elements = [
  {
    type: 'pool',
    label: 'Pool',
    icon: Layers,
    color: 'text-orange-600',
    description: 'Container chính',
  },
  {
    type: 'lane',
    label: 'Lane',
    icon: Columns,
    color: 'text-orange-500',
    description: 'Phân chia trách nhiệm',
  },
  {
    type: 'startEvent',
    label: 'Start Event',
    icon: Circle,
    color: 'text-green-600',
    description: 'Bắt đầu quy trình',
  },
  {
    type: 'endEvent',
    label: 'End Event',
    icon: Circle,
    color: 'text-red-600',
    description: 'Kết thúc quy trình',
  },
  {
    type: 'userTask',
    label: 'User Task',
    icon: Square,
    color: 'text-blue-600',
    description: 'Nhiệm vụ người dùng',
  },
  {
    type: 'serviceTask',
    label: 'Service Task',
    icon: Cog,
    color: 'text-purple-600',
    description: 'Nhiệm vụ hệ thống',
  },
  {
    type: 'exclusiveGateway',
    label: 'XOR Gateway',
    icon: Diamond,
    color: 'text-amber-600',
    description: 'Cổng điều kiện',
  },
  {
    type: 'parallelGateway',
    label: 'AND Gateway',
    icon: Hexagon,
    color: 'text-orange-600',
    description: 'Cổng song song',
  },
  {
    type: 'text',
    label: 'Text Note',
    icon: Type,
    color: 'text-yellow-600',
    description: 'Ghi chú văn bản',
  },
];

export function Palette() {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-64 bg-white/90 backdrop-blur-xl border-r border-gray-200/50 flex flex-col shadow-sm">
      <div className="p-4 border-b border-gray-200/50 bg-orange-50">
        <h3 className="text-gray-900 mb-1">Thanh công cụ</h3>
        <p className="text-gray-600">Kéo thả để tạo đối tượng</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {elements.map((element) => {
          const Icon = element.icon;
          return (
            <div
              key={element.type}
              draggable
              onDragStart={(e) => onDragStart(e, element.type)}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border-2 border-gray-200 hover:border-orange-400 hover:shadow-lg cursor-move transition-all duration-200 hover:scale-105"
            >
              <div className={`p-2 rounded-lg ${getIconSolidColor(element.type)}`}>
                <Icon className="size-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-gray-900">{element.label}</div>
                <div className="text-gray-500 truncate">{element.description}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-200/50 bg-gray-50">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gray-600">
            <Workflow className="size-4" />
            <span>BPMN 2.0 Elements</span>
          </div>
          <p className="text-gray-500">
            Kéo các phần tử vào canvas để xây dựng sơ đồ quy trình
          </p>
        </div>
      </div>
    </div>
  );
}

function getIconSolidColor(type: string): string {
  const colors: Record<string, string> = {
    pool: 'bg-red-600',
    lane: 'bg-orange-500',
    startEvent: 'bg-emerald-600',
    endEvent: 'bg-rose-600',
    userTask: 'bg-blue-600',
    serviceTask: 'bg-purple-600',
    exclusiveGateway: 'bg-orange-500',
    parallelGateway: 'bg-orange-600',
    text: 'bg-yellow-600',
  };
  return colors[type] || 'bg-gray-600';
}