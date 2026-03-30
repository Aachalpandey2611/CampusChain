import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#00f0ff', '#ff0055', '#00ff66', '#facc15'];
const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [txs, setTxs] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/users'), api.get('/admin/transactions?limit=8')])
      .then(([s, u, t]) => { 
        setStats(s.data.stats); 
        setUsers(u.data.users); 
        setTxs(t.data.transactions); 
      })
      .finally(() => setLoading(false));
  }, []);

  const searchUsers = async () => {
    // Mock search logic since we're in mock mode
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const filtered = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
    setUsers(filtered);
    setLoading(false);
  };

  const updateRole = async (id, role) => {
    setUsers(u => u.map(usr => usr._id === id ? { ...usr, role } : usr));
  };

  const toggleStatus = async (id, currentStatus) => {
    setUsers(u => u.map(usr => usr._id === id ? { ...usr, isActive: !currentStatus } : usr));
  };

  const monthlyData = (stats?.monthlyData || []).map(d => ({
    month: MONTHS[d._id.month - 1], volume: d.volume, count: d.count
  }));

  const volumeByType = (stats?.volumeByType || []).map(v => ({ name: v._id, value: v.total }));

  const stagger = {
    container: { animate: { transition: { staggerChildren: 0.05 } } },
    item: { initial: { opacity: 0, y: 15 }, animate: { opacity: 1, y: 0 } }
  };

  return (
    <div className="page-wrapper bg-transparent overflow-x-hidden">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        {loading ? (
          <div className="max-w-7xl mx-auto pt-20 text-center animate-pulse">
             <span className="material-icons text-6xl text-primary/20 animate-spin">hub</span>
          </div>
        ) : (
          <motion.div variants={stagger.container} initial="initial" animate="animate" className="max-w-7xl mx-auto space-y-16">
            
            {/* Header */}
            <motion.div variants={stagger.item} className="flex justify-between items-end">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60 mb-3">Institutional Governance</p>
                <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Network <span className="text-glow">Control</span></h1>
                <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                  Real-time monitoring of CampusChain integrity, user permissions, and economic flow.
                </p>
              </div>
              <div className="flex gap-4">
                 <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-6 py-3">
                    <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse shadow-neon-tertiary" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none">Mainnet Online</span>
                 </div>
              </div>
            </motion.div>

            {/* Quick Stats Grid */}
            <motion.div variants={stagger.item} className="grid grid-cols-1 md:grid-cols-4 gap-8">
               {[
                 { label: 'Network Uptime', value: '99.98%', icon: 'bolt', color: 'text-primary' },
                 { label: 'Validated Tx', value: stats?.totalTransactions || '12.4K', icon: 'verified', color: 'text-tertiary' },
                 { label: 'Total Accounts', value: stats?.totalUsers || '2.8K', icon: 'group', color: 'text-white' },
                 { label: 'Security Score', value: '94/100', icon: 'security', color: 'text-secondary' },
               ].map(s => (
                 <div key={s.label} className="card p-8 border border-white/5 bg-white/[0.02]">
                    <span className={`material-icons ${s.color} text-xl mb-4`}>{s.icon}</span>
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">{s.label}</p>
                    <p className="font-headline font-black text-2xl text-white">{s.value}</p>
                 </div>
               ))}
            </motion.div>

            {/* Main Visuals: Chart & Health */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
               
               {/* Activity Chart */}
               <motion.div variants={stagger.item} className="lg:col-span-2 card p-10 border border-white/5 glass">
                  <div className="flex justify-between items-center mb-10">
                     <h3 className="font-headline font-black text-xl text-white uppercase tracking-tight">Economic Velocity</h3>
                     <div className="flex gap-2">
                        <button className="text-[10px] font-black text-primary uppercase tracking-widest px-4 py-2 bg-primary/10 rounded-lg">Volume</button>
                        <button className="text-[10px] font-black text-white/30 uppercase tracking-widest px-4 py-2 hover:text-white transition-colors">Yield</button>
                     </div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={monthlyData}>
                      <defs>
                        <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#666', fontWeight: 900 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#666', fontWeight: 900 }} tickFormatter={v => `$${v/1000}k`} />
                      <Tooltip 
                        contentStyle={{ borderRadius: 20, background: '#0a0a0a', border: '1px solid #ffffff10', boxShadow: '0 10px 40px -10px rgba(0,240,255,0.2)' }}
                        itemStyle={{ color: '#00f0ff', fontWeight: 900, textTransform: 'uppercase', fontSize: 12 }}
                      />
                      <Area type="monotone" dataKey="volume" stroke="#00f0ff" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
                    </AreaChart>
                  </ResponsiveContainer>
               </motion.div>

               {/* System Vital Sensors */}
               <motion.div variants={stagger.item} className="card p-10 border border-white/5 bg-white/[0.01]">
                  <h3 className="font-headline font-black text-xl text-white uppercase tracking-tight mb-8">Validator Vitality</h3>
                  <div className="space-y-8">
                     {[
                       { name: 'Node #091 (Genesis)', status: 'Syncing', health: 98 },
                       { name: 'Node #112 (Admin)', status: 'Master', health: 100 },
                       { name: 'Node #441 (Vendor)', status: 'Proxy', health: 92 },
                       { name: 'Node #882 (Auditor)', status: 'Audit', health: 99 },
                     ].map(n => (
                       <div key={n.name} className="space-y-3">
                          <div className="flex justify-between items-end">
                             <div>
                                <p className="font-headline font-black text-white text-sm uppercase tracking-tight">{n.name}</p>
                                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{n.status}</p>
                             </div>
                             <p className="text-[10px] font-black text-primary">{n.health}%</p>
                          </div>
                          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                             <motion.div initial={{ width: 0 }} animate={{ width: `${n.health}%` }} className="h-full bg-primary shadow-neon-primary" />
                          </div>
                       </div>
                     ))}
                  </div>
               </motion.div>
            </div>

            {/* User Governance Table */}
            <motion.div variants={stagger.item} className="card border border-white/5 glass overflow-hidden">
               <div className="p-10 flex justify-between items-center border-b border-white/5">
                  <h3 className="font-headline font-black text-xl text-white uppercase tracking-tight">Access Registry</h3>
                  <div className="flex gap-4">
                     <div className="relative group">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-icons text-white/20 group-focus-within:text-primary transition-colors text-sm">search</span>
                        <input 
                          className="h-12 w-64 bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 text-xs font-bold text-white outline-none focus:border-primary/50 transition-all placeholder-white/20" 
                          placeholder="Audit UID..." 
                          value={search} 
                          onChange={e => setSearch(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && searchUsers()}
                        />
                     </div>
                  </div>
               </div>
               
               <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                   <thead>
                     <tr className="bg-white/[0.02]">
                       <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Entity (Account)</th>
                       <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Auth Level</th>
                       <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Vault Status</th>
                       <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-white/[0.03]">
                     {users.map((u, i) => (
                       <tr key={u._id} className="hover:bg-white/[0.03] transition-all group">
                         <td className="px-10 py-6">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-white group-hover:text-primary group-hover:border-primary/50 transition-all">
                                  {u.name.charAt(0)}
                               </div>
                               <div>
                                  <p className="font-headline font-black text-white text-base tracking-tight">{u.name}</p>
                                  <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest italic">{u.campusId}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-10 py-6">
                            <select 
                              value={u.role} 
                              onChange={e => updateRole(u._id, e.target.value)}
                              className="bg-transparent text-[10px] font-black text-primary uppercase tracking-[0.2em] outline-none border-none cursor-pointer"
                            >
                               <option className="bg-[#0a0a0a]" value="student">STUDENT</option>
                               <option className="bg-[#0a0a0a]" value="vendor">VENDOR</option>
                               <option className="bg-[#0a0a0a]" value="admin">ADMIN</option>
                            </select>
                         </td>
                         <td className="px-10 py-6">
                            <div className="flex items-center gap-2">
                               <span className={`w-1.5 h-1.5 rounded-full ${u.isActive !== false ? 'bg-tertiary shadow-neon-tertiary' : 'bg-secondary shadow-neon-secondary'}`} />
                               <span className={`text-[10px] font-black uppercase tracking-widest ${u.isActive !== false ? 'text-tertiary' : 'text-secondary'}`}>
                                  {u.isActive !== false ? 'Online' : 'Restricted'}
                               </span>
                            </div>
                         </td>
                         <td className="px-10 py-6 text-right">
                            <button 
                              onClick={() => toggleStatus(u._id, u.isActive !== false)}
                              className={`text-[9px] font-black uppercase tracking-[0.3em] px-4 py-2 border rounded-lg transition-all ${u.isActive !== false ? 'border-secondary/20 text-secondary hover:bg-secondary hover:text-black' : 'border-tertiary/20 text-tertiary hover:bg-tertiary hover:text-black'}`}
                            >
                               {u.isActive !== false ? 'Revoke Access' : 'Restore Asset Flow'}
                            </button>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </motion.div>

            {/* Footer Policy Note */}
            <motion.div variants={stagger.item} className="text-center opacity-40">
               <p className="text-[9px] font-black text-white uppercase tracking-[0.6em]">Signed Governance protocol v1.0.9 · Last Audit 2026.03.31</p>
            </motion.div>

          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Admin;

