import { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useSocketStore } from '../../stores/socketStore';
import { format } from 'date-fns';
import { Bell, Search, ChevronDown, Menu, LogOut, Calendar, Clock, User, FileText, Repeat, UserCheck, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { STUDENT_DATA } from '../../data/studentsData';

export default function Header({ toggleSidebar, isScrolled = false }: { toggleSidebar: () => void; isScrolled?: boolean }) {
  const { user, logout } = useAuthStore();
  const socket = useSocketStore(s => s.socket);
  const [time, setTime] = useState(new Date());
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [staffList, setStaffList] = useState<any[]>([]);
  const navigate = useNavigate();

  // Find real student name from hardcoded data if student
  const realName = (() => {
    if (!user || !user.username) return user?.name || 'User';
    if (user.role === 'STUDENT' || user.role === 'CLASS_REPRESENTATIVE') {
      const studentInfo = STUDENT_DATA['2nd'].find(s => s.rollNo.toUpperCase() === user.username.toUpperCase());
      if (studentInfo) return studentInfo.name;
    }
    return user.name || 'User';
  })();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    // Fetch all users for search
    api.get('/users').then(res => setStaffList(res.data)).catch(console.error);
    
    // Ask for notification permission explicitly for the browser
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
    
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('new_notification', (data) => {
        setNotifications(prev => [data, ...prev]);
        
        // Play the provided notification mp3
        try {
          const audio = new Audio('/notification.mp3');
          
          if (data.type === 'substitution_request') {
            audio.onended = () => {
              const secondAudio = new Audio('/notification.mp3');
              secondAudio.play().catch(e => console.error(e));
            };
          }
          
          audio.play().catch(e => console.error('Audio play blocked by browser. User interaction needed:', e));
        } catch(e) {
          console.error('Audio initialization failed', e);
        }

        // Trigger browser notification if permission is granted
        if (Notification.permission === 'granted') {
          new Notification(data.title || 'New Notification', {
            body: data.content || data.message || 'You have a new update.',
            icon: '/logo.jpg'
          });
        }
      });
      return () => {
        socket.off('new_notification');
      };
    }
  }, [socket]);

  return (
    <header className={`h-20 px-6 sm:px-8 flex items-center justify-between transition-all duration-300 z-30 ${
      isScrolled 
        ? 'bg-white/95 backdrop-blur-2xl border-b border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.06)]' 
        : 'bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-none'
    }`}>
      <div className="flex items-center gap-6">
        <button onClick={toggleSidebar} className="lg:hidden text-slate-700 active:scale-95 transition-transform">
          <Menu className="w-6 h-6" />
        </button>
        <div className="hidden md:flex relative z-50">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search staff, class, subject or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
            className="w-[280px] focus:w-[400px] bg-slate-100/90 border border-slate-200 rounded-full pl-11 pr-4 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 focus:bg-white transition-all duration-300 ease-out shadow-inner"
          />
          
          {/* Search Dropdown */}
          <AnimatePresence>
            {isSearchFocused && searchQuery.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="absolute top-[calc(100%+10px)] left-0 w-[450px] bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
              >
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Search Results</p>
                  <span className="text-[10px] text-slate-400 font-mono">ESC to dismiss</span>
                </div>
                <div className="max-h-[380px] overflow-y-auto p-2">
                  
                  {/* Pages Search */}
                  {['Dashboard', 'My Timetable', 'Messages', 'Substitutions', 'Leaves', 'Attendance']
                    .filter(p => p.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(page => (
                      <div 
                        key={page}
                        onClick={() => navigate(page === 'Dashboard' ? '/' : `/${page.toLowerCase().replace(' ', '-')}`)}
                        className="p-3 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center gap-3 transition-colors active:scale-[0.99]"
                      >
                        <div className="p-2 bg-slate-100 text-slate-800 rounded-lg"><LayoutDashboard className="w-4 h-4"/></div>
                        <div className="text-xs font-bold text-slate-800">{page} Page</div>
                      </div>
                    ))}

                  {/* Staff Search */}
                  {staffList.filter(s => s.name?.toLowerCase().includes(searchQuery.toLowerCase()) && s._id !== user?.id)
                    .slice(0, 5)
                    .map(staff => (
                      <div 
                        key={staff._id}
                        onClick={() => navigate('/messages')}
                        className="p-3 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center gap-3 transition-colors border-t border-slate-100 active:scale-[0.99]"
                      >
                        <div className="w-8 h-8 bg-slate-100 text-slate-800 rounded-full flex items-center justify-center font-bold text-xs">
                          {staff.name?.substring(0,2).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">{staff.name}</div>
                          <div className="text-[10px] text-slate-400 capitalize">{staff.role?.toLowerCase()}</div>
                        </div>
                      </div>
                    ))}

                  {staffList.filter(s => s.name?.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && 
                   ['Dashboard', 'My Timetable', 'Messages', 'Substitutions', 'Leaves', 'Attendance'].filter(p => p.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                    <div className="p-6 text-center text-slate-400 font-medium text-xs">
                      No results found for "{searchQuery}"
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden sm:flex items-center gap-3 text-xs font-semibold text-slate-700">
          <div className="flex items-center gap-2 bg-slate-100/80 border border-slate-200/80 px-3.5 py-1.5 rounded-full transition-transform hover:scale-[1.02]">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            {format(time, 'EEE, d MMM yyyy')}
          </div>
          <div className="flex items-center gap-2 bg-slate-100/80 border border-slate-200/80 px-3.5 py-1.5 rounded-full transition-transform hover:scale-[1.02]">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            {format(time, 'hh:mm a')}
          </div>
        </div>

        <div 
          className="relative cursor-pointer p-1.5 rounded-xl hover:bg-slate-100 transition-colors group active:scale-90"
          onClick={() => navigate('/notifications')}
        >
          <Bell className="w-5 h-5 text-slate-600 group-hover:text-slate-900 group-hover:rotate-12 transition-all duration-200" />
          {notifications.length > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
          )}
        </div>

        <div className="relative">
          <div 
            className="flex items-center gap-3 pl-6 border-l border-slate-200 cursor-pointer select-none active:scale-95 transition-transform"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs shadow-sm ring-2 ring-slate-100">
              {realName.substring(0, 2).toUpperCase() || 'UN'}
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-bold text-slate-900 leading-tight">{realName}</div>
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{user?.role}</div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${showProfileMenu ? 'rotate-180 text-slate-700' : ''}`} />
          </div>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div 
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-48 bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-2xl shadow-xl py-2 z-50"
              >
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-bold transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
