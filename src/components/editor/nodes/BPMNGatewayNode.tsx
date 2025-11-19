import { Handle, Position, NodeProps } from 'reactflow';
import { X, Plus } from 'lucide-react';

export function BPMNGatewayNode({ data, selected, type }: NodeProps) {
  const isParallel = type === 'parallelGateway';
  const isExclusive = type === 'exclusiveGateway';
  
  return (
    <div className="relative">
      {/* Gateway - Diamond Shape (BPMN 2.0 Standard) */}
      <div 
        className={`w-16 h-16 transform rotate-45 ${
          isParallel ? 'bg-orange-100 border-[3px] border-orange-600' : 'bg-amber-100 border-[3px] border-amber-600'
        } flex items-center justify-center shadow-md transition-all ${
          selected ? (isParallel ? 'ring-2 ring-orange-400' : 'ring-2 ring-amber-400') : ''
        }`}
      >
        {/* Icon - Counter-rotated to appear straight */}
        <div className="transform -rotate-45">
          {isParallel ? (
            <Plus className="w-6 h-6 text-orange-700 stroke-[3px]" />
          ) : (
            <X className="w-6 h-6 text-amber-700 stroke-[3px]" />
          )}
        </div>
      </div>
      
      {/* Label below */}
      {data.label && (
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs text-gray-700 text-center">
          {data.label}
        </div>
      )}
      
      {/* Connection Handles - Positioned at diamond points */}
      <Handle 
        type="target" 
        position={Position.Left} 
        className={`!w-2.5 !h-2.5 !border-2 !border-white !left-0 !top-1/2 !-translate-y-1/2 ${
          isParallel ? '!bg-orange-600' : '!bg-amber-600'
        }`}
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        className={`!w-2.5 !h-2.5 !border-2 !border-white !right-0 !top-1/2 !-translate-y-1/2 ${
          isParallel ? '!bg-orange-600' : '!bg-amber-600'
        }`}
      />
      <Handle 
        type="target" 
        position={Position.Top} 
        className={`!w-2.5 !h-2.5 !border-2 !border-white !top-0 !left-1/2 !-translate-x-1/2 ${
          isParallel ? '!bg-orange-600' : '!bg-amber-600'
        }`}
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className={`!w-2.5 !h-2.5 !border-2 !border-white !bottom-0 !left-1/2 !-translate-x-1/2 ${
          isParallel ? '!bg-orange-600' : '!bg-amber-600'
        }`}
      />
    </div>
  );
}
