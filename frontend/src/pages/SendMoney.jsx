import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const STEPS = ['RECIPIENT', 'VALUE', 'CONFIRM'];

const SendMoney = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [recipient, setRecipient] = useState(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [txResult, setTxResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setSearching(true);
        try {
          const { data } = await api.get('/transactions');
          // Mock search: usually this would be a separate endpoint, but we'll mock it here
          const mockUsers = [
            { id: 'u1', name: 'Dr. Sarah Chen', email: 'sarah.chen@campus.edu', campusId: 'FAC-9821' },
            { id: 'u2', name: 'James Wilson', email: 'j.wilson@campus.edu', campusId: 'STU-0012' },
            { id: 'u3', name: 'Elena Rodriguez', email: 'elena.r@campus.edu', campusId: 'STU-4421' },
          ];
          const filtered = mockUsers.filter(u => 
            u.name.toLowerCase().includes(query.toLowerCase()) || 
            u.email.toLowerCase().includes(query.toLowerCase())
          );
          setSearchResults(filtered);
          setShowDropdown(true);
        } catch (err) {
          console.error(err);
        } finally {
          setSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    let scanner = null;
    if (isScanning && scannerRef.current) {
      import('html5-qrcode').then(({ Html5Qrcode }) => {
        scanner = new Html5Qrcode("qr-reader");
        scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            try {
              const data = JSON.parse(decodedText);
              if (data.campusId) {
                setRecipient({ name: data.name || 'Unknown', campusId: data.campusId, email: data.email || '' });
                setIsScanning(false);
                setStep(1);
              }
            } catch (e) {
              setRecipient({ name: 'External Terminal', campusId: decodedText, email: 'P2P Link' });
              setIsScanning(false);
              setStep(1);
            }
          }
        ).catch(err => console.error(err));
      });
    }
    return () => {
      if (scanner?.isScanning) scanner.stop().catch(err => console.error(err));
    };
  }, [isScanning]);

  const handleSend = async () => {
    if (!amount || amount <= 0) { setError('Enter a valid amount'); return; }
    setSending(true); setError('');
    await new Promise(r => setTimeout(r, 2000));
    const mockTx = {
      _id: 'tx-' + Math.random().toString(36).slice(2, 9),
      amount: Number(amount),
      txHash: '0x' + Math.random().toString(16).slice(2, 24).toUpperCase() + '...' + Math.random().toString(16).slice(2, 10).toUpperCase(),
    };
    setTxResult(mockTx);
    setStep(3);
    setSending(false);
  };

  const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);

  return (
    <div className="page-wrapper bg-transparent">
      <Sidebar />
      <main className="flex-1 ml-64 p-12 lg:p-20 overflow-visible">
        <div className="max-w-4xl mx-auto space-y-12">
          
          {/* Header */}
          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60 mb-3">Asset Protocol v4.5</p>
            <h1 className="font-headline font-black text-6xl text-white tracking-tighter">Universal <span className="text-glow">Transfer</span></h1>
            <p className="text-on-surface-variant font-medium mt-4 max-w-lg mx-auto leading-relaxed">
              Initiate a high-priority asset transfer via manual identifier or direct ocular scan.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {/* Step 0 — Recipient */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   {/* Option 1: Manual Search */}
                   <div className={`card p-10 glass border transition-all ${!isScanning ? 'border-primary/40 bg-primary/5 shadow-neon-primary-sm' : 'border-white/5 opacity-40 hover:opacity-100 hover:border-white/20'}`}>
                      <div className="flex justify-between items-center mb-10">
                         <h3 className="font-headline font-black text-white text-xl uppercase tracking-tight">Manual Input</h3>
                         <span className="material-icons text-primary/40">keyboard</span>
                      </div>
                      
                      <div className="relative group">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 material-icons text-white/20 group-focus-within:text-primary transition-colors text-sm">search</span>
                        <input 
                          className="input-field pl-14 h-16 text-lg font-bold bg-black/40 border-white/10" 
                          placeholder="Terminal ID / Email" 
                          value={query} 
                          onChange={e => { setQuery(e.target.value); setIsScanning(false); }}
                        />
                        
                        <AnimatePresence>
                          {showDropdown && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute z-50 w-full mt-4 glass-panel border border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                              {searchResults.map(u => (
                                <div key={u.id} onClick={() => { setRecipient(u); setStep(1); setQuery(''); }} className="p-4 hover:bg-white/5 border-b border-white/5 last:border-none cursor-pointer flex items-center gap-4 group">
                                   <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-black text-white group-hover:bg-primary group-hover:text-black transition-all">
                                      {u.name.charAt(0)}
                                   </div>
                                   <div>
                                      <p className="font-headline font-black text-white text-sm tracking-tight">{u.name}</p>
                                      <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">{u.campusId}</p>
                                   </div>
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                   </div>

                   {/* Option 2: QR Scanner */}
                   <div className={`card p-10 glass border transition-all cursor-pointer ${isScanning ? 'border-secondary/40 bg-secondary/5 shadow-neon-secondary-sm' : 'border-white/5 opacity-40 hover:opacity-100 hover:border-white/20'}`}
                      onClick={() => { setIsScanning(true); setShowDropdown(false); }}
                   >
                      <div className="flex justify-between items-center mb-10">
                         <h3 className="font-headline font-black text-white text-xl uppercase tracking-tight">Ocular Scan</h3>
                         <span className={`material-icons ${isScanning ? 'text-secondary font-black animate-pulse shadow-neon-secondary' : 'text-white/20'}`}>qr_code_scanner</span>
                      </div>

                      <div id="qr-reader" className={`w-full aspect-square rounded-2xl bg-black/40 border border-white/5 overflow-hidden relative ${isScanning ? 'block' : 'hidden'}`}>
                         <div className="absolute inset-0 border-2 border-secondary/20 m-8 rounded-xl" />
                         <motion.div animate={{ top: ['0%', '100%', '0%'] }} transition={{ duration: 3, repeat: Infinity }} className="absolute left-0 right-0 h-[1.5px] bg-secondary/50 shadow-neon-secondary z-10" />
                      </div>
                      
                      {!isScanning && (
                         <div className="h-16 w-full flex items-center justify-center gap-4 text-white/30 bg-black/20 rounded-xl">
                            <span className="material-icons text-xl">camera_alt</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Initialize Scanner</span>
                         </div>
                      )}
                      
                      {isScanning && (
                         <button onClick={(e) => { e.stopPropagation(); setIsScanning(false); }} className="mt-4 w-full h-12 rounded-xl bg-white/5 text-[9px] font-black text-white/40 uppercase tracking-widest hover:text-error transition-all">
                            Abort Scan
                         </button>
                      )}
                   </div>
                </div>
              </motion.div>
            )}

            {/* Step 1 — Volume */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8 max-w-xl mx-auto">
                <div className="card p-10 flex items-center justify-between border-white/10 glass">
                   <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-primary-gradient flex items-center justify-center font-black text-white text-xl">
                         {recipient?.name?.charAt(0)}
                      </div>
                      <div>
                         <p className="font-headline font-black text-white text-2xl tracking-tighter">{recipient?.name}</p>
                         <code className="text-primary/60 font-mono text-xs font-black uppercase tracking-widest">{recipient?.campusId}</code>
                      </div>
                   </div>
                   <button onClick={() => setStep(0)} className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 text-white/30 hover:text-error transition-colors">
                      <span className="material-icons">close</span>
                   </button>
                </div>

                <div className="card p-12 space-y-10 border border-primary/20">
                   <div>
                      <label className="text-[10px] font-black text-primary/60 uppercase tracking-[0.3em] mb-4 block ml-1">Asset Volume (USD)</label>
                      <div className="relative">
                         <span className="absolute left-8 top-1/2 -translate-y-1/2 font-headline font-black text-4xl text-white/20">$</span>
                         <input 
                           className="input-field h-24 pl-16 text-5xl font-black text-white tracking-tighter bg-transparent border-none placeholder-white/5 outline-none focus:ring-0" 
                           placeholder="0.00"
                           value={amount} 
                           onChange={e => setAmount(e.target.value)} 
                         />
                      </div>
                   </div>
                   
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">Ledger Note (Optional)</label>
                      <input className="input-field h-14 bg-white/5" placeholder="Private memo..." value={note} onChange={e => setNote(e.target.value)} />
                   </div>

                   <button onClick={() => { if (!amount) return; setStep(2); }} className="btn-primary w-full h-18 text-xs uppercase font-black tracking-[0.2em]">
                      Review Protocol
                   </button>
                </div>
              </motion.div>
            )}

            {/* Step 2 — Confirm */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="max-w-xl mx-auto card p-12 space-y-10 border-white/5 glass">
                <div className="text-center">
                  <span className="material-icons text-primary text-6xl mb-4">shield</span>
                  <h3 className="font-headline font-black text-3xl text-white uppercase tracking-tight">Final Authorization</h3>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Recipient', value: recipient?.name },
                    { label: 'Network ID', value: recipient?.campusId },
                    { label: 'Asset Value', value: fmt(amount), highlight: true },
                    { label: 'Gas Fee', value: 'Sponored (0.00)' },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between py-4 border-b border-white/5 last:border-none">
                      <span className="text-[11px] font-black text-white/30 uppercase tracking-widest">{row.label}</span>
                      <span className={`text-sm font-bold ${row.highlight ? 'text-primary' : 'text-white'}`}>{row.value}</span>
                    </div>
                  ))}
                </div>

                {error && <p className="text-error font-bold text-center text-sm">{error}</p>}

                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="flex-1 h-16 rounded-2xl bg-white/5 border border-white/10 text-white font-bold uppercase tracking-widest hover:bg-white/10 transition-all">Abort</button>
                  <button onClick={handleSend} disabled={sending} className="flex-[2] btn-primary h-16 uppercase tracking-[0.2em] font-black flex items-center justify-center gap-4">
                     {sending ? (
                       <>
                         <span className="material-icons animate-spin">sync</span>
                         Anchoring...
                       </>
                     ) : 'Authorize'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Success */}
            {step === 3 && (
              <motion.div key="success" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl mx-auto card p-16 text-center space-y-8 border-tertiary/20 glass">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-tertiary/20 flex items-center justify-center mx-auto shadow-neon-tertiary">
                     <span className="material-icons text-tertiary text-5xl">check_circle</span>
                  </div>
                </div>
                
                <div>
                   <p className="text-[10px] font-black text-tertiary uppercase tracking-[0.5em] mb-2">Block Anchored</p>
                   <h2 className="font-headline font-black text-6xl text-white tracking-tighter">{fmt(txResult.amount)}</h2>
                   <p className="text-on-surface-variant font-medium mt-2">Transferred to {recipient?.name}</p>
                </div>

                <div className="p-6 bg-black/40 rounded-3xl border border-white/5 text-left">
                   <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-2">Transaction Proof</p>
                   <p className="font-mono text-[10px] text-primary/60 break-all leading-relaxed font-black">{txResult.txHash}</p>
                </div>

                <div className="flex gap-4 pt-4">
                   <button onClick={() => navigate('/dashboard')} className="flex-1 btn-primary h-16 uppercase font-black tracking-widest italic">Return Home</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default SendMoney;

