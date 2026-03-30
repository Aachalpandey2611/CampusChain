import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Transactions = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [txs, setTxs] = useState([]);
  const [stats, setStats] = useState({ total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ type: '', status: '' });

  const fetchTxs = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/transactions');
      // For mock purposes, we're using the same mock endpoint but we'll simulate sorting/filtering
      let filtered = data.transactions;
      if (filter.type) filtered = filtered.filter(t => t.type === filter.type);
      if (filter.status) filtered = filtered.filter(t => t.status === filter.status);
      
      setTxs(filtered);
      setStats({ total: filtered.length, pages: 1 });
      setPage(p);
    } catch (err) {
      console.error("Fetch failed", err);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchTxs(1); }, [filter]);

  const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
  const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const totalVolume = txs.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto space-y-12">
          
          {/* Header */}
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-3">Network Integrity</p>
              <h1 className="font-headline font-black text-5xl text-white tracking-tighter">
                Ledger <span className="text-glow">Explorer</span>
              </h1>
              <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                Real-time cryptographic audit trail of all asset movements within the CampusChain environment.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Total Verified Blocks</p>
              <p className="font-headline font-black text-3xl text-white">492,012</p>
            </div>
          </div>

          {/* Top-level Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { label: 'Network Volume (24h)', value: fmt(totalVolume * 1.5), icon: 'bolt', color: 'text-primary' },
              { label: 'Settlement Speed', value: '0.4s', icon: 'speed', color: 'text-secondary' },
              { label: 'Active Validators', value: '12', icon: 'shield', color: 'text-tertiary' },
            ].map(s => (
              <div key={s.label} className="card p-8 border border-white/5 group hover:border-primary/20 transition-all">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform">
                    <span className={`material-icons text-3xl ${s.color}`}>{s.icon}</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-1">{s.label}</p>
                    <p className="font-headline font-black text-2xl text-white">{s.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Controls & Ledger */}
          <div className="space-y-8">
            <div className="flex flex-wrap gap-4 items-center justify-between border-b border-white/5 pb-8">
              <div className="flex gap-4">
                <select 
                  className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-xs font-bold text-white outline-none focus:border-primary/50 transition-all uppercase tracking-widest"
                  value={filter.type} 
                  onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}
                >
                  <option value="">All Categories</option>
                  <option value="p2p">Peer Transfer</option>
                  <option value="receive">Incoming</option>
                  <option value="debit">Purchase</option>
                  <option value="credit">Deposit</option>
                </select>
                <select 
                  className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-xs font-bold text-white outline-none focus:border-primary/50 transition-all uppercase tracking-widest"
                  value={filter.status} 
                  onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}
                >
                  <option value="">All Status</option>
                  <option value="completed">Confirmed</option>
                  <option value="pending">Validating</option>
                  <option value="failed">Rejected</option>
                </select>
              </div>
              <button onClick={() => setFilter({ type: '', status: '' })} className="text-[10px] font-black uppercase tracking-widest text-primary/60 hover:text-white transition-colors">Reset Filters</button>
            </div>

            <div className="card border border-white/5 overflow-hidden glass">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/[0.02] border-b border-white/5">
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Transaction / Date</th>
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Hash / Identifier</th>
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Status</th>
                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {loading ? (
                    Array(8).fill(0).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan="4" className="px-8 py-8 h-20">
                          <div className="h-4 bg-white/5 rounded-full w-full" />
                        </td>
                      </tr>
                    ))
                  ) : txs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-8 py-20 text-center">
                        <span className="material-icons text-white/10 text-6xl mb-4">search_off</span>
                        <p className="text-on-surface-variant font-medium text-lg italic uppercase tracking-widest opacity-40">No entries matched your criteria</p>
                      </td>
                    </tr>
                  ) : txs.map((tx, i) => {
                    const isIncoming = tx.type === 'credit' || tx.type === 'receive';
                    const mockHash = '0x' + Math.random().toString(16).slice(2, 10).toUpperCase() + '...' + Math.random().toString(16).slice(2, 6).toUpperCase();
                    
                    return (
                      <motion.tr 
                        key={tx.id || i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => navigate(`/transactions/${tx.id}`)}
                        className="hover:bg-white/[0.04] transition-all cursor-pointer group"
                      >
                        <td className="px-8 py-7">
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isIncoming ? 'bg-tertiary/10 border-tertiary/20' : 'bg-primary/5 border-white/10'} border`}>
                              <span className={`material-icons text-xl ${isIncoming ? 'text-tertiary' : 'text-primary'}`}>
                                {isIncoming ? 'south_west' : 'north_east'}
                              </span>
                            </div>
                            <div>
                               <p className="font-headline font-black text-white text-base group-hover:text-primary transition-colors">{tx.merchant || 'Institutional Hub'}</p>
                               <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">{fmtDate(tx.date)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-7">
                           <div className="flex items-center gap-2">
                              <span className="material-icons text-white/20 text-sm">enhanced_encryption</span>
                              <code className="text-primary/60 font-mono text-xs font-black tracking-tighter uppercase">{mockHash}</code>
                           </div>
                        </td>
                        <td className="px-8 py-7">
                           <div className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${tx.status === 'completed' ? 'bg-tertiary shadow-[0_0_8px_rgba(0,255,160,0.8)]' : 'bg-secondary animate-pulse shadow-[0_0_8px_rgba(255,0,80,0.5)]'}`} />
                              <span className={`text-[10px] font-black uppercase tracking-widest ${tx.status === 'completed' ? 'text-tertiary' : 'text-secondary'}`}>
                                {tx.status === 'completed' ? 'Verified' : 'Validation'}
                              </span>
                           </div>
                        </td>
                        <td className="px-8 py-7 text-right">
                           <p className={`font-headline font-black text-xl tracking-tight ${isIncoming ? 'text-tertiary text-glow' : 'text-white'}`}>
                             {isIncoming ? '+' : '-'}{fmt(tx.amount)}
                           </p>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Verification Footer */}
            <div className="flex items-center gap-4 px-4 py-6 rounded-3xl bg-white/[0.02] border border-white/5 opacity-60">
              <span className="material-icons text-tertiary text-xl">verified_user</span>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex-1">
                All records shown above are anchored to the CampusChain Mainnet (Chain ID: 492) and are legally binding under university protocol.
              </p>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[9px] font-black text-white/40 uppercase mb-1">Synched At</p>
                  <p className="text-[10px] font-black text-white uppercase">{new Date().toLocaleTimeString()}</p>
                </div>
                <div className="h-8 w-[1px] bg-white/10" />
                <div className="flex -space-x-2">
                   {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full bg-white/10 border border-white/20" />)}
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Transactions;

