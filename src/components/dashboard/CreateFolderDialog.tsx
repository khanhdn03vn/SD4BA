import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Folder } from 'lucide-react';

interface CreateFolderDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export function CreateFolderDialog({ isOpen, onClose, onCreate }: CreateFolderDialogProps) {
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name);
      setName('');
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-orange-500 rounded-lg">
              <Folder className="size-5 text-white" />
            </div>
            Tạo Thư mục / Module mới
          </DialogTitle>
          <DialogDescription>
            Tạo thư mục hoặc module để nhóm các sơ đồ liên quan với nhau
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="folder-name">
              Tên thư mục <span className="text-red-500">*</span>
            </Label>
            <Input
              id="folder-name"
              placeholder="Ví dụ: Module: Quản lý Người dùng"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
            />
          </div>
          <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-3">
            <p className="text-orange-800 text-sm">
              💡 Gợi ý: Đặt tên theo Module/Feature/Epic để dễ quản lý
            </p>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose} className="hover:bg-gray-100">
              Hủy
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!name.trim()}
              className="bg-orange-500 hover:bg-orange-600 shadow-lg"
            >
              Tạo thư mục
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}