import { DiagramStatus } from '../../App';

export function getStatusBadge(status: DiagramStatus) {
  const configs = {
    draft: {
      label: 'Nháp',
      icon: '📝',
      className: 'bg-gray-100 text-gray-700 border-gray-300',
    },
    in_review: {
      label: 'Đang duyệt',
      icon: '🔍',
      className: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    },
    approved: {
      label: 'Đã duyệt',
      icon: '✅',
      className: 'bg-green-100 text-green-700 border-green-300',
    },
    archived: {
      label: 'Lưu trữ',
      icon: '📦',
      className: 'bg-gray-100 text-gray-500 border-gray-300',
    },
  };

  const config = configs[status];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-xs ${config.className}`}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}
