import { useState } from 'react';
import { X, History, GitCompare, Tag, RotateCcw, Power, Save } from 'lucide-react';
import { Button } from '../ui/button';
import { DiagramVersion } from '../../types/version-control';
import { VersionTimelineItem } from './VersionTimelineItem';
import { VersionTagDialog } from './VersionTagDialog';
import { toast } from 'sonner@2.0.3';

interface VersionHistoryPanelProps {
  versions: DiagramVersion[];
  isAutoSaveEnabled: boolean;
  onClose: () => void;
  onSaveVersion: (tag: string, description?: string) => void;
  onRestoreVersion: (versionId: string) => void;
  onCompareVersions: (versionAId: string, versionBId: string) => void;
  onToggleAutoSave: (enabled: boolean) => void;
}

export function VersionHistoryPanel({
  versions,
  isAutoSaveEnabled,
  onClose,
  onSaveVersion,
  onRestoreVersion,
  onCompareVersions,
  onToggleAutoSave,
}: VersionHistoryPanelProps) {
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [compareVersionIds, setCompareVersionIds] = useState<[string | null, string | null]>([null, null]);
  const [isTagDialogOpen, setIsTagDialogOpen] = useState(false);

  const handleVersionClick = (versionId: string) => {
    if (isCompareMode) {
      // In compare mode, select two versions
      if (!compareVersionIds[0]) {
        setCompareVersionIds([versionId, null]);
      } else if (!compareVersionIds[1] && compareVersionIds[0] !== versionId) {
        setCompareVersionIds([compareVersionIds[0], versionId]);
        // Auto-trigger comparison
        setTimeout(() => {
          onCompareVersions(compareVersionIds[0]!, versionId);
        }, 100);
      } else {
        // Reset selection
        setCompareVersionIds([versionId, null]);
      }
    } else {
      setSelectedVersionId(versionId);
    }
  };

  const handleRestore = (versionId: string) => {
    const version = versions.find(v => v.id === versionId);
    if (!version) return;

    if (window.confirm(
      `Bạn có chắc muốn khôi phục về phiên bản ${version.version}${version.tag ? ` - ${version.tag}` : ''}?\n\nThao tác này sẽ tạo một phiên bản mới với nội dung của phiên bản cũ.`
    )) {
      onRestoreVersion(versionId);
      toast.success('Đã khôi phục phiên bản');
    }
  };

  const handleToggleCompareMode = () => {
    setIsCompareMode(!isCompareMode);
    setCompareVersionIds([null, null]);
    if (!isCompareMode) {
      toast.info('Chọn 2 phiên bản để so sánh');
    }
  };

  const reversedVersions = [...versions].reverse();

  return (
    <>
      <div className="w-96 h-full bg-white border-l border-gray-200 flex flex-col shadow-xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-orange-50 to-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500 rounded-xl">
                <History className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-gray-900">Version History</h2>
                <p className="text-gray-500">
                  {versions.length} phiên bản
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-orange-100"
            >
              <X className="size-5" />
            </Button>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => setIsTagDialogOpen(true)}
              className="flex-1 bg-orange-500 hover:bg-orange-600"
            >
              <Tag className="size-4 mr-2" />
              Lưu mới
            </Button>
            <Button
              size="sm"
              variant={isCompareMode ? "default" : "outline"}
              onClick={handleToggleCompareMode}
              className={isCompareMode 
                ? "bg-blue-500 hover:bg-blue-600" 
                : "border-gray-300 hover:bg-gray-100"
              }
            >
              <GitCompare className="size-4 mr-2" />
              So sánh
            </Button>
          </div>
        </div>

        {/* Auto-save toggle */}
        <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Save className="size-4 text-gray-500" />
              <span className="text-gray-700">Tự động lưu (60s)</span>
            </div>
            <button
              onClick={() => onToggleAutoSave(!isAutoSaveEnabled)}
              className={`
                relative w-11 h-6 rounded-full transition-colors duration-200
                ${isAutoSaveEnabled ? 'bg-orange-500' : 'bg-gray-300'}
              `}
            >
              <div className={`
                absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200
                ${isAutoSaveEnabled ? 'translate-x-5' : 'translate-x-0'}
              `} />
            </button>
          </div>
        </div>

        {/* Compare mode info */}
        {isCompareMode && (
          <div className="px-6 py-3 bg-blue-50 border-b border-blue-200">
            <p className="text-sm text-blue-700 flex items-center gap-2">
              <GitCompare className="size-4" />
              {compareVersionIds[0] && compareVersionIds[1] 
                ? 'Đang so sánh 2 phiên bản' 
                : compareVersionIds[0]
                ? 'Chọn phiên bản thứ 2'
                : 'Chọn phiên bản đầu tiên'
              }
            </p>
          </div>
        )}

        {/* Timeline */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {reversedVersions.length === 0 ? (
            <div className="text-center py-12">
              <History className="size-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Chưa có phiên bản nào</p>
            </div>
          ) : (
            reversedVersions.map((version) => (
              <VersionTimelineItem
                key={version.id}
                version={version}
                isSelected={selectedVersionId === version.id}
                isCompareMode={isCompareMode}
                isCompareSelected={compareVersionIds.includes(version.id)}
                onClick={() => handleVersionClick(version.id)}
                onRestore={() => handleRestore(version.id)}
                onCompare={() => handleVersionClick(version.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* Tag Dialog */}
      <VersionTagDialog
        isOpen={isTagDialogOpen}
        onClose={() => setIsTagDialogOpen(false)}
        onSave={onSaveVersion}
      />
    </>
  );
}
