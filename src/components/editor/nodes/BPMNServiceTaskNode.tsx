import { Handle, Position, NodeResizer, NodeProps } from 'reactflow';
import { Cog } from 'lucide-react';

export function BPMNServiceTaskNode({ data, selected }: NodeProps) {
  return (
    <div className="relative w-full h-full">
      <NodeResizer
        color="#8b5cf6"
        isVisible={selected}
        minWidth={120}
        minHeight={80}
        handleStyle={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
        }}
      />
      
      {/* Service Task - Rounded Rectangle (BPMN 2.0 Standard) */}
      <div 
        className={`w-full h-full bg-white border-2 border-purple-500 rounded-lg shadow-md flex flex-col p-2 transition-all ${
          selected ? 'ring-2 ring-purple-400 ring-offset-1' : ''
        }`}
      >
        {/* Icon - Top Left */}
        <div className="absolute top-1.5 left-1.5">
          <div className="w-5 h-5 rounded bg-purple-100 flex items-center justify-center">
            <Cog className="w-3 h-3 text-purple-600" />
          </div>
        </div>
        
        {/* Label - Centered */}
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-sm text-gray-800 text-center break-words">
            {data.label || 'Service Task'}
          </div>
        </div>
        
        {/* API Endpoint indicator */}
        {data.apiEndpoint && (
          <div className="flex gap-1 mt-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" title="Has API"></div>
          </div>
        )}
      </div>
      
      {/* Connection Handles */}
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!bg-purple-500 !w-2.5 !h-2.5 !border-2 !border-white" 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        className="!bg-purple-500 !w-2.5 !h-2.5 !border-2 !border-white" 
      />
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-purple-500 !w-2.5 !h-2.5 !border-2 !border-white" 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-purple-500 !w-2.5 !h-2.5 !border-2 !border-white" 
      />
    </div>
  );
}
