import React, { useState, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import { useSocketStore } from '../stores/socketStore';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Crown, User, GraduationCap, Eye, EyeOff, Lock, ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import Card3D from '../components/ui/Card3D';

// Lazy load 3D Canvas to guarantee zero delay on initial render
const Login3DScene = lazy(() => import('../components/3d/Login3DScene'));

const ROLE_OPTIONS = [
  { id: 'HOD', label: 'HOD', icon: Crown },
  { id: 'STAFF', label: 'STAFF', icon: User },
  { id: 'CLASS_REPRESENTATIVE', label: 'REP', icon: GraduationCap },
  { id: 'STUDENT', label: 'STUDENT', icon: User },
];

export default function Login() {
  const [role, setRole] = useState('STAFF');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const login = useAuthStore((s) => s.login);
  const connect = useSocketStore((s) => s.connect);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await api.post('/auth/login', {
        username: identifier,
        password
      });

      const { user, token } = res.data;
      if (user.role !== role && !(role === 'CLASS_REPRESENTATIVE' && user.role === 'CLASS_REPRESENTATIVE')) {
        setError('Selected role does not match user account.');
        setIsSubmitting(false);
        return;
      }

      login(user, token);
      connect(token);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#07090e] font-sans selection:bg-slate-700 selection:text-white">
      {/* Background Architectural Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:28px_28px] opacity-40 pointer-events-none" />

      {/* Subtle Deep Oceanic Ambient Glows - Zero Cyber Green or Violet */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-slate-800/25 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-slate-900/40 rounded-full blur-[160px] pointer-events-none" />

      {/* 3D WebGL Canvas Layer */}
      <div className="absolute inset-0 z-0">
        <Suspense fallback={null}>
          <Login3DScene />
        </Suspense>
      </div>

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row items-center justify-between gap-12">

        {/* Left Side: Brand Title Only */}
        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left pointer-events-none select-none">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white uppercase leading-[1.18] drop-shadow-md">
            ROLE-BASED <br />
            TIMETABLE MANAGEMENT <br />
            <span className="text-slate-300 font-bold">&amp; AI SUBSTITUTION SYSTEM</span>
          </h1>
        </div>

        {/* Right Side: Interactive 3D Card with Frosted Obsidian Glass */}
        <div className="w-full max-w-[460px] lg:w-[460px]">
          <Card3D depth={28} className="rounded-3xl">
            <div className="p-8 sm:p-10 rounded-3xl bg-[#0b101c]/80 backdrop-blur-2xl border border-white/[0.09] shadow-[0_30px_70px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.1)]">

              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-2xl font-semibold text-white tracking-tight">Sign In</h2>
                  <ShieldCheck className="w-5 h-5 text-slate-400" />
                </div>
                <p className="text-xs text-slate-400 font-normal">
                  Select your institutional authorization tier
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">

                {/* Executive Role Selector Tabs */}
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    Role Authentication
                  </label>
                  <div className="grid grid-cols-4 gap-2 p-1 bg-slate-950/80 rounded-2xl border border-slate-800/80 shadow-inner relative">
                    {ROLE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const isSelected = role === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRole(opt.id)}
                          className={`relative flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-colors duration-200 z-10 ${isSelected
                              ? 'text-white'
                              : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                          {isSelected && (
                            <motion.div
                              layoutId="activeRolePill"
                              className="absolute inset-0 bg-slate-800 rounded-xl border border-slate-600/70 shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.15)] -z-10"
                              transition={{ type: "spring", stiffness: 450, damping: 30 }}
                            />
                          )}
                          <Icon className="w-4 h-4 mb-1" strokeWidth={1.75} />
                          <span className="text-[10px] font-semibold tracking-wider uppercase">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Input Fields */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                      Account Identifier
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500">
                        <Mail className="h-4 w-4" />
                      </div>
                      <Input
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="Username or email"
                        className="pl-11 h-12 bg-slate-950/60 border border-slate-800 text-white text-sm placeholder:text-slate-600 rounded-xl focus-visible:ring-1 focus-visible:ring-slate-500 focus-visible:border-slate-500 transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                      Security Passcode
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500">
                        <Lock className="h-4 w-4" />
                      </div>
                      <Input
                        required
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="pl-11 pr-11 h-12 bg-slate-950/60 border border-slate-800 text-white text-sm placeholder:text-slate-600 rounded-xl focus-visible:ring-1 focus-visible:ring-slate-500 focus-visible:border-slate-500 transition-all shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/50 text-red-300 text-xs text-center font-medium shadow-sm leading-relaxed">
                    {error}
                  </div>
                )}

                {/* Executive Action Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 relative overflow-hidden bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 hover:from-slate-700 hover:to-slate-600 text-white text-xs font-semibold tracking-widest uppercase rounded-xl border border-white/15 shadow-[0_10px_25px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.2)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(255,255,255,0.3)] transition-all group active:scale-[0.99]"
                >
                  <span className="flex items-center justify-center">
                    {isSubmitting ? (
                      <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Authenticate Access
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </span>
                </Button>

              </form>
            </div>
          </Card3D>
        </div>

      </div>
    </div>
  );
}
