import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const TiltCard = ({ children, className }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={className}
    >
      <div style={{ transform: "translateZ(50px)", transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </motion.div>
  );
};

const stagger = { 
  container: { animate: { transition: { staggerChildren: 0.1 } } }, 
  item: { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 } } 
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then(res => {
        setWallet({ balance: res.data.stats.totalBalance, monthlyInflow: res.data.stats.monthlyIncome, monthlyOutflow: res.data.stats.monthlyExpense });
        setTxs(res.data.recentTransactions);
      })
      .catch(err => console.error("Error fetching dashboard:", err))
      .finally(() => setLoading(false));
  }, []);

  const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
  const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const quickActions = [
    { icon: 'send', label: 'Send Assets', sub: 'Instant network transfer', onClick: () => navigate('/send'), color: 'text-primary' },
    { icon: 'qr_code_scanner', label: 'Scan to Pay', sub: 'Universal QR terminal', onClick: () => navigate('/scan'), color: 'text-secondary' },
    { icon: 'history', label: 'Audit Log', sub: 'Full ledger record', onClick: () => navigate('/transactions'), color: 'text-tertiary' },
  ];

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        {loading ? (
          <div className="max-w-7xl mx-auto space-y-8 animate-pulse pt-20 text-center">
             <span className="material-icons text-7xl text-primary/20 animate-spin">sync</span>
             <p className="text-primary font-bold tracking-widest uppercase">Initializing Vault...</p>
          </div>
        ) : (
          <motion.div variants={stagger.container} initial="initial" animate="animate" className="space-y-16 max-w-7xl mx-auto">
            {/* Header */}
            <motion.div variants={stagger.item} className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-3">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
                <h1 className="font-headline font-black text-6xl text-white tracking-tighter">
                  Welcome, <span className="text-glow">{user?.name?.split(' ')[0]}</span>.
                </h1>
              </div>
              <div className="flex gap-4">
                <button onClick={() => navigate('/notifications')} className="h-16 w-16 flex items-center justify-center rounded-2xl glass border border-white/10 hover:border-primary/50 transition-all group relative">
                   <span className="material-icons text-on-surface-variant group-hover:text-primary">notifications</span>
                   <span className="absolute top-4 right-4 w-2 h-2 bg-secondary rounded-full shadow-[0_0_10px_rgba(255,0,85,1)]" />
                </button>
              </div>
            </motion.div>

            {/* Premium 3D Balance Card */}
            <motion.div variants={stagger.item}>
               <TiltCard className="relative rounded-[2.5rem] bg-gradient-to-br from-[#0c0c0e] to-[#121212] p-16 text-white overflow-hidden border border-white/5 shadow-2xl">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/5 rounded-full blur-[80px] pointer-events-none" />
                  
                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20">
                    <div>
                      <p className="text-primary/60 text-[10px] font-black uppercase tracking-[0.3em] mb-6">Consolidated Balance</p>
                      <p className="font-headline font-black text-8xl mb-4 tracking-tighter text-glow-primary">
                        {fmt(wallet?.balance)}
                      </p>
                      <div className="flex items-center gap-4 py-2 px-4 rounded-xl bg-white/5 border border-white/5 w-fit">
                        <span className="material-icons text-primary/60 text-sm">lock</span>
                        <p className="text-primary font-mono text-sm tracking-widest">{user?.campusId || 'CC-MOCK-TX-B11'}</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-end gap-10">
                      <div className="grid grid-cols-2 gap-10 border-l border-white/10 pl-10">
                        <div>
                          <p className="text-white/40 text-[10px] font-bold tracking-widest uppercase mb-2">Network Inflow</p>
                          <p className="font-headline font-extrabold text-3xl text-tertiary">+{fmt(wallet?.monthlyInflow)}</p>
                        </div>
                        <div>
                          <p className="text-white/40 text-[10px] font-bold tracking-widest uppercase mb-2">Network Outflow</p>
                          <p className="font-headline font-extrabold text-3xl text-secondary">-{fmt(wallet?.monthlyOutflow)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                         <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                            <motion.div 
                              initial={{ width: 0 }} 
                              animate={{ width: '75%' }} 
                              transition={{ duration: 1.5, ease: 'easeOut' }}
                              className="h-full bg-primary-gradient shadow-neon-primary" 
                            />
                         </div>
                         <span className="text-[10px] font-black text-primary/60">EST.SAVINGS:75%</span>
                      </div>
                    </div>
                  </div>
               </TiltCard>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={stagger.item}>
              <h2 className="font-headline font-black text-2xl text-white mb-8 tracking-tight uppercase flex items-center gap-4">
                <span className="w-8 h-[2px] bg-primary/40" /> Operations Center
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {quickActions.map(a => (
                  <TiltCard key={a.label} className="group">
                    <button onClick={a.onClick} className="card p-10 w-full text-left h-full border border-white/5 hover:border-primary/30 transition-colors">
                      <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-8 border border-white/5 group-hover:shadow-[0_0_30px_rgba(0,240,255,0.15)] group-hover:border-primary/20 transition-all">
                        <span className={`material-icons text-4xl ${a.color} group-hover:scale-110 transition-transform`}>{a.icon}</span>
                      </div>
                      <p className="font-headline font-extrabold text-white text-2xl mb-2 tracking-tight">{a.label}</p>
                      <p className="text-on-surface-variant text-sm font-medium leading-relaxed">{a.sub}</p>
                    </button>
                  </TiltCard>
                ))}
              </div>
            </motion.div>

            {/* Transactions */}
            <motion.div variants={stagger.item}>
              <div className="flex justify-between items-end mb-8 px-2">
                <h2 className="font-headline font-black text-2xl text-white tracking-tight uppercase flex items-center gap-4">
                  <span className="w-8 h-[2px] bg-secondary/40" /> Verified Transactions
                </h2>
                <button onClick={() => navigate('/transactions')} className="text-primary font-black uppercase tracking-[0.2em] text-[10px] hover:text-white transition-colors">View Full Ledger</button>
              </div>
              <div className="card border border-white/5 p-4 space-y-4 glass">
                {txs.map((tx, i) => {
                  const isIncoming = tx.type === 'credit' || tx.type === 'receive';
                  return (
                    <motion.div key={tx.id} 
                      initial={{ opacity: 0, x: -10 }} 
                      animate={{ opacity: 1, x: 0 }} 
                      transition={{ delay: i * 0.1 }}
                      onClick={() => navigate(`/transactions/${tx.id}`)} 
                      className="flex items-center justify-between p-6 rounded-3xl bg-transparent hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-6">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isIncoming ? 'bg-tertiary/10 border-tertiary/20' : 'bg-primary/5 border-white/5'} border`}>
                          <span className={`material-icons text-3xl ${isIncoming ? 'text-tertiary' : 'text-primary'}`}>
                            {isIncoming ? 'arrow_downward' : 'arrow_upward'}
                          </span>
                        </div>
                        <div>
                          <p className="font-headline font-black text-white text-xl tracking-tight group-hover:text-primary transition-colors">{tx.merchant || 'Institutional Transfer'}</p>
                          <p className="text-sm text-on-surface-variant font-bold uppercase tracking-widest">{fmtDate(tx.date)}</p>
                        </div>
                      </div>
                      <p className={`font-headline font-black text-2xl ${isIncoming ? 'text-tertiary' : 'text-white'} text-glow`}>
                        {isIncoming ? '+' : '-'}{fmt(tx.amount)}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
