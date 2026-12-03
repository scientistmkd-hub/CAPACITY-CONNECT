import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  Database,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareHeart,
  PlusCircle,
  Settings,
  ShieldCheck,
  Target,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import type { UserRole } from '../../types';

export interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  trainee: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'My Courses', to: '/dashboard/my-courses', icon: BookOpen },
    { label: 'Explore Courses', to: '/courses', icon: Compass },
    { label: 'My Skills', to: '/dashboard/skills', icon: BarChart3 },
    { label: 'Skill Gap Analysis', to: '/dashboard/skill-gaps', icon: Target },
    { label: 'Trainer Match', to: '/dashboard/trainer-match', icon: UserCheck },
    { label: 'Assessments', to: '/dashboard/assessments', icon: ClipboardCheck },
    { label: 'Certificates', to: '/dashboard/certificates', icon: Award },
    { label: 'AI Assistant', to: '/dashboard/ai-assistant', icon: Bot },
    { label: 'Notifications', to: '/dashboard/notifications', icon: Bell },
    { label: 'Profile', to: '/dashboard/profile', icon: UserCircle },
  ],
  trainer: [
    { label: 'Dashboard', to: '/trainer', icon: LayoutDashboard },
    { label: 'My Courses', to: '/trainer/courses', icon: BookOpen },
    { label: 'Create Course', to: '/trainer/create-course', icon: PlusCircle },
    { label: 'Learning Materials', to: '/trainer/materials', icon: FileText },
    { label: 'Assessments', to: '/trainer/assessments', icon: ClipboardCheck },
    { label: 'Students', to: '/trainer/students', icon: GraduationCap },
    { label: 'Performance', to: '/trainer/performance', icon: BarChart3 },
    { label: 'Notifications', to: '/trainer/notifications', icon: Bell },
    { label: 'Profile', to: '/trainer/profile', icon: UserCircle },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Trainers', to: '/admin/trainers', icon: ShieldCheck },
    { label: 'Trainees', to: '/admin/trainees', icon: GraduationCap },
    { label: 'Courses', to: '/admin/courses', icon: BookOpen },
    { label: 'Enrollments', to: '/admin/enrollments', icon: UserCheck },
    { label: 'Assessments', to: '/admin/assessments', icon: ClipboardCheck },
    { label: 'Certificates', to: '/admin/certificates', icon: Award },
    { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
    { label: 'Feedback', to: '/admin/feedback', icon: MessageSquareHeart },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ],
};

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({ title, subtitle, children }) => {
  const { currentUser, logout, isFirebaseMode } = useAuth();
  const { dataset, markNotificationRead } = useAppData();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  if (!currentUser) return null;

  const navItems = ROLE_NAV_ITEMS[currentUser.role];
  const userNotifications = dataset.notifications.filter(
    (n) => n.userId === currentUser.id || n.userId === 'all'
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const notifRoute =
    currentUser.role === 'trainer'
      ? '/trainer/notifications'
      : currentUser.role === 'admin'
        ? '/admin/announcements'
        : '/dashboard/notifications';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#14213D] text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <Link to="/" className="font-display text-base font-extrabold tracking-tight text-white whitespace-nowrap">
            SKILORA
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-slate-800/80">
          <p className="text-xs font-medium text-sky-300 capitalize">{currentUser.role} Portal</p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">{currentUser.fullName}</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <div className="px-3 py-2 rounded-lg bg-slate-900/60 text-xs text-slate-300 flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-[#06B6D4] shrink-0" />
            <span className="truncate">
              {isFirebaseMode ? 'Cloud sync active' : 'Local storage'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold text-slate-900 truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/courses"
              className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-[#14213D] border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              Browse Catalog
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifDrawerOpen((o) => !o)}
                className="relative p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#2563EB] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDrawerOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">Notifications</span>
                    <Link
                      to={notifRoute}
                      onClick={() => setNotifDrawerOpen(false)}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {userNotifications.slice(0, 5).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifDrawerOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                          n.read ? 'bg-white' : 'bg-sky-50/40'
                        }`}
                      >
                        <p className="text-xs font-medium text-[#2563EB]">{n.type}</p>
                        <p className="text-sm font-semibold text-slate-900 mt-0.5 line-clamp-1">{n.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                      </button>
                    ))}
                    {userNotifications.length === 0 && (
                      <p className="px-4 py-6 text-xs text-slate-500 text-center">
                        No notifications yet.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
