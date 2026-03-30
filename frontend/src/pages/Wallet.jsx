import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Wallet = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topupAmount, setTopupAmount] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupMsg, setTopupMsg] = useState('');

  useEffect(() => {
    Promise.all([api.get('/wallet'), api.get('/transactions')])
      .then(([w, t]) => { 
        setWallet(w.data); 
        setTxs(t.data.transactions.slice(0, 8)); 
      })
      .finally(() => setLoading(false));
  }, []);

  const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
  const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const handleTopup = async e => {
    e.preventDefault();
    if (!topupAmount || topupAmount <= 0) return;
    setTopupLoading(true); setTopupMsg('');
    await new Promise(r => setTimeout(r, 1200)); // Simulate processing
    setWallet(prev => ({ ...prev, balance: prev.balance + Number(topupAmount) }));
    setTopupMsg('Assets successfully bridge to vault.');
    setTopupAmount('');
    setTopupLoading(false);
  };

  const stagger = {
    container: { animate: { transition: { staggerChildren: 0.1 } } },
    item: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }
  };

  const exportStatement = () => {
    import('jspdf').then(({ default: jsPDF }) => {
      import('jspdf-autotable').then(() => {
        const doc = new jsPDF();
        doc.setFillColor(10, 10, 10);
        doc.rect(0, 0, 210, 297, 'F');
        doc.setTextColor(0, 240, 255);
        doc.setFontSize(22);
        doc.text("CAMPUSCHAIN TREASURY REPORT", 14, 25);
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text(`AUDIT ID: ${Math.random().toString(36).substr(2, 9).toUpperCase()}`, 14, 35);
        doc.text(`VAULT: ${user?.campusId}`, 14, 40);
        doc.text(`TIMESTAMP: ${new Date().toLocaleString()}`, 14, 45);

        const tableData = txs.map(t => [
          new Date(t.date).toLocaleDateString(),
          t.merchant || 'Transfer',
          t.type.toUpperCase(),
          fmt(t.amount)
        ]);

        doc.autoTable({
          startY: 55,
          head: [['DATE', 'COUNTERPARTY', 'PROTOCOL', 'AMOUNT']],
          body: tableData,
          theme: 'grid',
          headStyles: { fillColor: [0, 240, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
          bodyStyles: { fillColor: [15, 15, 15], textColor: [200, 200, 200] },
          alternateRowStyles: { fillColor: [20, 20, 20] },
          margin: { top: 55 }
        });

        doc.save(`${user?.campusId}_statement.pdf`);
      });
    });
  };

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        {loading ? (
          <div className="max-w-7xl mx-auto pt-20 text-center animate-pulse">
             <span className="material-icons text-6xl text-primary/20 animate-spin">refresh</span>
          </div>
        ) : (
          <motion.div variants={stagger.container} initial="initial" animate="animate" className="max-w-7xl mx-auto space-y-16">
            
            {/* Header */}
            <motion.div variants={stagger.item} className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-3">Treasury Management</p>
                <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Vault <span className="text-glow">Assets</span></h1>
                <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                  Manage your liquid capital and track institutional asset allocations across the CampusChain network.
                </p>
              </div>
              <div className="flex gap-4">
                 <button onClick={exportStatement} className="h-16 px-8 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-xs uppercase tracking-widest hover:border-primary/50 transition-all flex items-center gap-3">
                   <span className="material-icons text-xl">file_download</span> Export Statement
                 </button>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Left Column: Card & Stats */}
              <div className="lg:col-span-2 space-y-12">
                 
                 {/* 3D Virtual Card Mockup */}
                 <motion.div variants={stagger.item} className="relative group perspective-1000">
                    <div className="relative w-full h-[360px] rounded-[2.5rem] p-12 bg-gradient-to-br from-[#1a1a1a] via-[#0a0a0a] to-[#121212] overflow-hidden border border-white/10 shadow-2xl transition-all duration-700 group-hover:rotate-y-6">
                       {/* Abstract Background patterns */}
                       <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
                       <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
                       
                       <div className="relative z-10 h-full flex flex-col justify-between">
                          <div className="flex justify-between items-start">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-primary-gradient flex items-center justify-center">
                                   <span className="material-icons text-white text-xl">link</span>
                                </div>
                                <span className="font-headline font-black text-white text-xl tracking-tighter">CampusChain <span className="text-white/40 text-xs">VIRTUAL</span></span>
                             </div>
                             <span className="material-icons text-white/20 text-4xl">contactless</span>
                          </div>

                          <div>
                             <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Secured Vault Balance</p>
                             <p className="font-headline font-black text-7xl text-white tracking-tighter text-glow-primary">
                                {fmt(wallet?.balance)}
                             </p>
                          </div>

                          <div className="flex justify-between items-end">
                             <div>
                                <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Treasury ID</p>
                                <p className="font-mono text-white text-lg tracking-[0.2em]">{user?.campusId || 'CC-092-881-A'}</p>
                             </div>
                             <div className="w-16 h-10 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center overflow-hidden">
                                <div className="w-8 h-8 bg-secondary/20 rounded-full filter blur-md" />
                                <div className="w-8 h-8 bg-primary/20 rounded-full ml-[-12px] filter blur-md" />
                             </div>
                          </div>
                       </div>
                    </div>
                 </motion.div>

                 {/* Asset Stats Grid */}
                 <motion.div variants={stagger.item} className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { label: 'Weekly Velocity', value: '+12.5%', icon: 'trending_up', color: 'text-tertiary' },
                      { label: 'Network Stake', value: '$450.00', icon: 'token', color: 'text-primary' },
                      { label: 'Daily Cap', value: '$2,500', icon: 'speed', color: 'text-secondary' },
                      { label: 'Audit Status', value: 'CLEAN', icon: 'verified', color: 'text-white' },
                    ].map(s => (
                      <div key={s.label} className="card p-6 border border-white/5 bg-white/[0.01]">
                        <span className={`material-icons ${s.color} text-xl mb-4`}>{s.icon}</span>
                        <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">{s.label}</p>
                        <p className="font-headline font-black text-xl text-white">{s.value}</p>
                      </div>
                    ))}
                 </motion.div>
              </div>

              {/* Right Column: Actions & Recent */}
              <div className="space-y-12">
                 
                 {/* Deposit Section */}
                 <motion.div variants={stagger.item} className="card p-10 border border-primary/20 bg-primary/[0.02]">
                    <h3 className="font-headline font-black text-2xl text-white mb-6 uppercase tracking-tight">Bridge Assets</h3>
                    <form onSubmit={handleTopup} className="space-y-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Transfer Amount (USD)</label>
                          <input 
                            type="number" 
                            className="input-field h-14 bg-black/40" 
                            placeholder="0.00"
                            value={topupAmount} 
                            onChange={e => setTopupAmount(e.target.value)} 
                          />
                       </div>
                       <button type="submit" disabled={topupLoading} className="btn-primary w-full h-16 text-xs uppercase font-black tracking-[0.2em]">
                          {topupLoading ? <span className="material-icons animate-spin">sync</span> : 'Initialize Transfer'}
                       </button>
                    </form>
                    {topupMsg && <p className="mt-4 text-center text-[10px] font-bold text-tertiary uppercase tracking-widest animate-pulse">{topupMsg}</p>}
                 </motion.div>

                 {/* Mini Ledger */}
                 <motion.div variants={stagger.item} className="space-y-6">
                    <div className="flex justify-between items-center mb-4 px-2">
                       <h3 className="font-headline font-black text-base text-white uppercase tracking-tight">Recent Activity</h3>
                       <button onClick={() => navigate('/transactions')} className="text-[10px] font-black text-primary/60 hover:text-white uppercase tracking-widest">Full Ledger</button>
                    </div>
                    <div className="space-y-4">
                       {txs.map((tx, i) => (
                         <div key={tx.id || i} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                                  <span className="material-icons text-lg text-white/40">receipt</span>
                               </div>
                               <div>
                                  <p className="text-sm font-bold text-white truncate max-w-[120px]">{tx.merchant || 'Transfer'}</p>
                                  <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">{fmtDate(tx.date)}</p>
                               </div>
                            </div>
                            <p className="font-headline font-black text-white text-sm">
                               {tx.type === 'credit' ? '+' : '-'}{fmt(tx.amount)}
                            </p>
                         </div>
                       ))}
                    </div>
                 </motion.div>

              </div>
            </div>

            {/* Governance Badge */}
            <motion.div variants={stagger.item} className="flex items-center gap-6 p-8 rounded-[2rem] glass border border-white/5">
               <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center">
                  <span className="material-icons text-secondary text-3xl">policy</span>
               </div>
               <div>
                  <h4 className="font-headline font-black text-white text-xl uppercase tracking-tighter">Security & Governance Protocol</h4>
                  <p className="text-on-surface-variant text-sm font-medium leading-relaxed max-w-2xl mt-2">
                    This vault is protected by multi-signature authorization and quantum-resistant encryption. 
                    Your assets are insured up to $10,000 against protocol failures by the University Treasury.
                  </p>
               </div>
            </motion.div>

          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Wallet;

