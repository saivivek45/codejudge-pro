import { Activity, BarChart3, FileCode2, LayoutDashboard, Settings, Users } from 'lucide-react';

export const adminRoutes = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Problems', path: '/problems', icon: FileCode2 },
  { label: 'Users', path: '/users', icon: Users },
  { label: 'Submissions', path: '/submissions', icon: Activity },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
];
