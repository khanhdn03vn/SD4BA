import { useState } from 'react';
import { X, Plus, Search, FileText, Shield, Users, Target, Link2, TrendingUp, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { RequirementsTab } from './tabs/RequirementsTab';
import { BusinessRulesTab } from './tabs/BusinessRulesTab';
import { StakeholdersTab } from './tabs/StakeholdersTab';
import { GoalsTab } from './tabs/GoalsTab';
import { ImpactAnalysisTab } from './tabs/ImpactAnalysisTab';

export interface Requirement {
  id: string;
  code: string;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Draft' | 'Approved' | 'Implemented' | 'Rejected';
  stakeholders: string[];
  linkedNodes: string[];
  createdDate: string;
  modifiedDate: string;
}

export interface BusinessRule {
  id: string;
  code: string;
  title: string;
  description: string;
  category: 'Validation' | 'Calculation' | 'Authorization' | 'Workflow';
  linkedNodes: string[];
  linkedRequirements: string[];
  createdDate: string;
  modifiedDate: string;
}

export interface Stakeholder {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  responsibilities: string[];
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  type: 'Business' | 'Technical' | 'User';
  scope: 'In Scope' | 'Out of Scope';
  linkedRequirements: string[];
}

interface RequirementHubProps {
  projectId: string;
  onClose: () => void;
  requirements: Requirement[];
  businessRules: BusinessRule[];
  stakeholders: Stakeholder[];
  goals: Goal[];
  onUpdateRequirements: (reqs: Requirement[]) => void;
  onUpdateBusinessRules: (rules: BusinessRule[]) => void;
  onUpdateStakeholders: (stakeholders: Stakeholder[]) => void;
  onUpdateGoals: (goals: Goal[]) => void;
}

export function RequirementHub({
  projectId,
  onClose,
  requirements,
  businessRules,
  stakeholders,
  goals,
  onUpdateRequirements,
  onUpdateBusinessRules,
  onUpdateStakeholders,
  onUpdateGoals,
}: RequirementHubProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('requirements');

  const stats = {
    requirements: requirements.length,
    approved: requirements.filter(r => r.status === 'Approved').length,
    rules: businessRules.length,
    stakeholders: stakeholders.length,
    goals: goals.length,
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-orange-50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500 rounded-xl">
                <FileText className="size-6 text-white" />
              </div>
              <div>
                <h2 className="text-gray-900">Trung tâm Quản lý Yêu cầu</h2>
                <p className="text-gray-600">Requirement Hub - Số hóa toàn bộ yêu cầu nghiệp vụ</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="size-5" />
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-5 gap-3">
            <div className="bg-white rounded-lg border border-orange-200 p-3">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="size-4 text-orange-600" />
                <span className="text-gray-600">Yêu cầu</span>
              </div>
              <div className="text-gray-900">{stats.requirements}</div>
            </div>
            <div className="bg-white rounded-lg border border-green-200 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="size-4 text-green-600" />
                <span className="text-gray-600">Đã duyệt</span>
              </div>
              <div className="text-gray-900">{stats.approved}</div>
            </div>
            <div className="bg-white rounded-lg border border-purple-200 p-3">
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className="size-4 text-purple-600" />
                <span className="text-gray-600">Quy tắc</span>
              </div>
              <div className="text-gray-900">{stats.rules}</div>
            </div>
            <div className="bg-white rounded-lg border border-blue-200 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Users className="size-4 text-blue-600" />
                <span className="text-gray-600">Stakeholders</span>
              </div>
              <div className="text-gray-900">{stats.stakeholders}</div>
            </div>
            <div className="bg-white rounded-lg border border-amber-200 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Target className="size-4 text-amber-600" />
                <span className="text-gray-600">Mục tiêu</span>
              </div>
              <div className="text-gray-900">{stats.goals}</div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm yêu cầu, quy tắc, stakeholder..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="px-6 pt-3 bg-white border-b border-gray-200 rounded-none w-full justify-start">
              <TabsTrigger value="requirements" className="data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700">
                <FileText className="size-4 mr-2" />
                Yêu cầu
              </TabsTrigger>
              <TabsTrigger value="rules" className="data-[state=active]:bg-purple-50 data-[state=active]:text-purple-700">
                <Shield className="size-4 mr-2" />
                Business Rules
              </TabsTrigger>
              <TabsTrigger value="stakeholders" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
                <Users className="size-4 mr-2" />
                Stakeholders
              </TabsTrigger>
              <TabsTrigger value="goals" className="data-[state=active]:bg-amber-50 data-[state=active]:text-amber-700">
                <Target className="size-4 mr-2" />
                Mục tiêu & Phạm vi
              </TabsTrigger>
              <TabsTrigger value="impact" className="data-[state=active]:bg-red-50 data-[state=active]:text-red-700">
                <TrendingUp className="size-4 mr-2" />
                Phân tích tác động
              </TabsTrigger>
            </TabsList>

            <TabsContent value="requirements" className="flex-1 overflow-auto p-6 mt-0">
              <RequirementsTab
                requirements={requirements}
                searchQuery={searchQuery}
                onUpdate={onUpdateRequirements}
              />
            </TabsContent>

            <TabsContent value="rules" className="flex-1 overflow-auto p-6 mt-0">
              <BusinessRulesTab
                businessRules={businessRules}
                requirements={requirements}
                searchQuery={searchQuery}
                onUpdate={onUpdateBusinessRules}
              />
            </TabsContent>

            <TabsContent value="stakeholders" className="flex-1 overflow-auto p-6 mt-0">
              <StakeholdersTab
                stakeholders={stakeholders}
                searchQuery={searchQuery}
                onUpdate={onUpdateStakeholders}
              />
            </TabsContent>

            <TabsContent value="goals" className="flex-1 overflow-auto p-6 mt-0">
              <GoalsTab
                goals={goals}
                requirements={requirements}
                searchQuery={searchQuery}
                onUpdate={onUpdateGoals}
              />
            </TabsContent>

            <TabsContent value="impact" className="flex-1 overflow-auto p-6 mt-0">
              <ImpactAnalysisTab
                requirements={requirements}
                businessRules={businessRules}
                goals={goals}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}