import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

const FREQ_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

const Recurring = () => {
  const [recurring, setRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ receiverEmail: '', amount: '', frequency: 'weekly', label: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/recurring').then(({ data }) => setRecurring(data.recurring)).finally(() => setLoading(false));
  }, []);

  const handleCreate = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const { data } = await api.post('/recurring', { ...form, amount: Number(form.amount) });
      if (data.success) { setRecurring(r => [data.recurring, ...r]); setShowForm(false); setForm({ receiverEmail: '', amount: '', frequency: 'weekly', label: '' }); }
    } catch (err) { setError(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const toggle = async (id) => {
    // For mock:
    setRecurring(prev => prev.map(r => r._id === id ? { ...r, isActive: !r.isActive } : r));
  };

  const remove = async (id) => {
    setRecurring(prev => prev.filter(r => r._id !== id));
  };

  const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);

  const stagger = {
    container: { animate: { transition: { staggerChildren: 0.1 } } },
    item: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }
  };

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        <motion.div variants={stagger.container} initial="initial" animate="animate" className="max-w-5xl mx-auto space-y-16">
          
          {/* Header */}
          <motion.div variants={stagger.item} className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-3">Temporal Asset Flow</p>
              <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Automated <span className="text-glow">Transfers</span></h1>
              <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                Configure smart-contract based recurring asset movements for systematic resource management.
              </p>
            </div>
            <button 
               onClick={() => setShowForm(!showForm)} 
               className={`h-16 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-3 ${showForm ? 'bg-white/5 text-white/40' : 'btn-primary'}`}
            >
               <span className="material-icons">{showForm ? 'close' : 'add'}</span>
               {showForm ? 'Abort Operation' : 'New Schedule'}
            </button>
          </motion.div>

          <AnimatePresence>
            {showForm && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="card p-12 glass border border-primary/20 bg-primary/5 space-y-10">
                  <h3 className="font-headline font-black text-white text-2xl uppercase tracking-tight">Initialize Smart Schedule</h3>
                  <form onSubmit={handleCreate} className="space-y-8">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Destination Identity</label>
                           <input className="input-field h-14 bg-black/40" placeholder="Terminal / Email" value={form.receiverEmail} onChange={e => setForm(f => ({ ...f, receiverEmail: e.target.value }))} required />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Protocol Identifier (Label)</label>
                           <input className="input-field h-14 bg-black/40" placeholder="e.g. Monthly Housing" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
                        </div>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Asset Volume (USD)</label>
                           <input type="number" className="input-field h-14 bg-black/40" placeholder="0.00" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} min="0.01" step="0.01" required />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Temporal Frequency</label>
                           <select className="input-field h-14 bg-black/40 text-xs font-bold uppercase tracking-widest" value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))}>
                             <option value="daily">Daily Pulse</option>
                             <option value="weekly">Weekly Cycle</option>
                             <option value="monthly">Monthly Epoch</option>
                           </select>
                        </div>
                     </div>
                     {error && <p className="text-error text-xs font-bold uppercase tracking-widest animate-pulse">{error}</p>}
                     <div className="pt-4">
                        <button type="submit" disabled={submitting} className="btn-primary w-full h-18 text-xs font-black uppercase tracking-[0.2em]">
                           {submitting ? <span className="material-icons animate-spin">sync</span> : 'Authorize Smart Schedule'}
                        </button>
                     </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div className="space-y-6 animate-pulse">
               {[1,2,3].map(i => <div key={i} className="h-24 bg-white/5 rounded-3xl" />)}
            </div>
          ) : recurring.length === 0 ? (
            <motion.div variants={stagger.item} className="card p-24 text-center glass border border-white/5 opacity-40">
              <span className="material-icons text-6xl mb-6">dynamic_feed</span>
              <p className="font-headline font-black text-white text-xl uppercase tracking-widest italic">Zero active automated flows found.</p>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {recurring.map((r, i) => (
                <motion.div key={r._id} variants={stagger.item}
                  className="card p-8 flex items-center gap-10 border border-white/5 hover:border-white/20 transition-all hover:bg-white/[0.01] group"
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all ${r.isActive ? 'bg-primary/10 border-primary/20 shadow-neon-primary-sm' : 'bg-white/5 border-white/10 opacity-30 animate-pulse'}`}>
                    <span className={`material-icons text-3xl ${r.isActive ? 'text-primary' : 'text-white/40'}`}>autorenew</span>
                  </div>
                  
                  <div className="flex-1">
                     <div className="flex items-center gap-4 mb-2">
                        <h4 className="font-headline font-black text-white text-xl uppercase tracking-tight">{r.label || 'Unnamed Protocol'}</h4>
                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.2em] ${r.isActive ? 'bg-tertiary/10 text-tertiary border border-tertiary/20' : 'bg-white/5 text-white/30 border border-white/10'}`}>
                           {r.isActive ? 'Active Node' : 'Suspended'}
                        </span>
                     </div>
                     <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">
                        {r.merchant || 'Dest. Terminal'} • <span className="text-primary/60">{FREQ_LABELS[r.frequency]} CYCLE</span> • NEXT: {new Date(r.nextDate || Date.now()).toLocaleDateString()}
                     </p>
                  </div>

                  <div className="text-right">
                     <p className={`font-headline font-black text-3xl tracking-tighter ${r.isActive ? 'text-white' : 'text-white/20'} text-glow mb-1`}>{fmt(r.amount)}</p>
                     <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">Magnitude</p>
                  </div>

                  <div className="flex gap-3 pl-8 border-l border-white/5">
                    <button onClick={() => toggle(r._id)} className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${r.isActive ? 'bg-secondary/10 text-secondary border border-secondary/20 hover:bg-secondary/20' : 'bg-tertiary/10 text-tertiary border border-tertiary/20 hover:bg-tertiary/20'}`}>
                      <span className="material-icons">{r.isActive ? 'pause' : 'play_arrow'}</span>
                    </button>
                    <button onClick={() => remove(r._id)} className="w-12 h-12 rounded-xl flex items-center justify-center bg-error/10 text-error border border-error/20 hover:bg-error/20 transition-all">
                      <span className="material-icons">delete_forever</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Temporal Integrity Footer */}
          <motion.div variants={stagger.item} className="p-8 rounded-[2rem] glass border border-white/5 flex items-center gap-6 opacity-60">
             <span className="material-icons text-primary/40">update</span>
             <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                Temporal transfers are executed by autonomous network agents and verified at block height ±0. 
                Ensure sufficient vault liquidity prior to the scheduled epoch to avoid transaction rejection.
             </p>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
};

export default Recurring;
