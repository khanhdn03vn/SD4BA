import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { FolderPlus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface CreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description?: string, userId?: string) => void;
}

export function CreateProjectDialog({ isOpen, onClose, onCreate }: CreateProjectDialogProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (name.trim() && user) {
      onCreate(name, description || undefined, user.id);
      setName('');
      setDescription('');
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-orange-500 rounded-lg">
              <FolderPlus className="size-5 text-white" />
            </div>
            Tạo Dự án mới
          </DialogTitle>
          <DialogDescription>
            Tạo một dự án mới để tổ chức các sơ đồ quy trình nghiệp vụ của bạn
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="project-name">
              Tên dự án <span className="text-red-500">*</span>
            </Label>
            <Input
              id="project-name"
              placeholder="Ví dụ: Website E-commerce Di động"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleCreate()}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-description">Mô tả (tùy chọn)</Label>
            <Textarea
              id="project-description"
              placeholder="Mô tả ngắn gọn về dự án..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
            />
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
              Tạo dự án
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}