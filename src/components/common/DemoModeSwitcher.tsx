import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Activity, Eye, LayoutDashboard, Globe, Sparkles, ChevronUp, ChevronDown } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const DemoModeSwitcher: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentVisitorId, currentSessionId, activities, leads } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const isAdminRoute = location.pathname.startsWith('/admin');
  const myEventsCount = activities.filter((a) => a.visitorId === currentVisitorId).length;

  return (
    <div className="fixed bottom-4 left-4 z-40 hidden sm:block">
      <div className="rounded-2xl border border-[#D9CEBD] bg-[#1F1D1B]/95 text-[#FAF8F5] shadow-2xl backdrop-blur-md transition-all">
        <div className="flex items-center justify-between gap-3 px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium tracking-wide text-[#C9A978] uppercase text-[10px]">
              Client Demo Mode
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="text-[#D9CEBD] hover:text-white p-0.5 rounded"
            aria-label={collapsed ? 'Expand demo bar' : 'Collapse demo bar'}
          >
            {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {!collapsed && (
          <div className="border-t border-white/10 px-3.5 py-2.5 space-y-2.5">
            <div className="flex items-center gap-1.5 rounded-xl bg-white/5 p-1">
              <button
                type="button"
                onClick={() => navigate('/')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  !isAdminRoute
                    ? 'bg-[#B08D57] text-[#1F1D1B]'
                    : 'text-[#EAE2D6] hover:bg-white/10'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                Customer Website
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isAdminRoute
                    ? 'bg-[#B08D57] text-[#1F1D1B]'
                    : 'text-[#EAE2D6] hover:bg-white/10'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Admin Dashboard
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 text-[11px] text-[#D9CEBD]">
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  Live Visitor: <strong className="font-mono text-white">{currentVisitorId}</strong>
                </span>
                <span className="text-white/40">·</span>
                <span className="font-mono text-[#C9A978]">{myEventsCount} events</span>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/admin/visitors/${currentVisitorId}`)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C9A978] hover:underline"
                title={`Session ${currentSessionId} · ${leads.length} total mock leads`}
              >
                <Eye className="w-3 h-3" />
                Journey
              </button>
            </div>

            {!isAdminRoute && (
              <div className="flex items-center gap-1.5 text-[10px] text-[#D9CEBD]/80">
                <Sparkles className="w-3 h-3 text-[#C9A978]" />
                <span>Explore a kitchen/project & submit consultation to see live admin sync.</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
