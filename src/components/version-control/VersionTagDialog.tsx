import { useState } from 'react';
import { X, Tag, FileText } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';

interface VersionTagDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tag: string, description?: string) => void;
}

export function VersionTagDialog({
  isOpen,
  onClose,
  onSave,
}: VersionTagDialogProps) {
  const [tag, setTag] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    if (!tag.trim()) return;
    onSave(tag.trim(), description.trim() || undefined);
    setTag('');
    setDescription('');
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-xl">
                <Tag className="size-5 text-orange-600" />
              </div>
              <h2 className="text-gray-900">Lưu phiên bản mới</h2>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-gray-100"
            >
              <X className="size-5" />
            </Button>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="tag" className="text-gray-700 mb-2 flex items-center gap-2">
                <Tag className="size-4" />
                Nhãn phiên bản *
              </Label>
              <Input
                id="tag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="VD: v1.1 - Added error handling"
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                autoFocus
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-gray-700 mb-2 flex items-center gap-2">
                <FileText className="size-4" />
                Mô tả (tùy chọn)
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả chi tiết những thay đổi trong phiên bản này..."
                className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 resize-none"
                rows={4}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={onClose}
              className="hover:bg-gray-100"
            >
              Hủy
            </Button>
            <Button
              onClick={handleSave}
              disabled={!tag.trim()}
              className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50"
            >
              <Tag className="size-4 mr-2" />
              Lưu phiên bản
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
