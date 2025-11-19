import { useState } from 'react';
import { Plus, Edit2, Trash2, Target, Tag } from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Goal, Requirement } from '../RequirementHub';
import { GoalDialog } from '../dialogs/GoalDialog';

interface GoalsTabProps {
  goals: Goal[];
  requirements: Requirement[];
  searchQuery: string;
  onUpdate: (goals: Goal[]) => void;
}

export function GoalsTab({ goals, requirements, searchQuery, onUpdate }: GoalsTabProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const filteredGoals = goals.filter(goal => 
    goal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    goal.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const inScopeGoals = filteredGoals.filter(g => g.scope === 'In Scope');
  const outScopeGoals = filteredGoals.filter(g => g.scope === 'Out of Scope');

  const handleAdd = () => {
    setEditingGoal(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc muốn xóa mục tiêu này?')) {
      onUpdate(goals.filter(g => g.id !== id));
    }
  };

  const handleSave = (goal: Goal) => {
    if (editingGoal) {
      onUpdate(goals.map(g => g.id === goal.id ? goal : g));
    } else {
      onUpdate([...goals, goal]);
    }
    setIsDialogOpen(false);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Business': return 'bg-green-100 text-green-700 border-green-200';
      case 'Technical': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'User': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const renderGoalCard = (goal: Goal) => (
    <div key={goal.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={getTypeColor(goal.type)}>
              {goal.type}
            </Badge>
          </div>
          <h4 className="text-gray-900 mb-2">{goal.title}</h4>
          <p className="text-gray-600">{goal.description}</p>
        </div>
        <div className="flex items-center gap-1 ml-4">
          <Button variant="ghost" size="sm" onClick={() => handleEdit(goal)}>
            <Edit2 className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(goal.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {goal.linkedRequirements.length > 0 && (
        <div className="flex items-center gap-1 text-gray-500 pt-3 border-t border-gray-100">
          <Tag className="size-3" />
          <span>{goal.linkedRequirements.length} yêu cầu liên kết</span>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-gray-900 mb-1">Mục tiêu & Phạm vi</h3>
          <p className="text-gray-600">Định nghĩa rõ ràng phạm vi dự án</p>
        </div>
        <Button onClick={handleAdd} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="size-4 mr-2" />
          Thêm mục tiêu
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* In Scope */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
            <Target className="size-5 text-green-600" />
            <h4 className="text-green-900">Trong phạm vi ({inScopeGoals.length})</h4>
          </div>
          <div className="space-y-3">
            {inScopeGoals.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                <p className="text-gray-500">Chưa có mục tiêu nào</p>
              </div>
            ) : (
              inScopeGoals.map(renderGoalCard)
            )}
          </div>
        </div>

        {/* Out of Scope */}
        <div>
          <div className="flex items-center gap-2 mb-4 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
            <Target className="size-5 text-red-600" />
            <h4 className="text-red-900">Ngoài phạm vi ({outScopeGoals.length})</h4>
          </div>
          <div className="space-y-3">
            {outScopeGoals.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                <p className="text-gray-500">Chưa có mục tiêu nào</p>
              </div>
            ) : (
              outScopeGoals.map(renderGoalCard)
            )}
          </div>
        </div>
      </div>

      {isDialogOpen && (
        <GoalDialog
          goal={editingGoal}
          requirements={requirements}
          onClose={() => setIsDialogOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}