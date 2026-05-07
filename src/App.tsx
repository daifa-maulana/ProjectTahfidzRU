/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useLocation,
  Navigate,
  useNavigate
} from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  Calendar, 
  CreditCard, 
  Settings, 
  LogOut, 
  Bell, 
  Menu, 
  X,
  ChevronRight,
  UserCircle,
  FileText,
  Clock,
  ArrowRight,
  BookMarked,
  Star,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  PlusCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { supabase } from './lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

// --- Types ---
type UserRole = 'admin' | 'wali' | null;

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: UserRole;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Utilities ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Toast Context ---
interface ToastContextType {
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ message: string, type: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={cn(
              "fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl font-bold shadow-2xl flex items-center gap-3 border",
              toast.type === 'success' ? "bg-emerald-600 text-white border-emerald-400" :
              toast.type === 'error' ? "bg-red-600 text-white border-red-400" : "bg-slate-900 text-white border-slate-700"
            )}
          >
            {toast.type === 'success' ? <Star size={18} /> : <AlertCircle size={18} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

// --- Auth Provider ---
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        // Fallback: If user email is admin@portal.com, set role to admin
        // Real apps use a 'profiles' table with 'role' column
        if (session.user.email === 'admin@roudhlatululum.com' || (session.user.user_metadata?.role === 'admin')) {
          setRole('admin');
        } else {
          setRole('wali');
        }
      }
      setLoading(false);
    });

    // Listen for changes on auth state (logged in, signed out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        if (session.user.email === 'admin@roudhlatululum.com' || (session.user.user_metadata?.role === 'admin')) {
          setRole('admin');
        } else {
          setRole('wali');
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, role, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// --- Components ---

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname.startsWith('/admin') || location.pathname.startsWith('/dashboard');

  if (isAuthPage) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <BookMarked size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 leading-tight">ROUDHLATUL ULUM</h1>
                <p className="text-[10px] text-primary font-bold tracking-[0.2em] uppercase">Portal Santri</p>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="nav-link">Beranda</Link>
            <Link to="/pengumuman" className="nav-link">Pengumuman</Link>
            <Link to="/akademik" className="nav-link">Akademik</Link>
            <Link to="/login" className="px-6 py-2.5 bg-primary text-white rounded-full font-bold text-sm hover:brightness-110 transition-all shadow-md shadow-primary/10">
              Masuk Portal
            </Link>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden bg-white border-b border-slate-200 p-4"
          >
            <div className="flex flex-col space-y-4">
              <Link to="/" className="nav-link py-2">Beranda</Link>
              <Link to="/pengumuman" className="nav-link py-2">Pengumuman</Link>
              <Link to="/login" className="w-full py-3 bg-primary text-white text-center rounded-xl font-bold">Masuk Portal</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

// --- Pages ---

function Home() {
  return (
    <div className="space-y-24 pb-20 pt-20">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl -z-10">
          <div className="absolute top-10 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 left-10 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-bold tracking-[0.1em] uppercase mb-6 border border-primary/20">
              Official Portal Roudhlatul Ulum
            </span>
            <h1 className="text-5xl md:text-7xl font-serif text-slate-900 leading-[1.1] mb-6">
              Membangun Generasi <br />
              <span className="text-primary italic">Qur'ani & Beradab</span>
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed mb-10 max-w-lg">
              Portal digital masa depan untuk transparansi pendidikan Islam. Memantau hafalan, akademik, dan akhlak santri kini lebih mudah dalam satu genggaman.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/login" className="px-8 py-4 bg-primary text-white rounded-2xl font-bold text-lg flex items-center gap-2 hover:brightness-110 transition-all shadow-xl shadow-primary/20 hover:-translate-y-1">
                Mulai Masuk <ArrowRight size={20} />
              </Link>
              <button className="px-8 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all">
                Dokumentasi Pondok
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white">
              <img 
                src="https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&q=80&w=800" 
                alt="Santri"
                className="w-full aspect-[4/5] object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/80 via-transparent to-transparent" />
              <div className="absolute bottom-10 left-10 right-10 text-white">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-12 h-12 rounded-full border-4 border-emerald-900/50 bg-slate-200 overflow-hidden">
                        <img src={`https://i.pravatar.cc/100?img=${i + 15}`} alt="User" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                  </div>
                  <p className="text-sm font-medium"><span className="font-bold text-secondary text-base">1,200+</span> Santri Aktif</p>
                </div>
                <h3 className="text-2xl font-bold font-serif italic">Pendaftaran Santri Baru Dibuka!</h3>
              </div>
            </div>
            
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-4 z-20"
            >
              <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
                <LayoutDashboard size={28} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Status Portal</p>
                <p className="text-lg font-bold text-slate-900">100% Real-time</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Counter */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        {[
          { label: "Cabang Pondok", val: "12" },
          { label: "Total Alumni", val: "5K+" },
          { label: "Pengajar Berlisensi", val: "150+" },
          { label: "Penghargaan Nasional", val: "24" }
        ].map((stat, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm"
          >
            <h4 className="text-4xl font-serif text-primary mb-2 line-clamp-1">{stat.val}</h4>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{stat.label}</p>
          </motion.div>
        ))}
      </section>

      {/* Services/Features */}
      <section className="bg-slate-900 py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <span className="text-primary font-bold text-sm tracking-[0.3em] uppercase mb-4 block">Our Ecosystem</span>
            <h2 className="text-4xl md:text-5xl font-serif text-white">Ekosistem Digital Pesantren</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                title: "Portal Akademik", 
                icon: <BookOpen size={32} />, 
                desc: "Manajemen nilai, kurikulum, dan tugas harian santri secara terpusat.",
                btn: "Lihat Kurikulum" 
              },
              { 
                title: "Tabungan Santri", 
                icon: <CreditCard size={32} />, 
                desc: "Cek saldo tabungan dan uang saku santri secara transparan oleh orang tua.",
                btn: "Cek Keuangan" 
              },
              { 
                title: "Ijazah Digital", 
                icon: <FileText size={32} />, 
                desc: "Sertifikasi tahfidz dan ijazah kelulusan yang terverifikasi dan mudah diunduh.",
                btn: "Manajemen Ijazah" 
              }
            ].map((item, i) => (
              <div key={i} className="group bg-white/5 border border-white/10 p-10 rounded-[2.5rem] hover:bg-white/10 transition-all duration-500">
                <div className="w-16 h-16 bg-primary/20 text-primary rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{item.title}</h3>
                <p className="text-slate-400 leading-relaxed mb-8">{item.desc}</p>
                <button className="flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                  {item.btn} <ArrowRight size={20} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <div>
            <h2 className="text-4xl font-serif text-slate-900 mb-4">Galeri Kegiatan</h2>
            <p className="text-slate-500 max-w-lg">Melihat lebih dekat keseharian santri kami lewat momen-momen penuh berkah.</p>
          </div>
          <button className="px-8 py-4 bg-slate-50 text-slate-900 border border-slate-200 rounded-2xl font-bold flex items-center gap-2">
            Lihat Semua Foto <ArrowUpRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-4">
            <img src="https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover shadow-lg" alt="Pondok 1" />
            <img src="https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-80 w-full object-cover shadow-lg" alt="Pondok 2" />
          </div>
          <div className="space-y-4 pt-12">
            <img src="https://images.unsplash.com/photo-1596468138820-979920974670?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-96 w-full object-cover shadow-lg" alt="Pondok 3" />
            <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover shadow-lg" alt="Pondok 4" />
          </div>
          <div className="space-y-4">
            <img src="https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-80 w-full object-cover shadow-lg" alt="Pondok 5" />
            <img src="https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover shadow-lg" alt="Pondok 6" />
          </div>
          <div className="space-y-4 pt-8">
            <img src="https://images.unsplash.com/photo-1620912189865-1e8a33da4c5e?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-64 w-full object-cover shadow-lg" alt="Pondok 7" />
            <img src="https://images.unsplash.com/photo-1533035353720-f1c6a75cd8ab?auto=format&fit=crop&q=80&w=400" className="rounded-3xl h-96 w-full object-cover shadow-lg" alt="Pondok 8" />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-50 py-32 rounded-[4rem] mx-6">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-serif text-slate-900 mb-8 leading-tight">Apa Kata Wali Santri <br/> Tentang Kami?</h2>
            <div className="space-y-8">
              {[
                { name: "Ibu Siti Aminah", role: "Wali Santri Kelas IX", text: "Alhamdulillah sangat terbantu dengan portal ini, perkembangan hafalan anak saya bisa saya pantau setiap hari meskipun rumah jauh." },
                { name: "Bapak Hadi", role: "Wali Santri Kelas XI", text: "Sistem keuangan yang transparan membuat kami tenang menitipkan anak kami di sini. Semua pengeluaran tercatat rapi." }
              ].map((testi, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm italic relative"
                >
                  <div className="absolute -top-4 -left-4 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-serif text-2xl shadow-lg shadow-primary/20">“</div>
                  <p className="text-slate-600 mb-6 leading-relaxed">"{testi.text}"</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?img=${i + 5}`} alt={testi.name} />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900">{testi.name}</h5>
                      <p className="text-xs font-medium text-primary uppercase">{testi.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="p-12 bg-primary rounded-[3rem] text-white relative overflow-hidden text-center md:text-left">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <h3 className="text-4xl font-serif mb-8 text-white">Mulai Perjalanan Spritual Anak Anda</h3>
            <p className="text-white/80 text-lg mb-12">Pendaftaran santri baru kini lebih mudah. Unduh brosur lengkap untuk informasi beasiswa dan program unggulan.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="px-8 py-4 bg-white text-primary rounded-2xl font-bold">Unduh Brosur</button>
              <button className="px-8 py-4 bg-primary-dark text-white rounded-2xl font-bold border border-white/20">Chat Admin</button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Branding */}
      <footer className="max-w-7xl mx-auto px-6 py-20 bg-slate-900 rounded-[3rem] text-center text-white shadow-2xl">
        <div className="flex items-center justify-center gap-3 mb-10">
          <BookMarked className="text-primary" size={40} />
          <h2 className="text-3xl font-bold tracking-tight">ROUDHLATUL ULUM</h2>
        </div>
        <p className="text-slate-400 max-w-xl mx-auto mb-10 text-lg">Mewujudkan masa depan santri yang unggul dalam IPTEK dan IMTAQ di era digital.</p>
        <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 px-10">
          <p className="text-slate-500 text-sm">&copy; 2026 PP. Tahfidz Roudhlatul Ulum. All rights reserved.</p>
          <div className="flex gap-8 text-sm font-bold text-slate-400">
            <a href="#" className="hover:text-primary transition-colors">Instagram</a>
            <a href="#" className="hover:text-primary transition-colors">YouTube</a>
            <a href="#" className="hover:text-primary transition-colors">TikTok</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function IjazahLayout({ isAdmin }: { isAdmin?: boolean }) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">E-Ijazah & Sertifikat</h2>
          <p className="text-slate-500">Dapatkan salinan digital dokumen kelulusan dan prestasi santri.</p>
        </div>
        {isAdmin && (
          <button className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20">
            <PlusCircle size={20} /> Upload Ijazah Baru
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[
          { title: "Sertifikat Tahfidz Juz 30", date: "12 Januari 2024", id: "CERT-RU-30-001", type: "Tahfidz", student: "M. Yusuf Al-Fatih" },
          { title: "Ijazah Madrasah Tsanawiyah", date: "20 Juni 2023", id: "IJA-RU-MT-2023", type: "Formal", student: "M. Yusuf Al-Fatih" },
          { title: "Sertifikat Bahasa Arab", date: "05 Maret 2024", id: "CERT-RU-AR-042", type: "Akademik", student: "M. Yusuf Al-Fatih" },
        ].map((item, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:shadow-xl transition-all relative overflow-hidden"
          >
            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-6 group-hover:bg-primary group-hover:text-white transition-all">
              <FileText size={28} />
            </div>
            <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-1 rounded-md uppercase mb-2 inline-block">{item.type}</span>
            <h4 className="text-xl font-bold text-slate-900 mb-1">{item.title}</h4>
            <p className="text-xs text-slate-400 mb-2">Santri: {item.student}</p>
            <p className="text-xs text-slate-500 mb-6 font-medium">Diterbitkan pada {item.date}</p>
            <div className="flex items-center gap-3">
              <button className="flex-1 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/10">Unduh PDF</button>
              {isAdmin ? (
                <button className="w-12 h-12 bg-red-50 text-red-500 rounded-xl flex items-center justify-center hover:bg-red-100 transition-colors"><X size={20} /></button>
              ) : (
                <button className="w-12 h-12 bg-slate-50 text-slate-500 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors"><ArrowUpRight size={20} /></button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function SantriManagement() {
  const santriList = [
    { name: "Abdullah Malik", nis: "2024001", class: "VII-A", type: "Mukim", status: "Aktif" },
    { name: "M. Yusuf Al-Fatih", nis: "2024002", class: "VII-B", type: "Mukim", status: "Aktif" },
    { name: "Aisyah Humaira", nis: "2024003", class: "VII-A", type: "Non-Mukim", status: "Aktif" },
    { name: "Fatima Az-Zahra", nis: "2024004", class: "VIII-A", type: "Mukim", status: "Aktif" },
    { name: "Zaid Bin Harithah", nis: "2024005", class: "IX-C", type: "Mukim", status: "Cuti" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Manajemen Data Santri</h2>
          <p className="text-slate-500 italic">Total 1,248 santri terdaftar di database.</p>
        </div>
        <button className="px-6 py-4 bg-primary text-white rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-primary/20">
          <PlusCircle size={20} /> Tambah Santri
        </button>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <input 
            type="text" 
            placeholder="Cari Nama atau NIS..." 
            className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-primary/10 w-full md:w-80"
          />
          <div className="flex gap-2 font-bold text-xs uppercase tracking-widest text-slate-400">
            <button className="px-4 py-2 bg-primary text-white rounded-xl">Semua</button>
            <button className="px-4 py-2 hover:bg-white rounded-xl">Mukim</button>
            <button className="px-4 py-2 hover:bg-white rounded-xl">Non-Mukim</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-[11px] font-bold uppercase tracking-[0.2em]">
                <th className="px-8 py-5">Nama Lengkap</th>
                <th className="px-8 py-5">NIS</th>
                <th className="px-8 py-5">Kelas</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {santriList.map((s, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden ring-2 ring-white">
                        <img src={`https://i.pravatar.cc/100?u=${s.nis}`} alt={s.name} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{s.name}</p>
                        <p className="text-xs text-slate-400">{s.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm font-mono text-slate-500">{s.nis}</td>
                  <td className="px-8 py-6 text-sm font-bold text-slate-700">{s.class}</td>
                  <td className="px-8 py-6">
                    <span className={cn(
                      "text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest",
                      s.status === 'Aktif' ? "bg-emerald-100 text-emerald-700 font-bold" : "bg-amber-100 text-amber-700"
                    )}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="text-primary hover:bg-primary/5 p-2 rounded-xl transition-all">
                      <ChevronRight size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function NilaiManagement() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Rekapitulasi Nilai & Tahfidz</h2>
          <p className="text-slate-500 italic">Periode Genap 2023/2024</p>
        </div>
        <div className="flex gap-2">
          <button className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold text-sm">Download Excel</button>
          <button className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm">Update Batch</button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {[
          { label: "Mata Pelajaran", items: ["Fiqih", "Nahwu", "Shorof", "Tauhid", "Hadits"] },
          { label: "Progres Tahfidz", items: ["Ziyadah", "Murojaah", "Fashol", "Sima'an", "Ujian Juz"] },
          { label: "Kepribadian", items: ["Kedisiplinan", "Kebersihan", "Akhlak", "Organisasi", "Ibadah"] }
        ].map((sec, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h4 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-50 pb-4">{sec.label}</h4>
            <div className="space-y-4">
              {sec.items.map((item, j) => (
                <div key={j} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 font-medium">{item}</span>
                  <span className="text-xs font-bold text-primary bg-primary/5 px-3 py-1 rounded-lg">88/100</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function KurikulumManagement() {
  const schedule = [
    { time: "04:30 - 05:30", activity: "Subuh & Dzikir", ustadz: "Team Keamanan" },
    { time: "05:30 - 07:00", activity: "Halaqah Tahfidz Pagi", ustadz: "Ustadz Ahmad" },
    { time: "07:30 - 13:00", activity: "Sekolah Formal (KBM)", ustadz: "Dewan Guru" },
    { time: "14:00 - 15:30", activity: "Istirahat & Qailulah", ustadz: "-" },
    { time: "16:00 - 17:30", activity: "Madrosah Diniyah", ustadz: "Ustadz Fauzi" },
    { time: "18:30 - 20:00", activity: "Deres & Murojaah", ustadz: "Musrif Kamar" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Manajemen Kurikulum</h2>
          <p className="text-slate-500 italic">Jadwal Harian & Silabus Pesantren</p>
        </div>
        <button className="px-6 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20">Edit Jadwal</button>
      </div>
      
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
           <h3 className="font-bold text-slate-900">Jadwal Harian Santri (All-Day)</h3>
        </div>
        <div className="divide-y divide-slate-50">
           {schedule.map((s, i) => (
              <div key={i} className="px-8 py-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                 <div className="flex items-center gap-8">
                    <span className="text-sm font-mono text-primary font-bold">{s.time}</span>
                    <h5 className="text-base font-bold text-slate-900">{s.activity}</h5>
                 </div>
                 <span className="text-xs text-slate-400 font-medium italic">PJ: {s.ustadz}</span>
              </div>
           ))}
        </div>
      </div>
    </div>
  );
}

function KeuanganAdmin() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard Keuangan</h2>
          <p className="text-slate-500 italic">Total Penerimaan Bulan Ini: <span className="text-emerald-600 font-bold">$12,450</span></p>
        </div>
        <button className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-emerald-100">
          Laporan Laba Rugi
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Tagihan Tertunda</h3>
          <div className="space-y-6">
            {[1,2,3].map(i => (
              <div key={i} className="flex items-center justify-between p-4 bg-red-50 rounded-2xl border border-red-100">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                    <Users size={20} />
                   </div>
                   <div>
                     <p className="text-sm font-bold text-slate-900">Santri ID #{i}0023</p>
                     <p className="text-xs text-red-500">Tunggakan SPP 3 Bulan</p>
                   </div>
                </div>
                <button className="text-xs font-bold text-red-600 underline">Kirim Tagihan</button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white">
          <h3 className="text-lg font-bold mb-6">Metode Pembayaran Terpopuler</h3>
          <div className="space-y-4">
             {['Transfer Bank (80%)', 'QRIS (15%)', 'Tunai (5%)'].map((m, i) => (
                <div key={i} className="flex items-center gap-4">
                   <div className="h-2 flex-1 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: m.match(/\d+/)?.[0] + '%' }}></div>
                   </div>
                   <span className="text-xs font-bold">{m}</span>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfilSantri() {
  return (
    <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
      <div className="relative h-48 bg-primary rounded-[3rem] overflow-hidden mb-16">
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary-dark" />
        <div className="absolute -bottom-16 left-10 p-2 bg-white rounded-[2.5rem] shadow-2xl">
          <img src="https://i.pravatar.cc/200?img=12" className="w-32 h-32 rounded-[2rem] object-cover" />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-50 pb-4">Info Dasar</h3>
             <div className="space-y-6">
               <div>
                 <p className="text-xs text-slate-500 mb-1">Nama Lengkap</p>
                 <p className="text-sm font-bold text-slate-900">M. Yusuf Al-Fatih</p>
               </div>
               <div>
                 <p className="text-xs text-slate-500 mb-1">NIS / ID</p>
                 <p className="text-sm font-bold text-slate-900">2024090021</p>
               </div>
               <div>
                 <p className="text-xs text-slate-500 mb-1">Kelas</p>
                 <p className="text-sm font-bold text-slate-900">VII - B (Unggulan)</p>
               </div>
             </div>
           </div>
        </div>
        <div className="md:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold mb-8">Detail Pendaftaran</h3>
          <div className="grid grid-cols-2 gap-10">
             <div>
               <p className="text-xs text-slate-500 mb-2 uppercase font-bold tracking-widest">Alamat Asal</p>
               <p className="text-sm text-slate-700 leading-relaxed font-medium">Jl. Pesantren No. 12, Kota Kediri, Jawa Timur</p>
             </div>
             <div>
               <p className="text-xs text-slate-500 mb-2 uppercase font-bold tracking-widest">Wali Santri</p>
               <p className="text-sm text-slate-700 font-bold">Bpk. Ahmad Fauzan</p>
             </div>
             <div>
               <p className="text-xs text-slate-500 mb-2 uppercase font-bold tracking-widest">Tanggal Masuk</p>
               <p className="text-sm text-slate-700 font-medium italic">12 Juli 2024</p>
             </div>
             <div>
               <p className="text-xs text-slate-500 mb-2 uppercase font-bold tracking-widest">Program Utama</p>
               <p className="text-sm text-primary font-bold">Tahfidz Intensif (30 Juz)</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HafalanNilai() {
  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="bg-slate-900 p-10 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between gap-8">
        <div>
          <h2 className="text-3xl font-serif mb-2">Progress Hafalan Yusuf</h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Update Terakhir: Kemarin, 17:30 WIB</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="text-4xl font-serif text-primary">12.5</p>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Juz Lancar</p>
          </div>
          <div className="w-px h-12 bg-white/10" />
          <div className="text-center">
            <p className="text-4xl font-serif text-emerald-400">92</p>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Avg Nilai</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
           <h3 className="text-xl font-bold mb-8">Riwayat Setoran (1 Minggu Terakhir)</h3>
           <div className="space-y-6">
             {[
               { surah: "Ar-Ra'd", ayat: "1-10", score: "A+", label: "Lancar" },
               { surah: "Yusuf", ayat: "100-111", score: "A", label: "Murojaah" },
               { surah: "Yusuf", ayat: "80-100", score: "A+", label: "Lancar" },
             ].map((r, i) => (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100 group">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold">
                        {r.score}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">Surah {r.surah}</p>
                        <p className="text-xs text-slate-400 font-medium italic">Ayat {r.ayat}</p>
                      </div>
                   </div>
                   <span className="text-[10px] font-bold text-slate-400 px-3 py-1 bg-slate-100 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">{r.label}</span>
                </div>
             ))}
           </div>
        </div>
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-center items-center text-center">
           <div className="w-48 h-48 border-8 border-slate-100 border-t-primary rounded-full flex flex-col items-center justify-center mb-8">
              <p className="text-4xl font-serif text-slate-900">42%</p>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Target 30 Juz</p>
           </div>
           <h4 className="text-lg font-bold text-slate-800">Target Semester Ini</h4>
           <p className="text-sm text-slate-500 mt-2">Yusuf perlu menyelesaikan 3.5 juz lagi untuk mencapai target beasiswa tahfidz.</p>
        </div>
      </div>
    </div>
  );
}

function AbsensiView() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Laporan Kehadiran</h2>
          <p className="text-slate-500 italic">Bulan Mei 2026</p>
        </div>
        <button className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold text-xs uppercase tracking-widest">Pilih Bulan</button>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-100 divide-x divide-slate-100 text-center font-bold text-[10px] uppercase tracking-widest text-slate-400">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => <div key={d} className="py-4">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-50">
          {Array.from({ length: 35 }).map((_, i) => {
            const day = i - 3;
            const isToday = day === 7;
            const hasData = day > 0 && day <= 31;
            const isAbsent = day === 5;
            
            return (
              <div key={i} className={cn(
                "h-24 p-2 relative transition-all hover:bg-slate-50/50 cursor-pointer",
                !hasData && "bg-slate-50/30 font-bold opacity-10"
              )}>
                {hasData && (
                  <>
                    <span className={cn("text-xs font-bold", isToday ? "text-primary" : "text-slate-400")}>{day}</span>
                    {day < 8 && !isAbsent && <div className="absolute right-2 bottom-2 w-2 h-2 bg-emerald-500 rounded-full" />}
                    {isAbsent && <div className="absolute right-2 bottom-2 w-2 h-2 bg-red-500 rounded-full" />}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="flex gap-6 mt-8">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded-full" />
          <span className="text-xs font-bold text-slate-500">Hadir (24 Hari)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full" />
          <span className="text-xs font-bold text-slate-500">Alpa/Sakit (1 Hari)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-amber-500 rounded-full" />
          <span className="text-xs font-bold text-slate-500">Izin (0 Hari)</span>
        </div>
      </div>
    </div>
  );
}

function KeuanganWali() {
  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="bg-primary p-12 rounded-[3rem] text-white relative overflow-hidden flex flex-col md:flex-row items-center gap-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="text-center md:text-left flex-1 relative z-10">
           <p className="text-white/70 font-bold uppercase tracking-widest text-[10px] mb-2">Total Tabungan Santri</p>
           <h2 className="text-5xl font-serif mb-4">Rp 1.250.000</h2>
           <div className="flex gap-4">
              <button className="px-6 py-3 bg-white text-primary rounded-xl font-bold text-sm">Top-up Saldo</button>
              <button className="px-6 py-3 bg-primary-dark text-white border border-white/20 rounded-xl font-bold text-sm">Tarik Tunai</button>
           </div>
        </div>
        <div className="w-full md:w-80 bg-white/5 border border-white/10 rounded-[2rem] p-6 backdrop-blur-sm relative z-10">
           <h4 className="text-sm font-bold mb-4">Tagihan Bulanan</h4>
           <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white/70">SPP Mei</span>
              <span className="text-xs font-bold">Rp 850.000</span>
           </div>
           <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
              <span className="text-xs text-white/70">Makan Sewa</span>
              <span className="text-xs font-bold">Lunas</span>
           </div>
           <p className="text-[10px] text-white/50 italic">*Jatuh tempo setiap tanggal 10 </p>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
           <h3 className="text-xl font-bold text-slate-900">Riwayat Transaksi</h3>
           <button className="text-xs font-bold text-primary px-4 py-2 hover:bg-slate-50 rounded-xl transition-all">Lihat Selengkapnya</button>
        </div>
        <div className="divide-y divide-slate-50">
          {[
            { label: "Uang Saku Mingguan", date: "01 Mei 2024", amount: "- Rp 150.000", type: "Tarik" },
            { label: "SPP Syahriah Mei", date: "28 April 2024", amount: "- Rp 850.000", type: "Bayar" },
            { label: "Top-up dari Wali", date: "25 April 2024", amount: "+ Rp 2.000.000", type: "Topup" },
            { label: "Belanja Koperasi", date: "20 April 2024", amount: "- Rp 45.000", type: "Tarik" },
          ].map((t, i) => (
             <div key={i} className="px-10 py-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-6">
                   <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center",
                      t.amount.startsWith('+') ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                   )}>
                      <CreditCard size={22} />
                   </div>
                   <div>
                      <h5 className="text-base font-bold text-slate-900">{t.label}</h5>
                      <p className="text-xs text-slate-500 font-medium italic">{t.date}</p>
                   </div>
                </div>
                <p className={cn(
                   "font-mono font-bold text-sm",
                   t.amount.startsWith('+') ? "text-emerald-600" : "text-slate-900"
                )}>{t.amount}</p>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Login() {
  const [role, setRole] = useState<'admin' | 'wali'>('wali');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, role: userRole } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    if (user) {
      if (userRole === 'admin') navigate('/admin');
      else navigate('/dashboard');
    }
  }, [user, userRole, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Bypass for demo if keys are still placeholders or empty
    const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
    const isPlaceholder = !supabaseUrl || supabaseUrl === "" || supabaseUrl === "YOUR_SUPABASE_URL";
    
    if (isPlaceholder) {
      console.log("Demo mode: Supabase keys not found. Simulating login...");
      // Simulate real auth delay
      await new Promise(r => setTimeout(r, 1000));
      
      if (email === 'admin@roudhlatululum.com' && password === 'admin123') {
        // We can't actually sign in via Supabase, but we can tell the user how to Proceed
        setError("Supabase belum dikoneksikan. Gunakan tombol 'Preview Dashboard' di bawah untuk melihat interface tanpa database nyata.");
        setLoading(false);
        return;
      }
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      showToast(error.message, 'error');
    } else {
      showToast("Selamat datang kembali!", 'success');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-secondary/5 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200 border border-slate-100">
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center gap-2 mb-8">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <BookMarked size={28} />
              </div>
              <div className="text-left">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">ROUDHLATUL ULUM</h2>
                <p className="text-xs text-primary font-bold tracking-[0.2em] uppercase">Portal Digital</p>
              </div>
            </Link>
            <h3 className="text-2xl font-bold text-slate-900">Selamat Datang</h3>
            <p className="text-slate-500 text-sm mt-2">Masuk untuk mengelola data pesantren Anda.</p>
          </div>

          {!((import.meta as any).env.VITE_SUPABASE_URL) && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex flex-col gap-2">
              <div className="flex items-center gap-2 text-amber-700 text-xs font-bold uppercase tracking-wider">
                <AlertCircle size={14} /> Database Belum Aktif
              </div>
              <p className="text-[11px] text-amber-600 font-medium">Klik tombol di bawah untuk demo UI.</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => navigate('/admin')}
                  className="flex-1 py-2 bg-amber-600 text-white rounded-lg text-[10px] font-bold"
                >
                  Demo Admin
                </button>
                <button 
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-bold"
                >
                  Demo Wali
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-medium">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 px-1">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@contoh.com"
                required
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between px-1">
                <label className="text-sm font-bold text-slate-700">Password</label>
                <a href="#" className="text-xs font-bold text-primary hover:underline">Lupa?</a>
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all"
              />
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-5 bg-primary text-white rounded-2xl font-bold text-lg hover:brightness-110 shadow-xl shadow-primary/20 transition-all hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0"
            >
              {loading ? <Loader2 className="animate-spin" size={24} /> : 'Masuk Sekarang'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400 font-medium italic">
              *Gunakan akun Super Admin yang telah Anda buat di Supabase Dashboard.
            </p>
          </div>

          <p className="text-center text-slate-500 text-sm mt-8">
            Belum punya akun? <a href="#" className="font-bold text-primary hover:underline">Daftar Wali Santri</a>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function DashboardLayout({ children, role }: { children: React.ReactNode, role: 'admin' | 'wali' }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const { signOut, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const adminMenu = [
    { icon: <LayoutDashboard size={20} />, label: "Dashboard", path: "/admin" },
    { icon: <Users size={20} />, label: "Data Santri", path: "/admin/santri" },
    { icon: <Clock size={20} />, label: "Input Absensi", path: "/admin/absensi" },
    { icon: <BookOpen size={20} />, label: "Input Tahfidz", path: "/admin/tahfidz" },
    { icon: <GraduationCap size={20} />, label: "Kurikulum", path: "/admin/kurikulum" },
    { icon: <FileText size={20} />, label: "Ijazah Digital", path: "/admin/ijazah" },
    { icon: <BookMarked size={20} />, label: "Rekap Nilai", path: "/admin/nilai" },
    { icon: <CreditCard size={20} />, label: "Pembayaran", path: "/admin/pembayaran" },
  ];

  const waliMenu = [
    { icon: <LayoutDashboard size={20} />, label: "Dashboard", path: "/dashboard" },
    { icon: <UserCircle size={20} />, label: "Profil Santri", path: "/dashboard/profil" },
    { icon: <BookOpen size={20} />, label: "Hafalan & Nilai", path: "/dashboard/nilai" },
    { icon: <FileText size={20} />, label: "Ijazah & Sertifikat", path: "/dashboard/ijazah" },
    { icon: <Clock size={20} />, label: "Absensi", path: "/dashboard/absensi" },
    { icon: <CreditCard size={20} />, label: "Keuangan", path: "/dashboard/keuangan" },
  ];

  const menu = role === 'admin' ? adminMenu : waliMenu;

  const handleSignOut = async () => {
    await signOut();
    showToast("Anda telah keluar dari sistem.", "info");
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        "bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-40 fixed lg:static h-full",
        isSidebarOpen ? "w-72" : "w-20 -translate-x-full lg:translate-x-0"
      )}>
        <div className="p-8 flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-2xl flex-shrink-0 flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <BookMarked size={28} />
          </div>
          {isSidebarOpen && (
            <div className="overflow-hidden">
              <h2 className="font-bold text-slate-900 whitespace-nowrap leading-tight">ROUDHLATUL<br/>ULUM</h2>
              <p className="text-[10px] text-primary font-bold tracking-widest uppercase">Portal v1.0</p>
            </div>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {menu.map((item, i) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={i} 
                to={item.path}
                className={cn(
                  "flex items-center gap-4 px-5 py-4 rounded-2xl transition-all group",
                  isActive ? "bg-primary/5 text-primary shadow-sm ring-1 ring-primary/10" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <div className={cn("transition-transform group-hover:scale-110", isActive && "text-primary")}>
                  {item.icon}
                </div>
                {isSidebarOpen && <span className={cn("font-bold text-sm", isActive && "text-slate-900")}>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all font-bold text-sm"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 h-24 px-8 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-3 text-slate-500 hover:bg-slate-50 rounded-2xl lg:hidden">
              <Menu size={24} />
            </button>
            <h3 className="font-bold text-slate-800 text-lg hidden sm:block font-serif">
              {location.pathname.includes('ijazah') ? 'Ijazah Digital' : 'Dashboard Utama'}
            </h3>
          </div>

          <div className="flex items-center gap-8">
            <div className="hidden md:flex bg-slate-100 p-1.5 rounded-2xl max-w-xs w-full ring-1 ring-slate-200">
              <input 
                type="text" 
                placeholder="Cari data..." 
                className="bg-transparent px-4 py-2 text-sm focus:outline-none w-full"
              />
            </div>
            <div className="flex items-center gap-6">
              <button className="relative p-3 text-slate-500 hover:bg-slate-50 rounded-2xl">
                <Bell size={22} />
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
              </button>
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-900 leading-none">
                    {user?.user_metadata?.full_name || (role === 'admin' ? 'Super Admin' : 'Wali Santri')}
                  </p>
                  <p className="text-[11px] text-primary uppercase font-bold tracking-wider mt-1">
                    {user?.email}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-primary/10 overflow-hidden ring-2 ring-primary/5 shadow-inner">
                  <img src={`https://i.pravatar.cc/100?u=${user?.id}`} alt="Avatar" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Area */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
          {children}
        </div>
      </main>
    </div>
  );
}

function AdminDashboard() {
  const { user } = useAuth();
  const displayName = user?.user_metadata?.full_name || "Super Admin";

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Yth. {displayName}</h2>
          <p className="text-slate-500 text-lg mt-1">Anda memiliki <span className="text-primary font-bold">12 tugas</span> yang menunggu pemeriksaan hari ini.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all">
            Filter Laporan
          </button>
          <button className="px-8 py-4 bg-primary text-white rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-primary/20 hover:brightness-110 transition-all">
            <PlusCircle size={24} /> Input Data Baru
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: "Total Santri", val: "1,248", change: "+12.5%", icon: <Users size={28} />, color: "bg-blue-600", desc: "Santri Aktif TA 25/26" },
          { label: "Kehadiran", val: "94.8%", change: "+2.1%", icon: <Clock size={28} />, color: "bg-emerald-600", desc: "Rata-rata hari ini" },
          { label: "Pemasaran SPP", val: "Rp 1.2M", change: "85%", icon: <CreditCard size={28} />, color: "bg-amber-600", desc: "Tercapai dari target" },
          { label: "Khatam Qur'an", val: "18", change: "+4", icon: <Star size={28} />, color: "bg-purple-600", desc: "Santri baru huffadz" },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
             <div className={cn("absolute -top-10 -right-10 w-32 h-32 opacity-5 rounded-full transition-transform group-hover:scale-150", stat.color)} />
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg transition-transform group-hover:scale-110", stat.color)}>
              {stat.icon}
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <div className="flex items-baseline gap-3">
              <h4 className="text-3xl font-bold text-slate-900">{stat.val}</h4>
              <span className="text-sm font-bold text-emerald-500">{stat.change}</span>
            </div>
            <p className="text-xs text-slate-500 mt-2 font-medium">{stat.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-slate-900 text-xl">Aktifitas Santri Terkini</h3>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold">Semua</button>
              <button className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold">Penting</button>
            </div>
          </div>
          <div className="divide-y divide-slate-50">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="px-8 py-6 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden ring-4 ring-white shadow-sm transition-transform group-hover:rotate-3">
                    <img src={`https://i.pravatar.cc/100?img=${i + 30}`} alt="Santri" />
                  </div>
                  <div>
                    <h5 className="text-base font-bold text-slate-900">Abdullah Malik Al-Ghazali</h5>
                    <p className="text-sm text-slate-500">Kelas VII-B • Tahfidz Juz 15</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full uppercase tracking-wider">Hadir</span>
                  <p className="text-[11px] text-slate-400 mt-2 font-bold uppercase tracking-widest">10 Menit Lalu</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
          <h3 className="text-2xl font-bold mb-8 relative z-10 flex items-center gap-3">
            Agenda Pesantren <Calendar size={24} className="text-primary" />
          </h3>
          <div className="space-y-8 relative z-10">
            {[
              { day: "Sab", date: "09", event: "Sholat Subuh Berjamaah", col: "text-amber-400" },
              { day: "Min", date: "10", event: "Halaqah Tahfidz Pagi", col: "text-emerald-400" },
              { day: "Sen", date: "11", event: "KBM Sekolah Formal", col: "text-indigo-400" },
              { day: "Sel", date: "12", event: "Kajian Kitab Kuning", col: "text-red-400" },
            ].map((item, i) => (
              <div key={i} className="flex gap-6 group/item">
                <div className="text-center w-14 group-hover/item:scale-110 transition-transform">
                  <p className="text-xs font-bold text-white/50 uppercase tracking-widest">{item.day}</p>
                  <p className="text-3xl font-serif leading-none mt-1">{item.date}</p>
                </div>
                <div className="flex-1 py-1">
                  <h5 className="text-base font-bold mb-1">{item.event}</h5>
                  <span className={cn("text-[10px] font-bold uppercase tracking-widest", item.col)}>04:30 WIB</span>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-12 py-5 bg-white/5 border border-white/10 rounded-2xl font-bold hover:bg-white/10 transition-all text-sm uppercase tracking-widest">
            Lihat Kalender Akadmik
          </button>
        </div>
      </div>
    </div>
  );
}

function WaliDashboard() {
  return (
    <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-700">
      <div className="bg-primary/5 p-10 rounded-[3rem] border border-primary/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
          <div className="flex items-center gap-8">
            <div className="w-24 h-24 rounded-[2rem] bg-white p-1.5 shadow-2xl rotate-3">
              <img src="https://i.pravatar.cc/200?img=12" alt="Anak" className="w-full h-full object-cover rounded-[1.8rem]" />
            </div>
            <div>
              <p className="text-primary font-bold text-sm tracking-widest uppercase mb-1">Status Santri</p>
              <h2 className="text-4xl font-serif text-slate-900 leading-tight">M. Yusuf Al-Fatih</h2>
              <p className="text-slate-600 font-medium">Kelas VII-B • <span className="font-bold text-emerald-600 text-sm">HADIR HARI INI</span></p>
            </div>
          </div>
          <div className="flex gap-4">
            <Link to="/dashboard/ijazah" className="p-4 bg-white rounded-2xl shadow-sm text-slate-600 hover:text-primary transition-all border border-slate-100">
              <FileText size={24} />
            </Link>
            <button className="px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 hover:brightness-110 transition-all flex items-center gap-3">
              Kirim Infaq <CreditCard size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Quick Report */}
        <div className="md:col-span-2 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { label: "Presensi", val: "98.5%", status: "Sangat Baik", icon: <Clock size={24} />, color: "bg-blue-600" },
              { label: "Hafalan", val: "12.5 Juz", status: "On Target", icon: <BookMarked size={24} />, color: "bg-emerald-600" },
              { label: "Uang Saku", val: "Rp 125k", status: "Saldo Cukup", icon: <CreditCard size={24} />, color: "bg-amber-500" },
            ].map((card, i) => (
              <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative group overflow-hidden">
                <div className={cn("inline-flex p-4 rounded-2xl text-white mb-6 shadow-md transition-transform group-hover:scale-110", card.color)}>
                  {card.icon}
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{card.label}</p>
                <h4 className="text-2xl font-bold text-slate-900">{card.val}</h4>
                <p className={cn("text-[10px] font-bold mt-2 uppercase tracking-widest", card.color.replace('bg-', 'text-'))}>{card.status}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-bold text-slate-900 text-xl font-serif">Perkembangan Hafalan</h3>
              <button className="text-xs font-bold text-primary px-4 py-2 bg-white border border-primary/20 rounded-xl">Lihat Semua</button>
            </div>
            <div className="p-10">
              <div className="space-y-6">
                {[
                  { surah: "Ibrahim", ayat: "1-52", date: "4 Mei 2024", status: "Sangat Lancar", note: "Makhraj diperbaiki" },
                  { surah: "Ar-Ra'd", ayat: "1-43", date: "2 Mei 2024", status: "Sedang", note: "Perlu murojaah ulang" },
                  { surah: "Yusuf", ayat: "1-111", date: "28 April 2024", status: "Sangat Lancar", note: "Tartil sangat baik" },
                ].map((log, i) => (
                  <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] hover:bg-slate-100/80 transition-all group border border-transparent hover:border-slate-200">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:rotate-6 transition-transform ring-1 ring-slate-100">
                        <BookOpen size={24} />
                      </div>
                      <div>
                        <h5 className="text-lg font-bold text-slate-900">Surah {log.surah}</h5>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-widest bg-slate-200/50 px-2 py-0.5 rounded mt-1 inline-block">Ayat {log.ayat}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={cn(
                        "text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest",
                        log.status === 'Sangat Lancar' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                      )}>
                        {log.status}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-2 italic font-medium">"{log.note}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <div className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
              <CreditCard className="text-primary" size={24} /> SPP & Infaq
            </h3>
            <div className="space-y-6">
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mb-2">Tagihan Mei 2026</p>
                <div className="flex items-center justify-between">
                  <h4 className="text-2xl font-bold">Rp 1.500.000</h4>
                  <span className="text-[10px] font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded">Belum Lunas</span>
                </div>
              </div>
              <button className="w-full py-5 bg-primary text-white rounded-2xl font-bold hover:brightness-110 transition-all shadow-xl shadow-primary/20">
                Bayar Sekarang
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[3rem] border border-slate-100 p-8 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-8 flex items-center justify-between">
              Informasi Terbaru <Bell size={18} className="text-primary" />
            </h3>
            <div className="space-y-6">
              {[
                { date: "15 Mei", event: "Pengambilan Rapor Semester", time: "08:00 - 12:00" },
                { date: "20 Mei", event: "Wisuda Tahfidz Semester", time: "Auditorium RU" },
                { date: "01 Jun", event: "Libur Akhir Tahun Ajaran", time: "14 Hari" },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer group">
                  <div className="text-center min-w-[50px]">
                    <p className="text-sm font-bold text-primary group-hover:scale-110 transition-transform">{item.date.split(' ')[0]}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{item.date.split(' ')[1]}</p>
                  </div>
                  <div className="h-full w-px bg-slate-100" />
                  <div>
                    <h5 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{item.event}</h5>
                    <p className="text-[11px] text-slate-500 mt-1">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AbsensiManagement() {
  const [selectedClass, setSelectedClass] = useState("VII-B");
  const { showToast } = useToast();
  const students = [
    { id: 1, name: "Abdullah Malik", status: "Hadir" },
    { id: 2, name: "M. Yusuf Al-Fatih", status: "Hadir" },
    { id: 3, name: "Zaid Bin Harithah", status: "Izin" },
    { id: 4, name: "Fatima Az-Zahra", status: "Hadir" },
  ];

  const handleSave = () => {
    showToast(`Absensi kelas ${selectedClass} berhasil disimpan ke database.`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Input Absensi Harian</h2>
          <p className="text-slate-500 italic">Silakan tandai kehadiran santri untuk hari ini.</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
          <input type="date" className="bg-transparent px-4 py-2 text-sm font-bold focus:outline-none" defaultValue={new Date().toISOString().split('T')[0]} />
          <select 
            value={selectedClass} 
            onChange={(e) => setSelectedClass(e.target.value)}
            className="bg-slate-50 px-4 py-2 rounded-xl text-sm font-bold focus:outline-none border-none"
          >
            <option value="VII-A">Kelas VII-A</option>
            <option value="VII-B">Kelas VII-B</option>
            <option value="VIII-A">Kelas VIII-A</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-[11px] font-bold uppercase tracking-widest">
                <th className="px-8 py-5 text-center w-20">No</th>
                <th className="px-8 py-5">Nama Santri</th>
                <th className="px-8 py-5 text-center">Status Kehadiran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {students.map((s, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6 text-center font-bold text-slate-400">{i+1}</td>
                  <td className="px-8 py-6 font-bold text-slate-900">{s.name}</td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center gap-2">
                       {['Hadir', 'Izin', 'Sakit', 'Alpa'].map((status) => (
                         <button 
                           key={status}
                           className={cn(
                             "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                             s.status === status 
                              ? (status === 'Hadir' ? "bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-200" 
                               : status === 'Izin' ? "bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-200"
                               : status === 'Sakit' ? "bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-200"
                               : "bg-red-500 text-white border-red-500 shadow-lg shadow-red-200")
                              : "bg-white text-slate-400 border-slate-100 hover:border-slate-300"
                           )}
                         >
                           {status}
                         </button>
                       ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-8 bg-slate-50/50 border-t border-slate-100 text-right">
           <button 
             onClick={handleSave}
             className="px-10 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 hover:brightness-110 transition-all"
           >
             Simpan Absensi
           </button>
        </div>
      </div>
    </div>
  );
}

function TahfidzManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const { showToast } = useToast();

  const students = [
    { name: "Abdullah Malik", nis: "2024001", class: "VII-A" },
    { name: "M. Yusuf Al-Fatih", nis: "2024002", class: "VII-B" },
    { name: "Fatima Az-Zahra", nis: "2024004", class: "VIII-A" },
  ];

  const handleSubmit = () => {
    showToast(`Data setoran hafalan ${selectedStudent.name} berhasil disimpan.`);
    setSelectedStudent(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Input Hafalan Santri</h2>
          <p className="text-slate-500 italic">Cari santri untuk memulai input setoran hafalan.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
             <div className="relative mb-6">
                <input 
                  type="text" 
                  placeholder="Cari Santri..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10"
                />
                <Users size={20} className="absolute left-4 top-4 text-slate-400" />
             </div>
             <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {students.map((s, i) => (
                  <button 
                    key={i} 
                    onClick={() => setSelectedStudent(s)}
                    className={cn(
                      "w-full flex items-center gap-4 p-4 rounded-2xl transition-all border text-left",
                      selectedStudent?.nis === s.nis ? "bg-primary/5 border-primary shadow-sm" : "bg-white border-transparent hover:bg-slate-50"
                    )}
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden">
                       <img src={`https://i.pravatar.cc/100?u=${s.nis}`} alt={s.name} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{s.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{s.class}</p>
                    </div>
                  </button>
                ))}
             </div>
           </div>
        </div>

        <div className="lg:col-span-2">
           {selectedStudent ? (
             <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
                <div className="flex items-center gap-6 pb-8 border-b border-slate-50">
                   <div className="w-20 h-20 rounded-[1.5rem] bg-slate-100 overflow-hidden shadow-lg">
                      <img src={`https://i.pravatar.cc/100?u=${selectedStudent.nis}`} alt={selectedStudent.name} />
                   </div>
                   <div>
                      <h3 className="text-2xl font-bold text-slate-900">{selectedStudent.name}</h3>
                      <p className="text-primary font-bold text-sm tracking-widest uppercase">{selectedStudent.class} • NIS: {selectedStudent.nis}</p>
                   </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Nama Surah</label>
                      <input type="text" placeholder="Contoh: Al-Baqarah" className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-primary/10 transition-all outline-none" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Ayat</label>
                      <input type="text" placeholder="Contoh: 1 - 20" className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-primary/10 transition-all outline-none" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Tingkat Kelancaran</label>
                      <select className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-primary/10 transition-all outline-none font-bold text-slate-700">
                         <option>Sangat Lancar</option>
                         <option>Lancar</option>
                         <option>Sedang</option>
                         <option>Kurang</option>
                      </select>
                   </div>
                   <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Jenis Setoran</label>
                      <div className="flex gap-2">
                         <button className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold text-sm">Ziyadah</button>
                         <button className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm">Murojaah</button>
                      </div>
                   </div>
                </div>

                <div className="space-y-4">
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Catatan Ustadz</label>
                   <textarea rows={3} placeholder="Tulis catatan perkembangan di sini..." className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-primary/10 transition-all outline-none" />
                </div>

                <button 
                  onClick={handleSubmit}
                  className="w-full py-5 bg-primary text-white rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 hover:brightness-110 transition-all flex items-center justify-center gap-3"
                >
                   Submit Hafalan Sekarang <BookOpen size={20} />
                </button>
             </div>
           ) : (
             <div className="h-full flex flex-col items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded-[3rem] p-12 text-center text-slate-400">
                <Users size={64} className="mb-6 opacity-20" />
                <h3 className="text-xl font-bold mb-2">Belum Ada Santri Terpilih</h3>
                <p className="text-sm max-w-xs mx-auto">Silakan pilih salah satu santri di sebelah kiri untuk mulai menginput data hafalan.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

// --- Protected Route Helper ---
function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode, requiredRole?: UserRole }) {
  const { user, role, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-4 border-slate-100 border-t-primary rounded-full animate-spin" />
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Menyiapkan Portal...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          
          {/* Admin Protected Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <AdminDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/santri" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <SantriManagement />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/absensi" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <AbsensiManagement />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/tahfidz" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <TahfidzManagement />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/kurikulum" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <KurikulumManagement />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/ijazah" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <IjazahLayout isAdmin />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/nilai" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <NilaiManagement />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/pembayaran" element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout role="admin">
                <KeuanganAdmin />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Wali Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute requiredRole="wali">
              <DashboardLayout role="wali">
                <WaliDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/profil" element={
            <ProtectedRoute requiredRole="wali">
              <DashboardLayout role="wali">
                <ProfilSantri />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard/nilai" element={
            <ProtectedRoute requiredRole="wali">
              <DashboardLayout role="wali">
                <HafalanNilai />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard/ijazah" element={
            <ProtectedRoute requiredRole="wali">
              <DashboardLayout role="wali">
                <IjazahLayout />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/absensi" element={
            <ProtectedRoute requiredRole="wali">
              <DashboardLayout role="wali">
                <AbsensiView />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/keuangan" element={
            <ProtectedRoute requiredRole="wali">
              <DashboardLayout role="wali">
                <KeuanganWali />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
    </ToastProvider>
  );
}
