import { Handle, Position, NodeResizer, NodeProps } from 'reactflow';

export function BPMNLaneNode({ data, selected }: NodeProps) {
  return (
    <div className="relative w-full h-full">
      <NodeResizer
        color="#fb923c"
        isVisible={selected}
        minWidth={300}
        minHeight={120}
        handleStyle={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
        }}
      />
      
      {/* Lane Container - Bizagi style */}
      <div className="flex bg-white border border-gray-300 w-full h-full">
        {/* Left Header - Rotated Lane Name */}
        <div className="w-7 bg-gray-50 border-r border-gray-300 flex items-center justify-center relative flex-shrink-0">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="transform -rotate-90 whitespace-nowrap text-gray-600 origin-center text-sm">
              {data.label || 'Lane'}
            </div>
          </div>
        </div>
        
        {/* Content Area - Clean white space for tasks */}
        <div className="flex-1 relative bg-white">
          {/* Role badge if exists */}
          {data.role && (
            <div className="absolute top-1 right-1">
              <div className="bg-blue-50 border border-blue-200 rounded px-2 py-0.5 text-xs text-blue-700">
                {data.role}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Connection Handles - Hidden */}
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!bg-gray-300 !w-2 !h-2 !border !border-white !opacity-0" 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        className="!bg-gray-300 !w-2 !h-2 !border !border-white !opacity-0" 
      />
    </div>
  );
}
