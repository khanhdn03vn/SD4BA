import { useState } from 'react';
import { Plus, Edit2, Trash2, Link2, Tag } from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { BusinessRule, Requirement } from '../RequirementHub';
import { BusinessRuleDialog } from '../dialogs/BusinessRuleDialog';

interface BusinessRulesTabProps {
  businessRules: BusinessRule[];
  requirements: Requirement[];
  searchQuery: string;
  onUpdate: (rules: BusinessRule[]) => void;
}

export function BusinessRulesTab({ businessRules, requirements, searchQuery, onUpdate }: BusinessRulesTabProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<BusinessRule | null>(null);

  const filteredRules = businessRules.filter(rule => 
    rule.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rule.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rule.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = () => {
    setEditingRule(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (rule: BusinessRule) => {
    setEditingRule(rule);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc muốn xóa quy tắc này?')) {
      onUpdate(businessRules.filter(r => r.id !== id));
    }
  };

  const handleSave = (rule: BusinessRule) => {
    if (editingRule) {
      onUpdate(businessRules.map(r => r.id === rule.id ? rule : r));
    } else {
      onUpdate([...businessRules, rule]);
    }
    setIsDialogOpen(false);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Validation': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Calculation': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Authorization': return 'bg-red-100 text-red-700 border-red-200';
      case 'Workflow': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-gray-900 mb-1">Business Rules</h3>
          <p className="text-gray-600">Kho lưu trữ tập trung các quy tắc nghiệp vụ</p>
        </div>
        <Button onClick={handleAdd} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="size-4 mr-2" />
          Thêm quy tắc
        </Button>
      </div>

      <div className="space-y-3">
        {filteredRules.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
            <p className="text-gray-500 mb-4">Chưa có quy tắc nào</p>
            <Button onClick={handleAdd} variant="outline" className="border-purple-300 text-purple-600 hover:bg-purple-50">
              <Plus className="size-4 mr-2" />
              Tạo quy tắc đầu tiên
            </Button>
          </div>
        ) : (
          filteredRules.map(rule => (
            <div key={rule.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-purple-100 text-purple-700 border-purple-200">
                      {rule.code}
                    </Badge>
                    <Badge className={getCategoryColor(rule.category)}>
                      {rule.category}
                    </Badge>
                  </div>
                  <h4 className="text-gray-900 mb-2">{rule.title}</h4>
                  <p className="text-gray-600">{rule.description}</p>
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(rule)}>
                    <Edit2 className="size-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(rule.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-4 text-gray-500 pt-3 border-t border-gray-100">
                {rule.linkedRequirements.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Tag className="size-3" />
                    <span>{rule.linkedRequirements.length} yêu cầu</span>
                  </div>
                )}
                {rule.linkedNodes.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Link2 className="size-3" />
                    <span>{rule.linkedNodes.length} nodes liên kết</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {isDialogOpen && (
        <BusinessRuleDialog
          rule={editingRule}
          requirements={requirements}
          onClose={() => setIsDialogOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}