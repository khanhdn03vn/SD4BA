import { Handle, Position, NodeProps } from 'reactflow';

export function BPMNEndNode({ data, selected }: NodeProps) {
  return (
    <div className="relative">
      {/* End Event - Red Double Circle (BPMN 2.0 Standard) */}
      <div 
        className={`w-14 h-14 rounded-full bg-white border-[4px] border-red-600 flex items-center justify-center shadow-md transition-all ${
          selected ? 'ring-2 ring-red-400 ring-offset-2' : ''
        }`}
      >
        <div className="w-8 h-8 rounded-full border-[3px] border-red-600"></div>
      </div>
      
      {/* Label below */}
      {data.label && (
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs text-gray-700 text-center">
          {data.label}
        </div>
      )}
      
      {/* Connection Handle */}
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!bg-red-600 !w-2 !h-2 !border !border-white !left-0" 
      />
    </div>
  );
}
