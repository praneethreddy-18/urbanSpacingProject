import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Globe, LogOut, Menu, User, ChevronDown } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatTimeShort } from '@/utils/formatters';

interface AdminTopbarProps {
  onOpenSidebar: () => void;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({ onOpenSidebar }) => {
  const { leads, activities, logoutAdmin } = useApp();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const recentNotifications = [
    ...leads.slice(0, 2).map((l) => ({
      id: l.leadId,
      title: `New Lead: ${l.fullName}`,
      desc: `${l.interestedService} · ${l.budget}`,
      time: formatTimeShort(l.dateReceived),
      to: `/admin/leads/${l.leadId}`,
    })),
    ...activities.slice(0, 2).map((a) => ({
      id: a.id,
      title: a.title,
      desc: `${a.visitorId} · ${a.pageName}`,
      time: formatTimeShort(a.timestamp),
      to: `/admin/visitors/${a.visitorId}`,
    })),
  ];

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          <span>Analytics & Lead Engine Active</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          <Globe className="w-3.5 h-3.5 text-[#9A7B4F]" />
          <span className="hidden sm:inline">Customer Website</span>
        </Link>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#9A7B4F] text-[10px] font-bold text-white">
              {recentNotifications.length}
            </span>
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-30">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-800">Studio Alerts</span>
                <span className="text-[11px] text-[#9A7B4F]">Live Mock Feed</span>
              </div>
              <div className="mt-2 space-y-1">
                {recentNotifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate(n.to);
                    }}
                    className="w-full rounded-xl p-2 text-left hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {n.title}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{n.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-1.5 hover:bg-slate-50 transition"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1F1D1B] text-[#C9A978]">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden md:block text-left leading-tight">
              <div className="text-xs font-semibold text-slate-900">Rhea Kapoor</div>
              <div className="text-[10px] text-slate-500">Studio Admin</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-30">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/admin/settings');
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Website Settings
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
