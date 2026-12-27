import { useState, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';

export default function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const location = useLocation();

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    const target = e.currentTarget;
    setIsScrolled(target.scrollTop > 10);
    const maxScroll = target.scrollHeight - target.clientHeight;
    if (maxScroll > 0) {
      setScrollProgress((target.scrollTop / maxScroll) * 100);
    } else {
      setScrollProgress(0);
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900 overflow-hidden relative selection:bg-slate-900 selection:text-white">
      {/* Subtle Architectural Micro-grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-50" />

      {/* Ambient Depth Lights - Pure executive slate & sapphire tints */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-64 w-80 h-80 bg-slate-200/40 rounded-full blur-3xl pointer-events-none" />

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar isOpen={isSidebarOpen} />

      <div className="flex flex-col flex-1 w-full overflow-hidden relative z-10">
        {/* Cinematic Precision Scroll Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-100/40 z-50 overflow-hidden pointer-events-none">
          <div
            className="h-full bg-gradient-to-r from-blue-600 via-slate-900 to-blue-500 transition-all duration-150 ease-out shadow-[0_0_8px_rgba(37,99,235,0.5)]"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} isScrolled={isScrolled} />

        <main
          ref={mainRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10 scroll-smooth custom-scrollbar relative"
        >
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="w-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
