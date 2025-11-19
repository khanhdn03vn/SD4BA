import { Handle, Position, NodeResizer, NodeProps } from 'reactflow';

export function BPMNPoolNode({ data, selected }: NodeProps) {
  return (
    <div className="relative w-full h-full">
      <NodeResizer
        color="#f97316"
        isVisible={selected}
        minWidth={400}
        minHeight={200}
        handleStyle={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
        }}
      />
      
      {/* Pool Container - Bizagi style */}
      <div className="flex bg-white border-2 border-gray-400 w-full h-full">
        {/* Left Header - Rotated Pool Name */}
        <div className="w-8 bg-gray-100 border-r-2 border-gray-400 flex items-center justify-center relative flex-shrink-0">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="transform -rotate-90 whitespace-nowrap text-gray-700 origin-center">
              {data.label || 'Pool'}
            </div>
          </div>
        </div>
        
        {/* Content Area - Clean white space for lanes/tasks */}
        <div className="flex-1 relative bg-white">
          {/* Optional description */}
          {data.description && (
            <div className="absolute bottom-2 left-2 right-2 opacity-50 pointer-events-none">
              <p className="text-gray-500 italic">{data.description}</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Connection Handles - Hidden by default */}
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!bg-gray-400 !w-2 !h-2 !border-2 !border-white !opacity-0 hover:!opacity-100" 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        className="!bg-gray-400 !w-2 !h-2 !border-2 !border-white !opacity-0 hover:!opacity-100" 
      />
    </div>
  );
}
