import { useState } from 'react';
import {
  LayoutDashboard,
  User,
  Settings,
  HelpCircle,
  Menu,
  FolderKanban,
  LogOut,
  FileText,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { useAuth } from '@/contexts/AuthContext';
import { UserProfile } from '@/components/auth/UserProfile';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  activeItem?: string;
  onNavigate?: (item: string) => void;
}

const menuItems = [
  {
    id: 'dashboard',
    label: 'Dự án',
    icon: FolderKanban,
    description: 'Quản lý dự án và sơ đồ',
  },
  {
    id: 'account',
    label: 'Tài khoản',
    icon: User,
    description: 'Thông tin tài khoản',
  },
  {
    id: 'settings',
    label: 'Cài đặt',
    icon: Settings,
    description: 'Cấu hình hệ thống',
  },
  {
    id: 'help',
    label: 'Hướng dẫn',
    icon: HelpCircle,
    description: 'Trợ giúp và tài liệu',
  },
  {
    id: 'documents',
    label: 'Tài liệu',
    icon: FileText,
    description: 'Quản lý tài liệu',
  },
];

export function Sidebar({ activeItem = 'dashboard', onNavigate }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleMenuClick = (itemId: string) => {
    if (onNavigate) {
      onNavigate(itemId);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <TooltipProvider delayDuration={0}>
      <div
        className={`relative h-full bg-white/80 backdrop-blur-xl border-r border-gray-200/50 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Header with Hamburger Menu */}
        <div className="p-4 border-b border-gray-200/50">
          <div className="flex items-center gap-3">
            {/* Hamburger Menu Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  className="shrink-0 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  <Menu className="size-5 text-gray-700" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{isCollapsed ? 'Mở rộng' : 'Thu gọn'} sidebar</p>
              </TooltipContent>
            </Tooltip>

            {/* Logo */}
            {!isCollapsed && (
              <>
                <div className="p-2 bg-orange-500 rounded-xl shadow-lg">
                  <LayoutDashboard className="size-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-gray-900 truncate">
                    Smart Diagram
                  </h2>
                  <p className="text-xs text-gray-500 truncate">Business Analyst Tool</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <div className="flex-1 py-4 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;

            const button = (
              <Button
                key={item.id}
                variant={isActive ? 'default' : 'ghost'}
                className={`w-full ${
                  isCollapsed ? 'justify-center px-0' : 'justify-start'
                } transition-all ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-lg hover:bg-orange-600'
                    : 'hover:bg-orange-50 text-gray-700 hover:text-orange-600'
                }`}
                onClick={() => handleMenuClick(item.id)}
              >
                <Icon className={`${isCollapsed ? '' : 'mr-3'} size-5 shrink-0`} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Button>
            );

            if (isCollapsed) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>{button}</TooltipTrigger>
                  <TooltipContent side="right" className="flex flex-col gap-1">
                    <p className="font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            return button;
          })}
        </div>

        <Separator className="my-2" />

        {/* User Section */}
        <div className="p-3">
          {isCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center justify-center">
                  <div className="size-10 rounded-full bg-orange-500 flex items-center justify-center text-white cursor-pointer">
                    <User className="size-5" />
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p className="font-medium">{user?.name || 'User'}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <UserProfile />
          )}

          {!isCollapsed && (
            <Button
              variant="ghost"
              className="w-full mt-2 text-gray-600 hover:text-red-600 hover:bg-red-50 justify-start"
              onClick={handleLogout}
            >
              <LogOut className="size-4 mr-3" />
              <span>Đăng xuất</span>
            </Button>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}