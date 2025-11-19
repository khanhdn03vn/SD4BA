import { memo, useState } from 'react';
import { Handle, Position, NodeProps, NodeResizeControl } from 'reactflow';
import { Type } from 'lucide-react';

const resizeControlStyle = {
  background: 'transparent',
  border: 'none',
};

function TextNodeComponent({ data, selected }: NodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.label || 'Note');

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    data.label = text;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      setIsEditing(false);
      data.label = text;
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
      setText(data.label || 'Note');
    }
  };

  return (
    <>
      {selected && (
        <NodeResizeControl style={resizeControlStyle} minWidth={100} minHeight={50}>
          <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-orange-500 rounded-full border-2 border-white cursor-nwse-resize" />
        </NodeResizeControl>
      )}
      
      <div
        className={`
          w-full h-full bg-yellow-50/80 backdrop-blur-sm rounded-lg p-3
          border-2 border-dashed transition-all
          ${selected ? 'border-orange-500 shadow-lg shadow-orange-200' : 'border-yellow-300'}
          hover:border-yellow-400 hover:shadow-md
        `}
        onDoubleClick={handleDoubleClick}
      >
        {isEditing ? (
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="w-full h-full bg-transparent border-none outline-none resize-none text-sm text-gray-700"
            placeholder="Nhập ghi chú..."
          />
        ) : (
          <div className="w-full h-full overflow-auto">
            <div className="flex items-start gap-2 mb-1">
              <Type className="size-3.5 text-yellow-700 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-600 italic">Ghi chú</p>
            </div>
            <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">
              {text}
            </p>
          </div>
        )}
      </div>
    </>
  );
}

export const BPMNTextNode = memo(TextNodeComponent);
