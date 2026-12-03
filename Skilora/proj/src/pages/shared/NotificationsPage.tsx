import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

export const NotificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, markNotificationRead, markAllNotificationsRead } = useAppData();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (!currentUser) return null;

  const userNotifications = dataset.notifications.filter(
    (n) => n.userId === currentUser.id || n.userId === 'all'
  );
  const visible =
    filter === 'unread' ? userNotifications.filter((n) => !n.read) : userNotifications;

  return (
    <DashboardShell title="Notifications" subtitle="Course updates, assessments, certificates, and alerts">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                filter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              All ({userNotifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                filter === 'unread' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Unread ({userNotifications.filter((n) => !n.read).length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => markAllNotificationsRead(currentUser.id)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {visible.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read ? 'bg-white' : 'bg-sky-50/40'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#2563EB]">{n.type}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{n.createdAt}</span>
                  {!n.read && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#14213D]">Unread</span>
                    </>
                  )}
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">{n.title}</p>
                <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
                {n.link && (
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(n.link!);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    Open
                  </button>
                )}
              </div>
            </div>
          ))}

          {visible.length === 0 && (
            <div className="p-12 text-center">
              <Bell className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-display text-base font-bold text-slate-900 mt-2">
                No notifications to display
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Course enrollments, material uploads, and quiz results appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
};
