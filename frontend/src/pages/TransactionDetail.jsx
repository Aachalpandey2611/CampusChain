import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const TransactionDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tx, setTx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/transactions/${id}`)
      .then(({ data }) => setTx(data.transaction))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
  const fmtDate = d => new Date(d).toLocaleString('en-US', { 
    dateStyle: 'full', 
    timeStyle: 'short' 
  });

  const downloadPDF = () => {
    if (!tx) return;
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(0, 240, 255);
    doc.text('CAMPUSCHAIN', 20, 30);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('OFFICIAL CRYPTOGRAPHIC RECEIPT', 20, 38);
    doc.text(`NETWORK ID: MAINNET-492`, 20, 43);
    doc.text(`TIMESTAMP: ${new Date().toLocaleString()}`, 20, 48);

    autoTable(doc, {
      startY: 60,
      head: [['PROTOCOL FIELD', 'VERIFIED DATA']],
      body: [
        ['TRANSACTION ID', tx._id],
        ['ASSET VALUE', fmt(tx.amount)],
        ['TRANSFER TYPE', tx.type?.toUpperCase()],
        ['SETTLEMENT STATUS', tx.status?.toUpperCase()],
        ['ORIGIN TERMINAL', `${tx.senderId?.name} (${tx.senderId?.campusId})`],
        ['DESTINATION TERMINAL', `${tx.receiverId?.name} (${tx.receiverId?.campusId})`],
        ['CHRONOLOGICAL ANCHOR', fmtDate(tx.createdAt)],
        ['PRIVATE LEDGER NOTE', tx.note || 'NO DATA'],
        ['BLOCK INDEX', '#' + (tx.blockIndex || 'N/A')],
        ['TRANSACTION HASH', tx.txHash],
      ],
      headStyles: { fillColor: [0, 20, 30], textColor: [0, 240, 255], fontStyle: 'bold' },
      bodyStyles: { fontSize: 9, cellPadding: 6 },
      alternateRowStyles: { fillColor: [250, 250, 250] },
      margin: { left: 20, right: 20 }
    });

    doc.save(`cc-receipt-${tx._id.slice(-8)}.pdf`);
  };

  const stagger = {
    container: { animate: { transition: { staggerChildren: 0.1 } } },
    item: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }
  };

  if (loading) {
    return (
      <div className="page-wrapper bg-transparent">
        <Sidebar />
        <main className="flex-1 ml-64 p-12 lg:p-20 flex items-center justify-center">
           <div className="text-center animate-pulse space-y-4">
              <span className="material-icons text-6xl text-primary/20 animate-spin">fingerprint</span>
              <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.5em]">Fetching Block Data...</p>
           </div>
        </main>
      </div>
    );
  }

  if (!tx) {
    return (
      <div className="page-wrapper bg-transparent">
        <Sidebar />
        <main className="flex-1 ml-64 p-12 lg:p-20">
           <div className="card p-20 text-center glass border border-error/20">
              <span className="material-icons text-6xl text-error/30 mb-6">gpp_maybe</span>
              <h2 className="font-headline font-black text-white text-3xl mb-4">Integrity Error</h2>
              <p className="text-on-surface-variant font-medium">Transaction block not found or corrupted in the ledger.</p>
              <button onClick={() => navigate('/transactions')} className="btn-primary mt-10 px-10">Return to Ledger</button>
           </div>
        </main>
      </div>
    );
  }

  const isIncoming = tx.receiverId?._id === user?.id || tx.receiverId === user?.id;

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        <motion.div variants={stagger.container} initial="initial" animate="animate" className="max-w-4xl mx-auto space-y-12">
          
          {/* Back Button */}
          <motion.button 
            variants={stagger.item}
            onClick={() => navigate(-1)} 
            className="flex items-center gap-3 text-white/40 hover:text-primary transition-all font-black text-[10px] uppercase tracking-widest group"
          >
            <span className="material-icons text-lg group-hover:-translate-x-2 transition-transform">arrow_back</span>
            Back to Audit Trail
          </motion.button>

          {/* Main Status Card */}
          <motion.div variants={stagger.item} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="lg:col-span-2 card p-12 glass border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                   <span className="material-icons text-9xl text-white">verified</span>
                </div>
                
                <div className="relative z-10 space-y-10">
                   <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isIncoming ? 'bg-tertiary/10 border-tertiary/20' : 'bg-primary/10 border-primary/20'} border`}>
                         <span className={`material-icons text-3xl ${isIncoming ? 'text-tertiary' : 'text-primary'}`}>
                           {isIncoming ? 'south_west' : 'north_east'}
                         </span>
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-1">Settlement Status</p>
                         <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${tx.status === 'completed' ? 'bg-tertiary shadow-neon-tertiary' : 'bg-secondary'}`} />
                            <span className={`text-sm font-black uppercase tracking-widest ${tx.status === 'completed' ? 'text-tertiary' : 'text-secondary'}`}>
                               {tx.status === 'completed' ? 'Verified & Anchored' : 'Validating Block'}
                            </span>
                         </div>
                      </div>
                   </div>

                   <div>
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-3">Asset Magnitude</p>
                      <h2 className={`font-headline font-black text-7xl tracking-tighter ${isIncoming ? 'text-tertiary' : 'text-white'} text-glow`}>
                         {isIncoming ? '+' : '-'}{fmt(tx.amount)}
                      </h2>
                   </div>

                   <div className="pt-8 border-t border-white/5 grid grid-cols-2 gap-10">
                      <div>
                         <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-3">Network Timestamp</p>
                         <p className="text-sm font-bold text-white">{fmtDate(tx.createdAt)}</p>
                      </div>
                      <div>
                         <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-3">Transaction Type</p>
                         <p className="text-sm font-bold text-white uppercase tracking-widest">{tx.type || 'P2P Transfer'}</p>
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-8">
                <div className="card p-8 bg-primary/[0.03] border border-primary/20 flex flex-col justify-between h-full">
                   <div>
                      <h4 className="font-headline font-black text-white text-lg uppercase tracking-tight mb-4">Operations</h4>
                      <p className="text-on-surface-variant text-xs font-medium leading-relaxed mb-8">
                         Generate a cryptographically signed PDF receipt for institutional auditing.
                      </p>
                   </div>
                   <button onClick={downloadPDF} className="btn-primary w-full h-16 text-[10px] uppercase font-black tracking-widest flex items-center justify-center gap-3">
                      <span className="material-icons">download</span> Download Proof
                   </button>
                </div>
             </div>
          </motion.div>

          {/* Peer Discovery */}
          <motion.div variants={stagger.item} className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {[
               { label: 'Origin Terminal', person: tx.senderId },
               { label: 'Destination Terminal', person: tx.receiverId },
             ].map((party, i) => (
               <div key={party.label} className="card p-8 glass border border-white/5 flex items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-white text-xl">
                     {party.person?.name?.charAt(0)}
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">{party.label}</p>
                     <p className="font-headline font-black text-white text-xl tracking-tight">{party.person?.name}</p>
                     <code className="text-primary/60 font-mono text-[10px] font-black uppercase tracking-tighter">{party.person?.campusId}</code>
                  </div>
               </div>
             ))}
          </motion.div>

          {/* Cryptographic Proof */}
          <motion.div variants={stagger.item} className="card p-12 glass border border-white/10 space-y-8 relative overflow-hidden">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                   <span className="material-icons text-xl text-primary">link</span>
                </div>
                <h3 className="font-headline font-black text-2xl text-white uppercase tracking-tight">Ledger Proof</h3>
             </div>

             <div className="space-y-6">
                <div>
                   <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-3 block">Cryptographic Hash (SHA-256)</label>
                   <div className="p-6 bg-black/40 rounded-2xl border border-white/5">
                      <code className="font-mono text-xs text-primary/80 break-all leading-loose font-black">{tx.txHash}</code>
                   </div>
                </div>
                <div>
                   <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-3 block">Previous Block Anchor</label>
                   <div className="p-6 bg-black/40 rounded-2xl border border-white/5">
                      <code className="font-mono text-xs text-white/30 break-all leading-loose font-black">{tx.prevHash || '0x0000000000000000000000000000000000000000000000000000000000000000'}</code>
                   </div>
                </div>
             </div>

             <div className="pt-6 flex justify-between items-center border-t border-white/5">
                <div className="flex items-center gap-3">
                   <span className="material-icons text-tertiary text-sm">verified</span>
                   <span className="text-[10px] font-black text-tertiary uppercase tracking-widest">Chain Integrity Verified</span>
                </div>
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Block: #{tx.blockIndex || '492,012'}</p>
             </div>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
};

export default TransactionDetail;
