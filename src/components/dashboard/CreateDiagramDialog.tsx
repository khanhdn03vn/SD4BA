import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { FileText } from 'lucide-react';

interface CreateDiagramDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, type: 'BPMN' | 'Flowchart') => void;
}

export function CreateDiagramDialog({ isOpen, onClose, onCreate }: CreateDiagramDialogProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'BPMN' | 'Flowchart'>('BPMN');

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name, type);
      setName('');
      setType('BPMN');
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-orange-500 rounded-lg">
              <FileText className="size-5 text-white" />
            </div>
            Tạo Sơ đồ mới
          </DialogTitle>
          <DialogDescription>
            Tạo sơ đồ BPMN hoặc Flowchart để mô tả quy trình nghiệp vụ
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="diagram-name">
              Tên sơ đồ <span className="text-red-500">*</span>
            </Label>
            <Input
              id="diagram-name"
              placeholder="Ví dụ: Luồng Đăng ký bằng Email"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="diagram-type">Loại sơ đồ</Label>
            <Select value={type} onValueChange={(v) => setType(v as 'BPMN' | 'Flowchart')}>
              <SelectTrigger id="diagram-type" className="border-gray-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BPMN">BPMN 2.0</SelectItem>
                <SelectItem value="Flowchart">Flowchart</SelectItem>
              </SelectContent>
            </Select>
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
              Tạo sơ đồ
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}