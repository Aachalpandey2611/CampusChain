import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications').then(({ data }) => { 
        setNotifications(data.notifications); 
        setUnreadCount(data.unreadCount); 
    }).finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    // Mock logic
    setNotifications(ns => ns.map(n => n._id === id ? { ...n, read: true } : n));
    setUnreadCount(c => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const iconMap = { transaction: 'payments', system: 'hub', alert: 'gpp_maybe', promo: 'military_tech' };
  const colorMap = { transaction: 'text-tertiary', system: 'text-secondary', alert: 'text-error', promo: 'text-primary' };
  const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const stagger = {
    container: { animate: { transition: { staggerChildren: 0.05 } } },
    item: { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 } }
  };

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        <motion.div variants={stagger.container} initial="initial" animate="animate" className="max-w-4xl mx-auto space-y-16">
          
          {/* Header */}
          <motion.div variants={stagger.item} className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-3">Signal Intercepts</p>
              <h1 className="font-headline font-black text-6xl text-white tracking-tighter">System <span className="text-glow">Logs</span></h1>
              <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                Incoming data packets from the institution's decentralized financial meshnet.
              </p>
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="h-14 px-8 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black text-white/40 uppercase tracking-widest hover:text-primary hover:border-primary/30 transition-all">
                Clear All Buffers
              </button>
            )}
          </motion.div>

          {loading ? (
            <div className="space-y-4 animate-pulse pt-10">
               {[1,2,3,4,5].map(i => <div key={i} className="h-20 bg-white/5 rounded-2xl" />)}
            </div>
          ) : notifications.length === 0 ? (
            <motion.div variants={stagger.item} className="card p-24 text-center glass border border-white/5 opacity-40">
              <span className="material-icons text-6xl mb-6">sensors_off</span>
              <p className="font-headline font-black text-white text-xl uppercase tracking-widest italic">Buffer empty. No signals detected.</p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {notifications.map((n, i) => (
                <motion.div key={n._id} variants={stagger.item}
                  onClick={() => !n.read && markRead(n._id)}
                  className={`card p-6 flex items-center gap-6 cursor-pointer border transition-all ${!n.read ? 'bg-primary/5 border-primary/20 hover:bg-primary/10' : 'bg-white/5 border-white/5 opacity-60 hover:border-white/20 hover:bg-white/[0.08]'}`}
                >
                  <div className={`w-12 h-12 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center flex-shrink-0 ${colorMap[n.type] || colorMap.system}`}>
                    <span className="material-icons text-2xl">{iconMap[n.type] || 'info'}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                       <h4 className={`font-headline font-black text-lg uppercase tracking-tight truncate ${!n.read ? 'text-white' : 'text-white/40'}`}>{n.title}</h4>
                       {!n.read && <span className="w-2 h-2 rounded-full bg-primary shadow-neon-primary animate-pulse" />}
                    </div>
                    <p className={`text-xs font-medium leading-relaxed truncate ${!n.read ? 'text-on-surface-variant' : 'text-white/20'}`}>{n.body}</p>
                  </div>

                  <div className="text-right flex-shrink-0">
                     <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">{fmtDate(n.createdAt)}</p>
                     <p className={`text-[8px] font-bold uppercase tracking-[0.2em] ${colorMap[n.type] || 'text-white/30'}`}>{n.type || 'SYSTEM'}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Infrastructure status */}
          <motion.div variants={stagger.item} className="p-8 rounded-[2rem] bg-secondary/[0.03] border border-secondary/20 flex items-center gap-6">
             <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                <span className="material-icons text-secondary text-sm">wifi_tethering</span>
             </div>
             <p className="text-[9px] font-black text-secondary/60 uppercase tracking-[0.3em]">Institutional relay frequency: 2,400 THz · Encryption: AES-4096-ECC</p>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
};

export default Notifications;
