import { Eye, TrendingUp } from 'lucide-react';
import { BPMNTemplate } from '../../types/template';
import { getComplexityColor, getIndustryIcon } from '../../utils/template-utils';
import { Button } from '../ui/button';

interface TemplateCardProps {
  template: BPMNTemplate;
  onPreview: () => void;
  onUse: () => void;
}

export function TemplateCard({ template, onPreview, onUse }: TemplateCardProps) {
  return (
    <div className="group bg-white rounded-xl border-2 border-gray-200 hover:border-orange-300 hover:shadow-lg transition-all duration-200 overflow-hidden">
      {/* Thumbnail placeholder - could be generated */}
      <div className="h-32 bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-5xl">{getIndustryIcon(template.industry)}</div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-gray-900 line-clamp-2 flex-1">
            {template.name}
          </h3>
          {template.usageCount && (
            <div className="flex items-center gap-1 text-xs text-gray-500 ml-2">
              <TrendingUp className="size-3" />
              {template.usageCount}
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
          {template.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className={`px-2 py-0.5 rounded-md text-xs border ${getComplexityColor(template.complexity)}`}>
            {template.complexity}
          </span>
          {template.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md text-xs"
            >
              {tag}
            </span>
          ))}
          {template.tags.length > 2 && (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md text-xs">
              +{template.tags.length - 2}
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-gray-500 mb-3 pb-3 border-b border-gray-200">
          <div>{template.nodes.length} nodes</div>
          <div>{template.edges.length} edges</div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onPreview}
            className="flex-1 border-gray-300 hover:bg-gray-100 group-hover:border-orange-300"
          >
            <Eye className="size-3.5 mr-1.5" />
            Xem
          </Button>
          <Button
            size="sm"
            onClick={onUse}
            className="flex-1 bg-orange-500 hover:bg-orange-600"
          >
            Dùng ngay
          </Button>
        </div>
      </div>
    </div>
  );
}
