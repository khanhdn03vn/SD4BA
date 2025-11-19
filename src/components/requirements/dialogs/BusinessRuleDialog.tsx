import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { BusinessRule, Requirement } from '../RequirementHub';

interface BusinessRuleDialogProps {
  rule: BusinessRule | null;
  requirements: Requirement[];
  onClose: () => void;
  onSave: (rule: BusinessRule) => void;
}

export function BusinessRuleDialog({ rule, requirements, onClose, onSave }: BusinessRuleDialogProps) {
  const [formData, setFormData] = useState<Partial<BusinessRule>>({
    code: '',
    title: '',
    description: '',
    category: 'Validation',
    linkedNodes: [],
    linkedRequirements: [],
    createdDate: new Date().toLocaleDateString('vi-VN'),
    modifiedDate: new Date().toLocaleDateString('vi-VN'),
  });

  useEffect(() => {
    if (rule) {
      setFormData(rule);
    }
  }, [rule]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const businessRule: BusinessRule = {
      id: rule?.id || `BR-${Date.now()}`,
      code: formData.code || '',
      title: formData.title || '',
      description: formData.description || '',
      category: formData.category as 'Validation' | 'Calculation' | 'Authorization' | 'Workflow',
      linkedNodes: formData.linkedNodes || [],
      linkedRequirements: formData.linkedRequirements || [],
      createdDate: formData.createdDate || new Date().toLocaleDateString('vi-VN'),
      modifiedDate: new Date().toLocaleDateString('vi-VN'),
    };

    onSave(businessRule);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-gray-900">{rule ? 'Sửa quy tắc' : 'Thêm quy tắc mới'}</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Mã quy tắc *</Label>
              <Input
                placeholder="BR-001"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Phân loại</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Validation">Validation</SelectItem>
                  <SelectItem value="Calculation">Calculation</SelectItem>
                  <SelectItem value="Authorization">Authorization</SelectItem>
                  <SelectItem value="Workflow">Workflow</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Tiêu đề *</Label>
            <Input
              placeholder="Nhập tiêu đề quy tắc"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div>
            <Label>Mô tả chi tiết</Label>
            <Textarea
              placeholder="Mô tả chi tiết quy tắc nghiệp vụ..."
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
              {rule ? 'Cập nhật' : 'Thêm'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}