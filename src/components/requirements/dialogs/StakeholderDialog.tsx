import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Stakeholder } from '../RequirementHub';

interface StakeholderDialogProps {
  stakeholder: Stakeholder | null;
  onClose: () => void;
  onSave: (sh: Stakeholder) => void;
}

export function StakeholderDialog({ stakeholder, onClose, onSave }: StakeholderDialogProps) {
  const [formData, setFormData] = useState<Partial<Stakeholder>>({
    name: '',
    role: '',
    department: '',
    email: '',
    responsibilities: [],
  });
  const [newResponsibility, setNewResponsibility] = useState('');

  useEffect(() => {
    if (stakeholder) {
      setFormData(stakeholder);
    }
  }, [stakeholder]);

  const handleAddResponsibility = () => {
    if (newResponsibility.trim()) {
      setFormData({
        ...formData,
        responsibilities: [...(formData.responsibilities || []), newResponsibility.trim()]
      });
      setNewResponsibility('');
    }
  };

  const handleRemoveResponsibility = (index: number) => {
    setFormData({
      ...formData,
      responsibilities: formData.responsibilities?.filter((_, i) => i !== index) || []
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const sh: Stakeholder = {
      id: stakeholder?.id || `SH-${Date.now()}`,
      name: formData.name || '',
      role: formData.role || '',
      department: formData.department || '',
      email: formData.email || '',
      responsibilities: formData.responsibilities || [],
    };

    onSave(sh);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-gray-900">{stakeholder ? 'Sửa stakeholder' : 'Thêm stakeholder mới'}</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label>Họ tên *</Label>
            <Input
              placeholder="Nguyễn Văn A"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Vai trò *</Label>
              <Input
                placeholder="Product Owner"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Phòng ban *</Label>
              <Input
                placeholder="IT Department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <Label>Email *</Label>
            <Input
              type="email"
              placeholder="nguyen.vana@company.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>Trách nhiệm</Label>
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="Thêm trách nhiệm..."
                value={newResponsibility}
                onChange={(e) => setNewResponsibility(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddResponsibility())}
              />
              <Button type="button" onClick={handleAddResponsibility} variant="outline">
                <Plus className="size-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {formData.responsibilities?.map((resp, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                  <span className="flex-1 text-gray-700">{resp}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveResponsibility(idx)}>
                    <Trash2 className="size-4 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600">
              {stakeholder ? 'Cập nhật' : 'Thêm'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}