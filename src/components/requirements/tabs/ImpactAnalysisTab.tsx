import { useState } from 'react';
import { TrendingUp, AlertTriangle, Link2, FileText, Shield } from 'lucide-react';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Requirement, BusinessRule, Goal } from '../RequirementHub';

interface ImpactAnalysisTabProps {
  requirements: Requirement[];
  businessRules: BusinessRule[];
  goals: Goal[];
}

export function ImpactAnalysisTab({ requirements, businessRules, goals }: ImpactAnalysisTabProps) {
  const [selectedItem, setSelectedItem] = useState<{ type: 'requirement' | 'rule' | 'goal'; id: string } | null>(null);

  const getImpactForRequirement = (reqId: string) => {
    const req = requirements.find(r => r.id === reqId);
    if (!req) return null;

    const linkedRules = businessRules.filter(rule => rule.linkedRequirements.includes(reqId));
    const linkedGoals = goals.filter(goal => goal.linkedRequirements.includes(reqId));

    return {
      requirement: req,
      linkedRules,
      linkedGoals,
      linkedNodes: req.linkedNodes,
    };
  };

  const getImpactForRule = (ruleId: string) => {
    const rule = businessRules.find(r => r.id === ruleId);
    if (!rule) return null;

    const linkedRequirements = requirements.filter(req => rule.linkedRequirements.includes(req.id));

    return {
      rule,
      linkedRequirements,
      linkedNodes: rule.linkedNodes,
    };
  };

  const renderImpactView = () => {
    if (!selectedItem) {
      return (
        <div className="text-center py-12">
          <TrendingUp className="size-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">Chọn một yêu cầu hoặc quy tắc để xem phân tích tác động</p>
          <p className="text-gray-400">Impact Analysis giúp bạn hiểu rõ ảnh hưởng của thay đổi</p>
        </div>
      );
    }

    if (selectedItem.type === 'requirement') {
      const impact = getImpactForRequirement(selectedItem.id);
      if (!impact) return null;

      return (
        <div>
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <FileText className="size-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                    {impact.requirement.code}
                  </Badge>
                  <Badge className="bg-white border-orange-200">
                    {impact.requirement.status}
                  </Badge>
                </div>
                <h4 className="text-gray-900 mb-2">{impact.requirement.title}</h4>
                <p className="text-gray-600">{impact.requirement.description}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Linked Business Rules */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="size-4 text-purple-600" />
                <h5 className="text-gray-900">Business Rules</h5>
              </div>
              {impact.linkedRules.length === 0 ? (
                <p className="text-gray-500">Không có quy tắc liên kết</p>
              ) : (
                <div className="space-y-2">
                  {impact.linkedRules.map(rule => (
                    <div key={rule.id} className="p-2 bg-purple-50 border border-purple-200 rounded-lg">
                      <Badge className="bg-purple-100 text-purple-700 border-purple-200 mb-1">
                        {rule.code}
                      </Badge>
                      <p className="text-gray-700">{rule.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Linked Goals */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="size-4 text-amber-600" />
                <h5 className="text-gray-900">Mục tiêu</h5>
              </div>
              {impact.linkedGoals.length === 0 ? (
                <p className="text-gray-500">Không có mục tiêu liên kết</p>
              ) : (
                <div className="space-y-2">
                  {impact.linkedGoals.map(goal => (
                    <div key={goal.id} className="p-2 bg-amber-50 border border-amber-200 rounded-lg">
                      <Badge className="bg-amber-100 text-amber-700 border-amber-200 mb-1">
                        {goal.type}
                      </Badge>
                      <p className="text-gray-700">{goal.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Linked Nodes */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Link2 className="size-4 text-blue-600" />
                <h5 className="text-gray-900">Nodes trên sơ đồ</h5>
              </div>
              {impact.linkedNodes.length === 0 ? (
                <p className="text-gray-500">Không có node liên kết</p>
              ) : (
                <div className="space-y-2">
                  {impact.linkedNodes.map((nodeId, idx) => (
                    <div key={idx} className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-gray-700">{nodeId}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
            <div className="flex items-start gap-2">
              <AlertTriangle className="size-5 text-yellow-600 mt-0.5" />
              <div>
                <h5 className="text-yellow-900 mb-1">Cảnh báo tác động</h5>
                <p className="text-yellow-700">
                  Thay đổi yêu cầu này sẽ ảnh hưởng đến {impact.linkedRules.length} quy tắc, 
                  {impact.linkedGoals.length} mục tiêu và {impact.linkedNodes.length} nodes trên sơ đồ. 
                  Vui lòng kiểm tra kỹ trước khi thực hiện thay đổi.
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedItem.type === 'rule') {
      const impact = getImpactForRule(selectedItem.id);
      if (!impact) return null;

      return (
        <div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="size-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-100 text-purple-700 border-purple-200">
                    {impact.rule.code}
                  </Badge>
                  <Badge className="bg-white border-purple-200">
                    {impact.rule.category}
                  </Badge>
                </div>
                <h4 className="text-gray-900 mb-2">{impact.rule.title}</h4>
                <p className="text-gray-600">{impact.rule.description}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Linked Requirements */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="size-4 text-orange-600" />
                <h5 className="text-gray-900">Yêu cầu liên quan</h5>
              </div>
              {impact.linkedRequirements.length === 0 ? (
                <p className="text-gray-500">Không có yêu cầu liên kết</p>
              ) : (
                <div className="space-y-2">
                  {impact.linkedRequirements.map(req => (
                    <div key={req.id} className="p-2 bg-orange-50 border border-orange-200 rounded-lg">
                      <Badge className="bg-orange-100 text-orange-700 border-orange-200 mb-1">
                        {req.code}
                      </Badge>
                      <p className="text-gray-700">{req.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Linked Nodes */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Link2 className="size-4 text-blue-600" />
                <h5 className="text-gray-900">Nodes trên sơ đồ</h5>
              </div>
              {impact.linkedNodes.length === 0 ? (
                <p className="text-gray-500">Không có node liên kết</p>
              ) : (
                <div className="space-y-2">
                  {impact.linkedNodes.map((nodeId, idx) => (
                    <div key={idx} className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-gray-700">{nodeId}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
            <div className="flex items-start gap-2">
              <AlertTriangle className="size-5 text-yellow-600 mt-0.5" />
              <div>
                <h5 className="text-yellow-900 mb-1">Cảnh báo tác động</h5>
                <p className="text-yellow-700">
                  Thay đổi quy tắc này sẽ ảnh hưởng đến {impact.linkedRequirements.length} yêu cầu 
                  và {impact.linkedNodes.length} nodes trên sơ đồ. 
                  Vui lòng kiểm tra kỹ trước khi thực hiện thay đổi.
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-gray-900 mb-1">Phân tích Tác động (Impact Analysis)</h3>
        <p className="text-gray-600">Xem ảnh hưởng của thay đổi yêu cầu và quy tắc nghiệp vụ</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List of Items */}
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <h4 className="text-gray-900 mb-4">Chọn để phân tích</h4>
          
          <div className="mb-4">
            <h5 className="text-gray-700 mb-2">Yêu cầu</h5>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {requirements.map(req => (
                <button
                  key={req.id}
                  onClick={() => setSelectedItem({ type: 'requirement', id: req.id })}
                  className={`w-full text-left p-2 rounded-lg border transition-colors ${
                    selectedItem?.type === 'requirement' && selectedItem?.id === req.id
                      ? 'bg-orange-50 border-orange-300'
                      : 'bg-gray-50 border-gray-200 hover:bg-orange-50'
                  }`}
                >
                  <Badge className="bg-orange-100 text-orange-700 border-orange-200 mb-1">
                    {req.code}
                  </Badge>
                  <p className="text-gray-700 truncate">{req.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h5 className="text-gray-700 mb-2">Quy tắc nghiệp vụ</h5>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {businessRules.map(rule => (
                <button
                  key={rule.id}
                  onClick={() => setSelectedItem({ type: 'rule', id: rule.id })}
                  className={`w-full text-left p-2 rounded-lg border transition-colors ${
                    selectedItem?.type === 'rule' && selectedItem?.id === rule.id
                      ? 'bg-purple-50 border-purple-300'
                      : 'bg-gray-50 border-gray-200 hover:bg-purple-50'
                  }`}
                >
                  <Badge className="bg-purple-100 text-purple-700 border-purple-200 mb-1">
                    {rule.code}
                  </Badge>
                  <p className="text-gray-700 truncate">{rule.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Impact View */}
        <div className="lg:col-span-2">
          {renderImpactView()}
        </div>
      </div>
    </div>
  );
}
