import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import QRScanner from '../components/QRScanner';

const ScannerPage = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleScanSuccess = (decodedText) => {
    try {
      // Mock logic: if it's a CampusChain JSON
      const data = JSON.parse(decodedText);
      if (data.campusId) {
        navigate(`/send?to=${data.campusId}&name=${data.name}`);
      } else {
        navigate(`/send?to=${decodedText}`);
      }
    } catch (e) {
      // If it's just raw text (e.g. a wallet address)
      navigate(`/send?to=${decodedText}`);
    }
  };

  const stagger = {
    container: { animate: { transition: { staggerChildren: 0.1 } } },
    item: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }
  };

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible flex flex-col items-center justify-center min-h-screen">
        <motion.div variants={stagger.container} initial="initial" animate="animate" className="max-w-2xl w-full text-center space-y-12">
          
          <motion.div variants={stagger.item}>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-secondary/60 mb-3">Ocular Mesh Interface</p>
            <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Instant <span className="text-glow-secondary">Scan</span></h1>
            <p className="text-on-surface-variant font-medium mt-4 max-w-lg mx-auto leading-relaxed">
              Target a verified CampusChain identifier or institutional beacon to initiate a settlement protocol.
            </p>
          </motion.div>

          <motion.div variants={stagger.item} className="relative group max-w-md mx-auto">
             <div className="card p-1 aspect-square glass border border-white/10 relative overflow-hidden flex items-center justify-center">
                
                {/* The actual Scanner component */}
                <div className="w-full h-full rounded-[2rem] overflow-hidden">
                   <QRScanner 
                     onScanSuccess={handleScanSuccess} 
                     onClose={() => navigate('/dashboard')} 
                   />
                </div>

                {/* Decorative scanning HUD elements */}
                <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-secondary/40 m-8 rounded-tl-xl pointer-events-none" />
                <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-secondary/40 m-8 rounded-tr-xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-secondary/40 m-8 rounded-bl-xl pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-secondary/40 m-8 rounded-br-xl pointer-events-none" />
             </div>
             
             {/* Dynamic Glow */}
             <div className="absolute -inset-10 bg-secondary/5 rounded-full blur-[100px] -z-10 group-hover:bg-secondary/10 transition-all" />
          </motion.div>

          <motion.div variants={stagger.item} className="space-y-4">
             <div className="flex justify-center gap-6">
                <div className="flex items-center gap-2 text-[10px] font-black text-white/40 uppercase tracking-widest">
                   <span className="w-1.5 h-1.5 rounded-full bg-secondary shadow-neon-secondary animate-pulse" />
                   Optical Feed Active
                </div>
                <div className="flex items-center gap-2 text-[10px] font-black text-white/40 uppercase tracking-widest">
                   <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-neon-primary" />
                   Network Synced
                </div>
             </div>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
};

export default ScannerPage;
