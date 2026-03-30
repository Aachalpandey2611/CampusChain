import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import QRCode from 'qrcode';

const ReceiveMoney = () => {
  const { user } = useAuth();
  const canvasRef = useRef(null);
  const [qrGenerated, setQrGenerated] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    if (user?.campusId && canvasRef.current) {
      const payload = JSON.stringify({ campusId: user.campusId, email: user.email, name: user.name });
      QRCode.toCanvas(canvasRef.current, payload, { 
        width: 320, 
        margin: 2, 
        color: { dark: '#00F0FF', light: '#00000000' } // Transparent background, neon cyan QR
      }, () => setQrGenerated(true));
    }
  }, [user]);

  const copyId = () => { 
    navigator.clipboard.writeText(user?.campusId || ''); 
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const downloadAudit = () => {
    import('jspdf').then(({ default: jsPDF }) => {
      const doc = new jsPDF();
      doc.setFillColor(10, 10, 10);
      doc.rect(0, 0, 210, 297, 'F');
      doc.setTextColor(0, 240, 255);
      doc.setFontSize(24);
      doc.text("IDENTITY ANCHOR PROTOCOL", 14, 30);
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text("INSTITUTIONAL DECENTRALIZED CREDENTIAL", 14, 40);
      
      doc.setDrawColor(0, 240, 255);
      doc.setLineWidth(0.5);
      doc.line(14, 45, 100, 45);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.text(`ENTITY: ${user?.name}`, 14, 60);
      doc.text(`UID: ${user?.campusId}`, 14, 70);
      doc.text(`SECTOR: ${user?.role.toUpperCase()}`, 14, 80);

      const qrData = canvasRef.current.toDataURL("image/png");
      doc.addImage(qrData, 'PNG', 14, 100, 80, 80);
      
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(8);
      doc.text("SCAN TO INITIATE ASSET BRIDGE", 14, 185);
      doc.text(`GENERATED ON: ${new Date().toUTCString()}`, 14, 190);

      doc.save(`CAMPUS_ID_${user?.campusId}.pdf`);
    });
  };

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        <div className="max-w-4xl mx-auto space-y-12">
          
          {/* Header */}
          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60 mb-3">Institutional Inbound Protocol</p>
            <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Receive <span className="text-glow">Assets</span></h1>
            <p className="text-on-surface-variant font-medium mt-4 max-w-lg mx-auto leading-relaxed">
              Expose your terminal identifier to accept verified peer-to-peer or institutional asset transfers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* QR Terminal */}
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="relative group perspective-1000"
            >
               <div className="card p-12 glass border border-white/10 relative overflow-hidden backdrop-blur-3xl">
                  {/* Decorative corner lines */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/40 rounded-tl-3xl" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/40 rounded-tr-3xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/40 rounded-bl-3xl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/40 rounded-br-3xl" />
                  
                  <div className="relative z-10 flex flex-col items-center">
                     <div className="w-full aspect-square bg-black/40 rounded-3xl flex items-center justify-center relative group-hover:shadow-[0_0_50px_rgba(0,240,255,0.1)] transition-all duration-500 overflow-hidden border border-white/5">
                        <canvas ref={canvasRef} className={`w-full h-full p-8 transition-all duration-700 ${qrGenerated ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`} />
                        {!qrGenerated && (
                           <div className="absolute inset-0 flex items-center justify-center">
                              <span className="material-icons text-primary/20 text-4xl animate-spin">sync</span>
                           </div>
                        )}
                        {/* Scanning line animation */}
                        <motion.div 
                           animate={{ top: ['0%', '100%', '0%'] }} 
                           transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                           className="absolute left-0 right-0 h-[1px] bg-primary/40 shadow-[0_0_15px_rgba(0,240,255,1)] pointer-events-none"
                        />
                     </div>
                     
                     <div className="mt-8 text-center">
                        <p className="font-headline font-black text-white text-2xl tracking-tight mb-2">{user?.name}</p>
                        <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">{user?.email}</p>
                     </div>
                  </div>
               </div>
               
               {/* Ambient Glow */}
               <div className="absolute -inset-4 bg-primary/5 rounded-[3rem] blur-2xl -z-10 group-hover:bg-primary/10 transition-all" />
            </motion.div>

            {/* Controls & Info */}
            <div className="space-y-8">
               <div className="card p-10 glass border border-white/5 space-y-8">
                  <div>
                    <h3 className="font-headline font-black text-2xl text-white mb-4 uppercase tracking-tight">Active Credential</h3>
                    <p className="text-on-surface-variant text-sm font-medium leading-relaxed">
                      Your unique network identifier is used to anchor incoming transactions to your vault.
                    </p>
                  </div>

                  <div className="relative group">
                     <div className="h-20 w-full bg-black/40 rounded-2xl border border-white/10 flex items-center justify-between px-8 transition-all group-hover:border-primary/40">
                        <code className="text-primary font-mono text-xl font-black tracking-widest">{user?.campusId}</code>
                        <button onClick={copyId} className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 text-white/40 hover:text-primary hover:bg-primary/10 transition-all">
                           <span className="material-icons">{copySuccess ? 'done' : 'content_copy'}</span>
                        </button>
                     </div>
                     <AnimatePresence>
                        {copySuccess && (
                           <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute -bottom-8 left-0 text-[10px] font-black text-tertiary uppercase tracking-widest">Identifier Copied to Buffer</motion.p>
                        )}
                     </AnimatePresence>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <button className="h-16 rounded-2xl border border-white/10 flex items-center justify-center gap-3 text-white/60 hover:text-white hover:bg-white/5 transition-all group">
                        <span className="material-icons group-hover:scale-110 transition-transform">share</span>
                        <span className="text-[10px] font-black uppercase tracking-widest">Push Link</span>
                     </button>
                     <button onClick={downloadAudit} className="h-16 rounded-2xl border border-white/10 flex items-center justify-center gap-3 text-white/60 hover:text-white hover:bg-white/5 transition-all group">
                        <span className="material-icons group-hover:scale-110 transition-transform">download</span>
                        <span className="text-[10px] font-black uppercase tracking-widest">Audit Print</span>
                     </button>
                  </div>
               </div>

               <div className="p-8 rounded-[2rem] bg-secondary/[0.03] border border-secondary/20 flex gap-6 items-start">
                  <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                     <span className="material-icons text-secondary">security</span>
                  </div>
                  <div>
                     <p className="text-white font-bold text-sm mb-1 uppercase tracking-tight">Encrypted Settlement</p>
                     <p className="text-on-surface-variant text-xs font-medium leading-relaxed">
                        Incoming assets are verified against the decentralized ledger and instantly settled into your local vault. 
                        No central authority approval required.
                     </p>
                  </div>
               </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default ReceiveMoney;
