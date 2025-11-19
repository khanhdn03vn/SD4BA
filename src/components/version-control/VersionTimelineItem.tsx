import { Clock, Tag, User, RotateCcw, GitCompare, MoreVertical, Save } from 'lucide-react';
import { DiagramVersion } from '../../types/version-control';
import { formatTimeAgo } from '../../utils/version-control-utils';
import { Button } from '../ui/button';

interface VersionTimelineItemProps {
  version: DiagramVersion;
  isSelected?: boolean;
  isCompareMode?: boolean;
  isCompareSelected?: boolean;
  onClick: () => void;
  onRestore: () => void;
  onCompare: () => void;
}

export function VersionTimelineItem({
  version,
  isSelected,
  isCompareMode,
  isCompareSelected,
  onClick,
  onRestore,
  onCompare,
}: VersionTimelineItemProps) {
  return (
    <div
      onClick={onClick}
      className={`
        group relative p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer
        ${isSelected 
          ? 'border-orange-400 bg-orange-50 shadow-md' 
          : isCompareSelected
          ? 'border-blue-400 bg-blue-50 shadow-md'
          : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/50'
        }
      `}
    >
      {/* Version Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Version Badge */}
          <div className={`
            px-3 py-1.5 rounded-lg text-sm font-mono
            ${version.isAutoSaved 
              ? 'bg-gray-100 text-gray-700' 
              : 'bg-orange-100 text-orange-700'
            }
          `}>
            v{version.version}
          </div>

          {/* Auto-save indicator */}
          {version.isAutoSaved && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Save className="size-3" />
              Tự động
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isCompareMode ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onCompare();
              }}
              className="h-7 px-2 hover:bg-orange-200"
            >
              <GitCompare className="size-3.5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRestore();
              }}
              className="h-7 px-2 hover:bg-orange-200"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Tag */}
      {version.tag && (
        <div className="flex items-center gap-2 mb-2">
          <Tag className="size-3.5 text-orange-600" />
          <span className="text-gray-900">{version.tag}</span>
        </div>
      )}

      {/* Description */}
      {version.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {version.description}
        </p>
      )}

      {/* Changes Summary */}
      {version.changes.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          <div className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md">
            +{version.changes.filter(c => c.type === 'node_added').length} nodes
          </div>
          <div className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-md">
            -{version.changes.filter(c => c.type === 'node_removed').length} nodes
          </div>
          {version.changes.filter(c => c.type === 'node_modified').length > 0 && (
            <div className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-md">
              ~{version.changes.filter(c => c.type === 'node_modified').length} modified
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <User className="size-3.5" />
          <span>{version.author.name}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5" />
          <span>{formatTimeAgo(version.timestamp)}</span>
        </div>
      </div>

      {/* Selection indicator */}
      {(isSelected || isCompareSelected) && (
        <div className={`
          absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-3/4 rounded-r-full
          ${isSelected ? 'bg-orange-500' : 'bg-blue-500'}
        `} />
      )}
    </div>
  );
}
