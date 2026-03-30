import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Settings = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', department: '', phone: '' });
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleProfile = async e => {
    e.preventDefault(); setSaving(true); setMsg('');
    try {
      await api.patch('/auth/me', form);
      setMsg('Profile updated successfully');
    } catch (err) { setMsg(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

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
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-3">Identity Management</p>
              <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Terminal <span className="text-glow">Config</span></h1>
              <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                Calibrate your neural profile and security protocols for institutional network access.
              </p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
             
             {/* Left Column: Avatar & Quick Info */}
             <motion.div variants={stagger.item} className="space-y-8">
                <div className="card p-10 glass border border-white/10 text-center space-y-6">
                   <div className="w-24 h-24 rounded-3xl bg-primary-gradient mx-auto flex items-center justify-center border-2 border-white/10 shadow-neon-primary-sm">
                      <span className="text-white font-black font-headline text-4xl">{user?.name?.charAt(0)}</span>
                   </div>
                   <div>
                      <h3 className="font-headline font-black text-white text-2xl tracking-tight">{user?.name}</h3>
                      <p className="text-primary font-black text-[10px] uppercase tracking-widest mt-1 italic">{user?.campusId}</p>
                   </div>
                   <div className="pt-6 border-t border-white/5">
                      <span className="px-4 py-1 rounded-full bg-tertiary/10 text-tertiary border border-tertiary/20 text-[9px] font-black uppercase tracking-widest inline-block">
                         Auth Level: {user?.role}
                      </span>
                   </div>
                </div>

                <div className="card p-8 bg-secondary/[0.03] border border-secondary/20 space-y-4">
                   <div className="flex items-center gap-4 text-secondary">
                      <span className="material-icons">security</span>
                      <h4 className="font-headline font-black text-xs uppercase tracking-widest">Network Protocol</h4>
                   </div>
                   <p className="text-[10px] font-bold text-white/40 leading-relaxed uppercase tracking-widest">
                      Encryption active: SHA-384<br/>
                      Hardware key: BOUND<br/>
                      IP: 192.168.1.XX
                   </p>
                </div>
             </motion.div>

             {/* Right Column: Forms */}
             <div className="lg:col-span-2 space-y-12">
                
                {/* Profile Form */}
                <motion.div variants={stagger.item} className="card p-10 glass border border-white/10 space-y-10">
                   <h3 className="font-headline font-black text-white text-xl uppercase tracking-tight">Sync Identity Modules</h3>
                   <form onSubmit={handleProfile} className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Universal Tag (Name)</label>
                            <input className="input-field h-14 bg-black/40" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Institutional Sector</label>
                            <input className="input-field h-14 bg-black/40" placeholder="e.g. Bio-Engineering" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} />
                         </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-2 text-white/20">
                            <label className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Neural ID (Email)</label>
                            <input className="input-field h-14 bg-black/20" value={user?.email || ''} readOnly />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-primary/60 uppercase tracking-widest ml-1">Comm Link (Phone)</label>
                            <input className="input-field h-14 bg-black/40" placeholder="+1 (555) 000-0000" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                         </div>
                      </div>
                      {msg && <p className={`text-xs font-black uppercase tracking-widest ${msg.includes('success') ? 'text-tertiary' : 'text-error'}`}>{msg}</p>}
                      <div className="pt-4 flex justify-end">
                         <button type="submit" disabled={saving} className="btn-primary h-16 px-12 text-xs font-black uppercase tracking-widest">
                            {saving ? 'Syncing...' : 'Update Module'}
                         </button>
                      </div>
                   </form>
                </motion.div>

                {/* Security Section */}
                <motion.div variants={stagger.item} className="card p-10 glass border border-white/10 space-y-10">
                   <h3 className="font-headline font-black text-white text-xl uppercase tracking-tight">Authorization Overrides</h3>
                   <div className="space-y-8 opacity-60">
                      <div className="space-y-4">
                         <div className="flex justify-between items-center p-6 rounded-2xl bg-white/[0.02] border border-white/5">
                            <div>
                               <p className="font-headline font-black text-white text-sm uppercase tracking-tight">Two-Factor Auth</p>
                               <p className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em] mt-1">Biometric bypass disabled</p>
                            </div>
                            <span className="material-icons text-tertiary">toggle_on</span>
                         </div>
                         <div className="flex justify-between items-center p-6 rounded-2xl bg-white/[0.02] border border-white/5">
                            <div>
                               <p className="font-headline font-black text-white text-sm uppercase tracking-tight">Login Alerts</p>
                               <p className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em] mt-1">Global intercept notification</p>
                            </div>
                            <span className="material-icons text-white/20">toggle_off</span>
                         </div>
                      </div>
                      <button className="h-14 px-8 rounded-xl border border-white/10 text-[10px] font-black text-white/40 uppercase tracking-widest hover:border-primary/40 hover:text-primary transition-all">
                         Regenerate master keys
                      </button>
                   </div>
                </motion.div>

             </div>
          </div>

        </motion.div>
      </main>
    </div>
  );
};

export default Settings;
