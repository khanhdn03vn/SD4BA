import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Requirement } from '../RequirementHub';

interface RequirementDialogProps {
  requirement: Requirement | null;
  onClose: () => void;
  onSave: (req: Requirement) => void;
}

export function RequirementDialog({ requirement, onClose, onSave }: RequirementDialogProps) {
  const [formData, setFormData] = useState<Partial<Requirement>>({
    code: '',
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Draft',
    stakeholders: [],
    linkedNodes: [],
    createdDate: new Date().toLocaleDateString('vi-VN'),
    modifiedDate: new Date().toLocaleDateString('vi-VN'),
  });

  useEffect(() => {
    if (requirement) {
      setFormData(requirement);
    }
  }, [requirement]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const req: Requirement = {
      id: requirement?.id || `REQ-${Date.now()}`,
      code: formData.code || '',
      title: formData.title || '',
      description: formData.description || '',
      priority: formData.priority as 'High' | 'Medium' | 'Low',
      status: formData.status as 'Draft' | 'Approved' | 'Implemented' | 'Rejected',
      stakeholders: formData.stakeholders || [],
      linkedNodes: formData.linkedNodes || [],
      createdDate: formData.createdDate || new Date().toLocaleDateString('vi-VN'),
      modifiedDate: new Date().toLocaleDateString('vi-VN'),
    };

    onSave(req);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-gray-900">{requirement ? 'Sửa yêu cầu' : 'Thêm yêu cầu mới'}</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Mã yêu cầu *</Label>
              <Input
                placeholder="REQ-001"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Ưu tiên</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Tiêu đề *</Label>
            <Input
              placeholder="Nhập tiêu đề yêu cầu"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>Mô tả chi tiết</Label>
            <Textarea
              placeholder="Mô tả chi tiết yêu cầu..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
            />
          </div>

          <div>
            <Label>Trạng thái</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value as any })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Implemented">Implemented</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600">
              {requirement ? 'Cập nhật' : 'Thêm'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}