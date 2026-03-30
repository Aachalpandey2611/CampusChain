import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const TiltCard = ({ children, className }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={className}
    >
      <div style={{ transform: "translateZ(50px)", transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </motion.div>
  );
};

const Login = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [regForm, setRegForm] = useState({ name: '', email: '', password: '', department: '' });

  const executeLogin = async (email, password) => {
    setError(''); setLoading(true);
    try {
      const data = await login(email, password);
      if (data.success) navigate('/dashboard');
      else setError(data.message || 'Invalid credentials');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleLogin = e => {
    e.preventDefault();
    executeLogin(form.email, form.password);
  };

  const handleRegister = async () => {
    setError(''); setLoading(true);
    try {
      const data = await register(regForm);
      if (data.success) navigate('/dashboard');
      else setError(data.message || 'Registration failed');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen w-full flex items-stretch bg-transparent overflow-hidden">
      {/* Left — Branding Panel */}
      <motion.div
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex flex-col justify-between w-[45%] p-20 relative"
      >
        <div className="relative z-10">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex items-center gap-4 mb-20"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary-gradient shadow-neon-primary flex items-center justify-center">
              <span className="material-icons text-white text-3xl animate-pulse">link</span>
            </div>
            <span className="font-headline font-black text-white text-3xl tracking-tighter text-glow">CampusChain</span>
          </motion.div>
          
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <h2 className="font-headline font-extrabold text-white text-7xl leading-[1.1] mb-10 tracking-tight">
              Institutional <span className="text-gradient">Ledger</span> for Modern Academia.
            </h2>
            <p className="text-white/50 font-body text-xl leading-relaxed max-w-lg mb-12">
              The world's first blockchain-powered financial ecosystem designed exclusively for university campuses. 
              Secure, transparent, and ultra-fast.
            </p>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="relative z-10 flex items-center gap-8"
        >
          {['ENTERPRISE SECURE', 'V4.2 NEON', 'WEB3 ENABLED'].map(tag => (
            <span key={tag} className="text-primary/40 text-[10px] font-black tracking-[0.3em] uppercase">{tag}</span>
          ))}
        </motion.div>
        
        {/* Abstract 3D Object Decoration */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      </motion.div>

      {/* Right — Login Form */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 flex items-center justify-center p-8 lg:p-20 relative"
      >
        <TiltCard className="w-full max-w-xl card p-12 lg:p-16 glass backdrop-blur-3xl">
          <div className="mb-12">
            <h1 className="font-headline font-black text-4xl text-white mb-3 tracking-tight text-glow">Verify Identity</h1>
            <p className="text-on-surface-variant font-body text-lg">Enter your vault access credentials.</p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 p-4 rounded-2xl bg-error/10 border border-error/20 text-error text-sm font-semibold flex items-center gap-3">
              <span className="material-icons text-xl">error_outline</span>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-primary/60 uppercase tracking-[0.2em] ml-1">Universal ID / Email</label>
              <input
                type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field h-14" placeholder="name@university.edu" id="login-email" required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-primary/60 uppercase tracking-[0.2em] ml-1">Access Token / Password</label>
              <input
                type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="input-field h-14" placeholder="••••••••" id="login-password" required
              />
            </div>
            <button type="submit" disabled={loading} id="login-submit" className="btn-primary w-full h-16 text-lg mt-4">
              {loading ? <span className="material-icons animate-spin text-2xl">sync</span> : 'Enter Secure Vault'}
            </button>
          </form>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => executeLogin('admin@campus.edu', 'admin123')}
              className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 text-xs font-bold uppercase tracking-widest hover:border-primary/40 hover:text-primary transition-all bg-white/5">
              Admin Access
            </button>
            <button
              type="button"
              onClick={() => executeLogin('student@campus.edu', 'student123')}
              className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 text-xs font-bold uppercase tracking-widest hover:border-primary/40 hover:text-primary transition-all bg-white/5">
              Student Access
            </button>
          </div>

          <div className="mt-10 text-center">
            <p className="text-on-surface-variant text-sm font-medium">
              Non-member?{' '}
              <button 
                onClick={() => setShowRegister(!showRegister)} 
                className="text-white hover:text-primary transition-colors font-bold border-b border-white/20 hover:border-primary"
              >
                Establish Connection
              </button>
            </p>
          </div>

          <AnimatePresence>
            {showRegister && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="mt-8 pt-8 border-t border-white/10 space-y-4 overflow-hidden"
              >
                <p className="font-headline font-bold text-white text-xl mb-4">Network Registration</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input className="input-field" placeholder="Legal Name" value={regForm.name} onChange={e => setRegForm(f => ({ ...f, name: e.target.value }))} id="reg-name" />
                  <input className="input-field" type="email" placeholder="Campus Email" value={regForm.email} onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))} id="reg-email" />
                </div>
                <input className="input-field" type="password" placeholder="Access Key" value={regForm.password} onChange={e => setRegForm(f => ({ ...f, password: e.target.value }))} id="reg-password" />
                <input className="input-field" placeholder="Primary Faculty" value={regForm.department} onChange={e => setRegForm(f => ({ ...f, department: e.target.value }))} id="reg-dept" />
                <button
                  onClick={handleRegister}
                  className="btn-primary w-full h-14 text-sm mt-2" id="reg-submit"
                >
                  Authorize New Account
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-12 flex items-center gap-6 justify-center">
            {['Compliance', 'Protocols', 'Support'].map(link => (
              <button key={link} className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 hover:text-primary transition-colors">{link}</button>
            ))}
          </div>
        </TiltCard>
      </motion.div>
    </div>
  );
};

export default Login;
