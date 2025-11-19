import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Goal, Requirement } from '../RequirementHub';

interface GoalDialogProps {
  goal: Goal | null;
  requirements: Requirement[];
  onClose: () => void;
  onSave: (goal: Goal) => void;
}

export function GoalDialog({ goal, requirements, onClose, onSave }: GoalDialogProps) {
  const [formData, setFormData] = useState<Partial<Goal>>({
    title: '',
    description: '',
    type: 'Business',
    scope: 'In Scope',
    linkedRequirements: [],
  });

  useEffect(() => {
    if (goal) {
      setFormData(goal);
    }
  }, [goal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newGoal: Goal = {
      id: goal?.id || `GOAL-${Date.now()}`,
      title: formData.title || '',
      description: formData.description || '',
      type: formData.type as 'Business' | 'Technical' | 'User',
      scope: formData.scope as 'In Scope' | 'Out of Scope',
      linkedRequirements: formData.linkedRequirements || [],
    };

    onSave(newGoal);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-gray-900">{goal ? 'Sửa mục tiêu' : 'Thêm mục tiêu mới'}</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Loại mục tiêu</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Technical">Technical</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Phạm vi</Label>
              <Select
                value={formData.scope}
                onValueChange={(value) => setFormData({ ...formData, scope: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="In Scope">In Scope</SelectItem>
                  <SelectItem value="Out of Scope">Out of Scope</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Tiêu đề *</Label>
            <Input
              placeholder="Nhập tiêu đề mục tiêu"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>Mô tả</Label>
            <Textarea
              placeholder="Mô tả chi tiết mục tiêu..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600">
              {goal ? 'Cập nhật' : 'Thêm'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}