import { useState } from 'react';
import { X, Search, Library } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { BPMNTemplate, TemplateIndustry } from '../../types/template';
import { templateLibrary, getTemplatesByIndustry, searchTemplates } from '../../data/template-library';
import { TemplateCard } from './TemplateCard';
import { TemplatePreviewDialog } from './TemplatePreviewDialog';
import { getIndustryLabel, getIndustryIcon } from '../../utils/template-utils';

interface TemplateLibraryPanelProps {
  onClose: () => void;
  onApplyTemplate: (template: BPMNTemplate) => void;
}

const industries: TemplateIndustry[] = [
  'ecommerce',
  'banking',
  'hr',
  'healthcare',
  'insurance',
  'logistics',
];

export function TemplateLibraryPanel({
  onClose,
  onApplyTemplate,
}: TemplateLibraryPanelProps) {
  const [selectedIndustry, setSelectedIndustry] = useState<TemplateIndustry | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<BPMNTemplate | null>(null);

  // Filter templates
  const filteredTemplates = (() => {
    let templates = templateLibrary;

    // Filter by industry
    if (selectedIndustry !== 'all') {
      templates = getTemplatesByIndustry(selectedIndustry);
    }

    // Filter by search
    if (searchQuery.trim()) {
      templates = searchTemplates(searchQuery);
      // Further filter by selected industry if applicable
      if (selectedIndustry !== 'all') {
        templates = templates.filter(t => t.industry === selectedIndustry);
      }
    }

    return templates;
  })();

  const handleUseTemplate = (template: BPMNTemplate) => {
    onApplyTemplate(template);
    onClose();
  };

  return (
    <>
      <div className="w-[480px] h-full bg-white border-l border-gray-200 flex flex-col shadow-xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-orange-50 to-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500 rounded-xl">
                <Library className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-gray-900">Template Library</h2>
                <p className="text-gray-500">
                  {filteredTemplates.length} templates
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-orange-100"
            >
              <X className="size-5" />
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm template..."
              className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Industry Tabs */}
        <div className="px-6 py-3 border-b border-gray-200 bg-gray-50 overflow-x-auto">
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedIndustry('all')}
              className={`
                px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors
                ${selectedIndustry === 'all'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }
              `}
            >
              Tất cả
            </button>
            {industries.map((industry) => (
              <button
                key={industry}
                onClick={() => setSelectedIndustry(industry)}
                className={`
                  px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors flex items-center gap-1.5
                  ${selectedIndustry === industry
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }
                `}
              >
                <span>{getIndustryIcon(industry)}</span>
                <span>{getIndustryLabel(industry)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Template Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-12">
              <Library className="size-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {searchQuery ? 'Không tìm thấy template' : 'Chưa có template'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onPreview={() => setPreviewTemplate(template)}
                  onUse={() => handleUseTemplate(template)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <p className="text-xs text-gray-600 text-center">
            💡 Tip: Các template có thể tùy chỉnh sau khi áp dụng
          </p>
        </div>
      </div>

      {/* Preview Dialog */}
      {previewTemplate && (
        <TemplatePreviewDialog
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onUse={() => handleUseTemplate(previewTemplate)}
        />
      )}
    </>
  );
}
