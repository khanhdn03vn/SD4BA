import { Handle, Position, NodeProps } from 'reactflow';

export function BPMNStartNode({ data, selected }: NodeProps) {
  return (
    <div className="relative">
      {/* Start Event - Green Circle (BPMN 2.0 Standard) */}
      <div 
        className={`w-14 h-14 rounded-full bg-white border-[3px] border-green-600 flex items-center justify-center shadow-md transition-all ${
          selected ? 'ring-2 ring-green-400 ring-offset-2' : ''
        }`}
      >
        <div className="w-2 h-2 rounded-full bg-green-600"></div>
      </div>
      
      {/* Label below */}
      {data.label && (
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs text-gray-700 text-center">
          {data.label}
        </div>
      )}
      
      {/* Connection Handle */}
      <Handle 
        type="source" 
        position={Position.Right} 
        className="!bg-green-600 !w-2 !h-2 !border !border-white !right-0" 
      />
    </div>
  );
}
