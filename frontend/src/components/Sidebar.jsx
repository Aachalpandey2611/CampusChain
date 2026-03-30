import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { icon: 'qr_code_scanner', label: 'SCAN', to: '/scan' },
  { icon: 'dashboard', label: 'MONITOR', to: '/dashboard' },
  { icon: 'account_balance_wallet', label: 'VAULT', to: '/wallet' },
  { icon: 'receipt_long', label: 'LEDGER', to: '/transactions' },
  { icon: 'send', label: 'TRANSFER', to: '/send' },
  { icon: 'qr_code', label: 'RECEIVE', to: '/receive' },
  { icon: 'analytics', label: 'ANALYTICS', to: '/insights' },
  { icon: 'autorenew', label: 'RECURRING', to: '/recurring' },
  { icon: 'notifications', label: 'ALERTS', to: '/notifications' },
  { icon: 'admin_panel_settings', label: 'CONTROL', to: '/admin', adminOnly: true },
  { icon: 'settings', label: 'CONFIG', to: '/settings' },
];

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="fixed left-0 top-0 h-full w-80 flex flex-col bg-[#050505] border-r border-white/5 z-50">
      <div className="p-8 pb-6 border-b border-white/5">
        <div onClick={() => navigate('/dashboard')} className="flex items-center gap-4 cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-primary-gradient flex items-center justify-center shadow-neon-primary">
            <span className="material-icons text-white text-2xl">link</span>
          </div>
          <h1 className="font-headline font-black text-white text-2xl tracking-tighter">Campus<span className="opacity-40">Chain</span></h1>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1">
        {navItems.filter(i => !i.adminOnly || isAdmin).map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-4 px-6 py-4 rounded-xl transition-all
               ${isActive ? 'bg-primary/10 text-primary border border-primary/20' : 'text-white/40 hover:bg-white/5 hover:text-white'}`
            }
          >
            <span className="material-icons text-xl">{item.icon}</span>
            <span className="text-[10px] font-black tracking-[0.2em]">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-6 border-t border-white/5 bg-[#080808]">
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 mb-4">
          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
             <span className="text-white font-black text-sm">{user?.name?.charAt(0)}</span>
          </div>
          <div className="min-w-0">
             <p className="font-headline font-black text-white text-sm truncate">{user?.name}</p>
             <p className="text-[9px] font-black text-primary/60 uppercase tracking-widest">{user?.role} NODE</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full py-4 text-secondary font-black text-[10px] uppercase tracking-widest hover:bg-secondary/10 rounded-xl transition-all border border-transparent hover:border-secondary/20 flex items-center justify-center gap-3">
          <span className="material-icons text-lg">power_settings_new</span>
          TERMINAL END
        </button>
      </div>
    </div>
  );
};

export default Sidebar;


