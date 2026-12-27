import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import { useSocketStore } from '../stores/socketStore';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BookOpen, Users, RefreshCw, FileText, Bell, MessageSquare, Megaphone, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Card3D from '../components/ui/Card3D';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }
};

export default function DashboardRep() {
  const { user } = useAuthStore();
  const { socket } = useSocketStore();
  const navigate = useNavigate();
  const [repClass, setRepClass] = useState<any>(null);
  const [todayTimetable, setTodayTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (user?.role === 'CLASS_REPRESENTATIVE') {
          const [timetablesRes, notifRes] = await Promise.all([
            api.get('/timetables'),
            api.get('/notifications')
          ]);
          
          setNotifications(notifRes.data.filter((n: any) => !n.isRead));
          const allTimetables = timetablesRes.data;
          
          if (allTimetables.length > 0) {
            const firstSlot = allTimetables[0];
            if (firstSlot.classId) {
              setRepClass(firstSlot.classId);
            }
          }

          const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
          const today = days[new Date().getDay()];
          const currentDay = today === 'SUN' || today === 'SAT' ? 'MON' : today;
          
          const filtered = allTimetables.filter((t: any) => t.day === currentDay && !t.isBreak);
          filtered.sort((a: any, b: any) => a.period - b.period);
          setTodayTimetable(filtered);
        }
      } catch (err) {
        console.error('Failed to load rep dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  useEffect(() => {
    if (socket) {
      socket.on('new_notification', (data) => {
        setNotifications((prev) => [data, ...prev]);
      });

      return () => {
        socket.off('new_notification');
      };
    }
  }, [socket]);

  const stats = [
    { label: 'Total Subjects Today', value: todayTimetable.length.toString(), desc: 'View schedule →', icon: BookOpen, path: '/my-timetable' },
    { label: 'Total Students', value: '62', desc: 'Directory →', icon: Users, path: '/class-students' },
    { label: 'Substitutions This Week', value: '0', desc: 'Manage →', icon: RefreshCw, path: '/substitutions' },
    { label: 'Leave Requests', value: '0', desc: 'Review →', icon: FileText, path: '/leaves' },
  ];

  const quickActions = [
    { label: 'My Timetable', icon: BookOpen, path: '/my-timetable' },
    { label: 'Request Substitution', icon: RefreshCw, path: '/substitutions' },
    { label: 'Apply Leave', icon: FileText, path: '/leaves' },
    { label: 'Send Message', icon: MessageSquare, path: '/messages' },
  ];

  const formatPeriodTime = (period: number) => {
    const times: Record<number, string> = {
      1: '08:30 - 09:20',
      2: '09:20 - 10:10',
      3: '10:10 - 11:00',
      4: '11:10 - 12:00',
      5: '12:00 - 12:50',
      6: '01:25 - 02:15',
      7: '02:15 - 03:05',
      8: '03:15 - 04:05',
    };
    return times[period] || '';
  };

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="visible" 
      className="space-y-8 max-w-[1400px] mx-auto pb-10"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex items-start justify-between bg-transparent">
        <div>
          <h1 className="text-[32px] font-bold text-slate-900 leading-tight tracking-tight">
            Good Morning, {user?.name || 'First Year Rep'}
          </h1>
          <p className="text-slate-500 font-medium mt-1">Here's your class overview for today.</p>
        </div>
        <div className="hidden md:block border-l-2 border-slate-200 pl-6 py-1">
          <p className="text-slate-600 italic max-w-[200px] text-sm font-medium">
            "A well-informed class builds a better tomorrow."
          </p>
        </div>
      </motion.div>

      <div className="flex flex-col xl:flex-row gap-8">
        
        {/* Left Column Area (65%) */}
        <div className="flex-1 space-y-8 min-w-0">
          
          {/* 3D Elevated Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <Link key={i} to={stat.path} className="block group">
                  <Card3D depth={20} className="rounded-[20px] h-full">
                    <div className="p-5 rounded-[20px] bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-md flex items-center justify-between group-hover:border-slate-300 group-hover:shadow-lg transition-all h-full">
                      <div className="p-3.5 rounded-xl bg-slate-100 text-slate-800 shadow-sm border border-slate-200/40 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 stroke-[1.75]" />
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider max-w-[80px] leading-tight mb-1">{stat.label}</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{stat.value}</h3>
                        <p className="text-[10px] text-slate-500 font-medium mt-1 group-hover:text-blue-600 transition-colors">{stat.desc}</p>
                      </div>
                    </div>
                  </Card3D>
                </Link>
              );
            })}
          </motion.div>

          {/* Today's Timetable Area */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white">
              <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900">
                Today's Timetable
              </h2>
              <Link to="/my-timetable">
                <Button className="text-xs bg-slate-900 text-white hover:bg-slate-800 border-0 rounded-lg shadow-sm font-bold h-8 px-4">
                  View Full Timetable →
                </Button>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-700 font-semibold text-xs uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 whitespace-nowrap">Time</th>
                    <th className="px-6 py-3.5">Subject</th>
                    <th className="px-6 py-3.5">Faculty</th>
                    <th className="px-6 py-3.5">Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-400 font-medium">Loading schedule...</td>
                    </tr>
                  ) : todayTimetable.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-400 font-medium">No classes scheduled for today!</td>
                    </tr>
                  ) : (
                    todayTimetable.map((slot, i) => (
                      <tr 
                        key={i} 
                        onClick={() => navigate('/my-timetable')}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      >
                        <td className="px-6 py-4 font-medium text-slate-900 group-hover:text-blue-600 transition-colors whitespace-nowrap">{formatPeriodTime(slot.period)}</td>
                        <td className="px-6 py-4 text-slate-700 font-medium">{slot.subject?.name || slot.subject?.shortName}</td>
                        <td className="px-6 py-4 text-slate-500">{slot.staff?.name || '-'}</td>
                        <td className="px-6 py-4 text-slate-500">{repClass?.classroom || 'TBA'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* My Class Info */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
              <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900">
                  My Class Overview
                </h2>
                <Link to="/my-class" className="text-xs font-bold text-slate-600 hover:text-slate-900">
                  Dashboard →
                </Link>
              </div>
              <div className="p-6 space-y-3">
                <Link to="/my-timetable" className="flex items-center justify-between pb-3 border-b border-slate-200/60 hover:bg-slate-50 p-2 rounded-lg transition-colors">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-slate-700" />
                    <span className="font-bold text-slate-900 text-sm">Year</span>
                  </div>
                  <span className="font-medium text-slate-600 text-sm">{repClass?.year || '1st'} Year</span>
                </Link>
                
                <Link to="/class-students" className="flex items-center justify-between pb-3 border-b border-slate-200/60 hover:bg-slate-50 p-2 rounded-lg transition-colors">
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-slate-700" />
                    <span className="font-bold text-slate-900 text-sm">Total Students</span>
                  </div>
                  <span className="font-medium text-slate-600 text-sm">62 Students →</span>
                </Link>

                <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 p-2">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-slate-700" />
                    <span className="font-bold text-slate-900 text-sm">Sections</span>
                  </div>
                  <span className="font-medium text-slate-600 text-sm">1</span>
                </div>

                <div className="flex items-center justify-between p-2">
                  <div className="flex items-center gap-3">
                    <GraduationCap className="w-4 h-4 text-slate-700" />
                    <span className="font-bold text-slate-900 text-sm">My Role</span>
                  </div>
                  <span className="font-medium text-slate-600 text-sm">Class Representative</span>
                </div>
              </div>
            </div>

            {/* Announcements */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
              <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900">
                  Important Announcements
                </h2>
                <Link to="/notifications" className="text-xs font-bold text-slate-600 hover:text-slate-900 hover:underline">
                  View All
                </Link>
              </div>
              <Link to="/notifications" className="flex-1 p-6 flex flex-col items-center justify-center text-center hover:bg-slate-50/60 transition-colors cursor-pointer group">
                <Megaphone className="w-10 h-10 text-slate-400 group-hover:text-slate-900 group-hover:scale-110 mb-3 transition-all" />
                <p className="text-slate-900 font-bold text-sm">No announcements at the moment</p>
                <p className="text-xs text-slate-500 font-medium mt-1">Stay tuned for updates!</p>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Sidebar Area (35%) */}
        <div className="w-full xl:w-[320px] 2xl:w-[380px] shrink-0 space-y-6">
          
          {/* Calendar Widget */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Calendar</h2>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <ChevronLeft className="w-4 h-4 text-slate-600 cursor-pointer hover:text-slate-900" />
                <span className="font-bold text-slate-900 text-sm">September 2026</span>
                <ChevronRight className="w-4 h-4 text-slate-600 cursor-pointer hover:text-slate-900" />
              </div>
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                  <div key={d} className="text-[10px] font-bold text-slate-400">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-y-3 text-center text-sm">
                <div className="text-slate-300">30</div>
                <div className="text-slate-300">31</div>
                {[...Array(30)].map((_, i) => (
                  <div 
                    key={i} 
                    onClick={() => navigate('/my-timetable')}
                    className={`font-medium cursor-pointer transition-colors ${i + 1 === 18 ? 'bg-slate-900 text-white rounded-md flex items-center justify-center w-7 h-7 mx-auto shadow-sm' : 'text-slate-800 hover:bg-slate-200/60 rounded flex items-center justify-center w-7 h-7 mx-auto'}`}
                  >
                    {i + 1}
                  </div>
                ))}
                <div className="text-slate-300">1</div>
                <div className="text-slate-300">2</div>
                <div className="text-slate-300">3</div>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white">
              <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900">
                Notifications
              </h2>
              <Link to="/notifications" className="text-xs font-bold text-slate-600 hover:text-slate-900 hover:underline">
                View All
              </Link>
            </div>
            <Link to="/notifications" className="p-8 flex flex-col items-center text-center hover:bg-slate-50/60 transition-colors cursor-pointer group">
              <Bell className="w-10 h-10 text-slate-400 group-hover:scale-110 group-hover:text-slate-900 mb-3 stroke-[1.5] transition-all" />
              {notifications.length > 0 ? (
                <>
                  <p className="text-slate-900 font-bold text-lg">{notifications.length}</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">New Notifications</p>
                </>
              ) : (
                <>
                  <p className="text-slate-900 font-bold text-sm">No new notifications</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">You're all caught up!</p>
                </>
              )}
            </Link>
          </div>
          
          {/* Quick Links Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900">
                Quick Links
              </h2>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3 bg-slate-50">
              {quickActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <Link key={i} to={action.path} className="group">
                    <Card className="border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md transition-all cursor-pointer rounded-xl h-full flex flex-col active:scale-[0.98]">
                      <CardContent className="p-4 flex flex-row items-center gap-3">
                        <Icon className="w-5 h-5 text-slate-700 group-hover:text-blue-600 transition-colors" />
                        <span className="text-xs font-bold text-slate-900 flex-1">{action.label}</span>
                        <span className="text-slate-400 group-hover:text-slate-900 group-hover:translate-x-1 font-bold text-xs transition-all">→</span>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
}
