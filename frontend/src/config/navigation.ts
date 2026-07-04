import { ROUTES } from './routes';
import { UserRole } from './permissions';
import {
  LayoutDashboard,
  LineChart,
  Brain,
  Target,
  GitBranch,
  FileText,
  MessageSquare,
  Settings,
  type LucideIcon
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
  children?: Omit<NavItem, 'icon'>[];
  requiredRole?: UserRole[];
  badge?: 'new' | 'beta';
}

export const NAVIGATION: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: ROUTES.DASHBOARD,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: LineChart,
    path: ROUTES.ANALYTICS,
    children: [
      { id: 'analytics-sales', label: 'Sales Breakdown', path: ROUTES.ANALYTICS_SALES },
      { id: 'analytics-trends', label: 'Trend Analysis', path: ROUTES.ANALYTICS_TRENDS },
      { id: 'analytics-category', label: 'Category Performance', path: ROUTES.ANALYTICS_CATEGORY },
    ]
  },
  {
    id: 'forecast',
    label: 'Forecast',
    icon: Brain,
    path: ROUTES.FORECAST,
    requiredRole: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.ANALYST],
  },
  {
    id: 'decisions',
    label: 'Decision Center',
    icon: Target,
    path: ROUTES.DECISION_CENTER,
  },
  {
    id: 'what-if',
    label: 'What-If Analysis',
    icon: GitBranch,
    path: ROUTES.WHAT_IF,
    requiredRole: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.ANALYST],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: FileText,
    path: ROUTES.REPORTS,
    requiredRole: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.ANALYST],
  },
  {
    id: 'assistant',
    label: 'AI Assistant',
    icon: MessageSquare,
    path: ROUTES.AI_ASSISTANT,
    badge: 'beta',
    requiredRole: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER, UserRole.ANALYST],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    path: ROUTES.SETTINGS,
    requiredRole: [UserRole.SUPER_ADMIN, UserRole.ADMIN],
  }
];
