import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import {
  LayoutDashboard,
  User,
  Award,
  FileText,
  TrendingUp,
  Users,
  CheckCircle,
  FileBadge,
  ClipboardCheck,
  Settings,
  LogOut,
  GraduationCap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: UserRole[]; // Which roles can see this item
}

// All navigation items with role restrictions
const allNavItems: NavItem[] = [
  // Student items
  { label: 'Dashboard', href: '/student/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, roles: ['STUDENT'] },
  { label: 'Profile', href: '/student/profile', icon: <User className="h-5 w-5" />, roles: ['STUDENT'] },
  { label: 'Skills', href: '/student/skills', icon: <Award className="h-5 w-5" />, roles: ['STUDENT'] },
  { label: 'Documents', href: '/student/documents', icon: <FileText className="h-5 w-5" />, roles: ['STUDENT'] },
  { label: 'Performance', href: '/student/performance', icon: <TrendingUp className="h-5 w-5" />, roles: ['STUDENT'] },
  
  // HR items
  { label: 'Dashboard', href: '/hr/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, roles: ['HR'] },
  { label: 'Students', href: '/hr/students', icon: <Users className="h-5 w-5" />, roles: ['HR', 'ADMIN'] },
  { label: 'Skill Verification', href: '/hr/skills', icon: <CheckCircle className="h-5 w-5" />, roles: ['HR', 'ADMIN'] },
  { label: 'Document Verification', href: '/hr/documents', icon: <FileBadge className="h-5 w-5" />, roles: ['HR', 'ADMIN'] },
  { label: 'Performance', href: '/hr/performance', icon: <ClipboardCheck className="h-5 w-5" />, roles: ['HR', 'ADMIN'] },
  
  // Admin items
  { label: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, roles: ['ADMIN'] },
  
  // Common items for all roles
  { label: 'Settings', href: '/settings', icon: <Settings className="h-5 w-5" />, roles: ['STUDENT', 'HR', 'ADMIN'] },
];

export const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  // Filter nav items based on user role from /api/auth/me
  const getNavItems = (): NavItem[] => {
    if (!user?.role) return [];
    return allNavItems.filter(item => item.roles.includes(user.role));
  };

  const navItems = getNavItems();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-sidebar">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold text-sidebar-foreground">JUPITER</span>
        </div>

        {/* Navigation - Dynamic based on user role */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                location.pathname === item.href
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User section - Data from /api/auth/me */}
        <div className="border-t p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 truncate">
              <p className="text-sm font-medium text-sidebar-foreground">{user?.name || 'Loading...'}</p>
              <p className="text-xs text-muted-foreground">{user?.role || ''}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent/50"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  );
};
