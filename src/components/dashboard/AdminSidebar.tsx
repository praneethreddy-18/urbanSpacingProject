import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Activity,
  UserCheck,
  CalendarClock,
  Briefcase,
  FolderKanban,
  MessageSquareQuote,
  MessageCircle,
  Settings,
  Globe,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useApp } from '@/context/AppContext';

const sidebarItems = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Website Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Visitors', to: '/admin/visitors', icon: Users },
  { label: 'Visitor Activity', to: '/admin/activity', icon: Activity },
  { label: 'Leads', to: '/admin/leads', icon: UserCheck },
  { label: 'Follow-ups', to: '/admin/follow-ups', icon: CalendarClock },
  { label: 'Services', to: '/admin/services', icon: Briefcase },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Testimonials', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'WhatsApp Config', to: '/admin/whatsapp', icon: MessageCircle },
  { label: 'Website Settings', to: '/admin/settings', icon: Settings },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ mobileOpen, onClose }) => {
  const { websiteSettings, leads } = useApp();
  const newLeadsCount = leads.filter((l) => l.status === 'New').length;

  const content = (
    <div className="flex h-full flex-col bg-[#1F1D1B] text-[#EAE2D6]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/admin" onClick={onClose}>
          <BrandLogo name={websiteSettings.companyName} variant="light" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1 text-[#D9CEBD] hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9C8E7D]">
        Studio Operations & CRM
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-1">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#B08D57] text-[#1F1D1B] font-semibold shadow-sm'
                    : 'text-[#D9CEBD] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {item.label === 'Leads' && newLeadsCount > 0 && (
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                  {newLeadsCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#C9A978]/40 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#C9A978] hover:bg-[#C9A978] hover:text-[#1F1D1B] transition"
        >
          <Globe className="w-4 h-4" />
          View Public Website
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={onClose} />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{content}</div>
        </div>
      )}
    </>
  );
};
