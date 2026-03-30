import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const COLORS = ['#00f0ff', '#ff0055', '#00ff66', '#a5b4fc', '#f472b6'];

const Insights = () => {
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/insights/weekly'), api.get('/insights/monthly')])
      .then(([w, m]) => {
        const weekData = Array(7).fill(0).map((_, i) => ({ day: DAYS[i], spent: 0 }));
        w.data.weekly.forEach(d => { const idx = (d._id.day - 1) % 7; weekData[idx].spent = d.total; });
        setWeekly(weekData);
        setByCategory((w.data.byCategory || []).map(c => ({ name: c._id, value: c.total })));
        
        const sentMap = {};
        const recvMap = {};
        (m.data.monthly.sent || []).forEach(d => { sentMap[`${d._id.year}-${d._id.month}`] = d.spent; });
        (m.data.monthly.received || []).forEach(d => { recvMap[`${d._id.year}-${d._id.month}`] = d.received; });
        
        const keys = [...new Set([...Object.keys(sentMap), ...Object.keys(recvMap)])].sort();
        setMonthly(keys.map(k => {
          const [y, mo] = k.split('-');
          return { month: MONTHS[parseInt(mo) - 1], spent: sentMap[k] || 0, received: recvMap[k] || 0 };
        }));
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const fmt = n => `$${(n || 0).toLocaleString()}`;
  
  const stagger = {
    container: { animate: { transition: { staggerChildren: 0.1 } } },
    item: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }
  };

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        <motion.div variants={stagger.container} initial="initial" animate="animate" className="max-w-7xl mx-auto space-y-16">
          
          {/* Header */}
          <motion.div variants={stagger.item} className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-3">Cognitive Analytics v2.0</p>
              <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Financial <span className="text-glow">Insights</span></h1>
              <p className="text-on-surface-variant font-medium mt-4 max-w-lg leading-relaxed">
                Deep neural analysis of your asset velocity and resource allocation across the institutional ledger.
              </p>
            </div>
            <div className="flex gap-4">
               <div className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                  <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">Audit Score</p>
                  <p className="font-headline font-black text-2xl text-tertiary">98.4</p>
               </div>
            </div>
          </motion.div>

          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse pt-20">
                <div className="h-96 bg-white/5 rounded-[2.5rem]" />
                <div className="h-96 bg-white/5 rounded-[2.5rem]" />
             </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              
              {/* Weekly Velocity Bar Chart */}
              <motion.div variants={stagger.item} className="card p-10 glass border border-white/10">
                <div className="flex justify-between items-center mb-10">
                   <div>
                      <h3 className="font-headline font-black text-white text-xl uppercase tracking-tight">Weekly Velocity</h3>
                      <p className="text-white/30 text-[10px] font-black uppercase tracking-widest mt-1">Institutional Expenditure</p>
                   </div>
                   <span className="material-icons text-primary/40">bar_chart</span>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weekly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} opacity={0.1} />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)', fontWeight: 800 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={fmt} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)', fontWeight: 800 }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
                      contentStyle={{ borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(10px)', boxShadow: '0 0 30px rgba(0,240,255,0.1)', fontFamily: 'Inter' }} 
                    />
                    <Bar dataKey="spent" fill="#00f0ff" radius={[10, 10, 0, 0]} name="Volume" />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Monthly Flow Area Chart */}
              <motion.div variants={stagger.item} className="card p-10 glass border border-white/10">
                <div className="flex justify-between items-center mb-10">
                   <div>
                      <h3 className="font-headline font-black text-white text-xl uppercase tracking-tight">Resource Flow</h3>
                      <p className="text-white/30 text-[10px] font-black uppercase tracking-widest mt-1">Inflow vs Outflow analysis</p>
                   </div>
                   <span className="material-icons text-secondary/40">swap_vert</span>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthly}>
                    <defs>
                      <linearGradient id="gradSpent" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff0055" stopOpacity={0.3} /><stop offset="100%" stopColor="#ff0055" stopOpacity={0} /></linearGradient>
                      <linearGradient id="gradReceived" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00ff66" stopOpacity={0.3} /><stop offset="100%" stopColor="#00ff66" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} opacity={0.1} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)', fontWeight: 800 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={fmt} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)', fontWeight: 800 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(10px)', fontFamily: 'Inter' }} />
                    <Area type="monotone" dataKey="spent" name="Outflow" stroke="#ff0055" fill="url(#gradSpent)" strokeWidth={3} dot={{ r: 4, fill: '#ff0055', strokeWidth: 2, stroke: '#121212' }} />
                    <Area type="monotone" dataKey="received" name="Inflow" stroke="#00ff66" fill="url(#gradReceived)" strokeWidth={3} dot={{ r: 4, fill: '#00ff66', strokeWidth: 2, stroke: '#121212' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Allocation Pie Chart */}
              <motion.div variants={stagger.item} className="card p-12 glass border border-white/10 lg:col-span-2">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                       <h3 className="font-headline font-black text-white text-3xl uppercase tracking-tight mb-4">Neural Allocation</h3>
                       <p className="text-on-surface-variant text-sm font-medium leading-relaxed mb-8">
                          Automated classification of your asset distribution across key campus sectors.
                       </p>
                       <div className="space-y-4">
                          {byCategory.map((c, i) => (
                             <div key={c.name} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all">
                                <div className="flex items-center gap-4">
                                   <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length], boxShadow: `0 0 10px ${COLORS[i % COLORS.length]}` }} />
                                   <span className="text-xs font-black uppercase tracking-widest text-white/60">{c.name}</span>
                                </div>
                                <span className="font-headline font-black text-white">{fmt(c.value)}</span>
                             </div>
                          ))}
                       </div>
                    </div>
                    <div className="h-[340px] flex items-center justify-center relative">
                       <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                           <Pie data={byCategory} cx="50%" cy="50%" innerRadius={80} outerRadius={120} dataKey="value" paddingAngle={8} stroke="none">
                             {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                           </Pie>
                           <Tooltip contentStyle={{ borderRadius: 20, border: 'none', background: 'rgba(10,10,10,0.9)', color: '#fff' }} />
                         </PieChart>
                       </ResponsiveContainer>
                       <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <p className="text-white/20 text-[9px] font-black uppercase tracking-[0.3em]">Total Volume</p>
                          <p className="font-headline font-black text-3xl text-white">$5,690</p>
                       </div>
                    </div>
                 </div>
              </motion.div>

            </div>
          )}

          {/* Efficiency Metric */}
          <motion.div variants={stagger.item} className="p-12 rounded-[2.5rem] bg-tertiary/[0.03] border border-tertiary/20 flex flex-col md:flex-row gap-12 items-center justify-between">
             <div className="flex gap-8 items-center">
                <div className="w-20 h-20 rounded-3xl bg-tertiary/10 flex items-center justify-center shadow-neon-tertiary">
                   <span className="material-icons text-tertiary text-4xl">verified_user</span>
                </div>
                <div>
                   <h4 className="font-headline font-black text-white text-2xl uppercase tracking-tight">Institutional Compliance</h4>
                   <p className="text-on-surface-variant text-sm font-medium mt-2 max-w-xl leading-relaxed">
                      Your financial signature indicates high protocol compliance. You have qualified for a 0.5% gas rebate on all institutional p2p transfers.
                   </p>
                </div>
             </div>
             <button className="h-16 px-10 rounded-2xl bg-tertiary text-black font-black uppercase tracking-widest text-xs hover:scale-105 transition-all">Claim Rebate</button>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
};

export default Insights;
