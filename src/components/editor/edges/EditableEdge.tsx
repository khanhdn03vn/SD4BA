import { memo, useState, useEffect } from 'react';
import {
  EdgeProps,
  getBezierPath,
  EdgeLabelRenderer,
  BaseEdge,
} from 'reactflow';

function EditableEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}: EdgeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data?.label || '');

  // Listen for edit trigger from parent
  useEffect(() => {
    if (data?.triggerEdit) {
      setIsEditing(true);
      // Reset trigger
      if (data.onLabelChange) {
        data.onResetTrigger?.(id);
      }
    }
  }, [data?.triggerEdit, id]);

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const handleBlur = () => {
    setIsEditing(false);
    if (data?.onLabelChange) {
      data.onLabelChange(id, label);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setIsEditing(false);
      if (data?.onLabelChange) {
        data.onLabelChange(id, label);
      }
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsEditing(false);
      setLabel(data?.label || '');
    }
  };

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan"
        >
          {isEditing ? (
            <input
              autoFocus
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className="px-2 py-1 text-xs bg-white border-2 border-orange-400 rounded shadow-lg outline-none min-w-[100px] text-center"
              placeholder="Nhập nhãn..."
              onClick={(e) => e.stopPropagation()}
            />
          ) : label ? (
            <div
              onDoubleClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              className="px-2 py-1 text-xs rounded shadow-sm cursor-pointer transition-all bg-white border border-gray-300 text-gray-700 hover:border-orange-400 hover:shadow-md"
            >
              <span className="whitespace-nowrap">{label}</span>
            </div>
          ) : null}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export const EditableEdge = memo(EditableEdgeComponent);