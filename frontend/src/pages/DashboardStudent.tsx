import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import { useSocketStore } from '../stores/socketStore';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BookOpen, Calendar, CheckSquare, FileText, Bell, MessageSquare, ChevronLeft, ChevronRight, Upload, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STUDENT_DATA } from '../data/studentsData';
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

export default function DashboardStudent() {
  const { user } = useAuthStore();
  const { socket } = useSocketStore();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showODModal, setShowODModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [events, setEvents] = useState<any[]>([]);

  // OD Form State
  const [odForm, setOdForm] = useState({ eventName: '', type: 'Technical', date: '', image: null as File | null });
  // Leave Form State
  const [leaveForm, setLeaveForm] = useState({ reason: '', startDate: '', endDate: '' });

  const assignedFaculty = (() => {
    if (!user || !user.username) return 'Assigned Faculty';
    const rollNo = parseInt(user.username.slice(-3), 10);
    if (isNaN(rollNo)) return 'Manojiya'; // Default fallback
    if (rollNo >= 1 && rollNo <= 20) return 'Manojiya';
    if (rollNo >= 21 && rollNo <= 40) return 'Anitha G';
    return 'Kumaresan E';
  })();

  // Find real student name from hardcoded data
  const realName = (() => {
    if (!user || !user.username) return 'Student';
    const studentInfo = STUDENT_DATA['2nd'].find(s => s.rollNo.toUpperCase() === user.username.toUpperCase());
    if (studentInfo) return studentInfo.name;
    return user.name || 'Student'; // Fallback to DB name if not in 2nd year list
  })();

  useEffect(() => {
    // In a real app we'd fetch actual student data
    setLoading(false);
  }, []);

  const handleApplyOD = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/leave', {
        date: odForm.date,
        reason: `[OD Application - ${odForm.type}] ${odForm.eventName}`,
        proofImage: ''
      });
      alert('OD Application submitted successfully!');
      setShowODModal(false);
      setOdForm({ eventName: '', type: 'Technical', date: '', image: null });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit OD application.');
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/leave', {
        date: leaveForm.startDate,
        reason: `Leave: ${leaveForm.reason} (${leaveForm.startDate} to ${leaveForm.endDate})`,
        proofImage: ''
      });
      alert('Leave Application submitted to Faculty Mentor and HOD!');
      setShowLeaveModal(false);
      setLeaveForm({ reason: '', startDate: '', endDate: '' });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit leave application.');
    }
  };

  const stats = [
    { label: 'Overall Attendance', value: '0%', icon: CheckSquare, path: '/my-timetable' },
    { label: 'Upcoming Events', value: events.length.toString(), icon: Calendar, path: '/notifications' },
    { label: 'Pending Leaves', value: '0', icon: FileText, path: '/leaves' },
    { label: 'Approved ODs', value: '0', icon: BookOpen, path: '/leaves' },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 max-w-[1400px] mx-auto pb-10 relative"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex items-start justify-between bg-transparent">
        <div>
          <h1 className="text-[32px] font-bold text-slate-900 leading-tight tracking-tight">
            Welcome back, {realName}
          </h1>
          <p className="text-slate-500 font-medium mt-1">Here's your academic overview.</p>
        </div>
      </motion.div>

      <div className="flex flex-col xl:flex-row gap-8">
        {/* Left Column Area */}
        <div className="flex-1 space-y-8 min-w-0">

          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <Link to={stat.path} key={i} className="block group focus:outline-none">
                  <Card3D depth={20} className="rounded-[20px] transition-transform duration-200 group-hover:scale-[1.02]">
                    <div className="p-5 rounded-[20px] bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-md flex items-center justify-between group-hover:border-slate-300 transition-colors">
                      <div className="p-3.5 rounded-xl bg-slate-100 text-slate-800 shadow-sm border border-slate-200/40 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                        <Icon className="w-6 h-6 stroke-[1.75]" />
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider max-w-[80px] leading-tight mb-1">{stat.label}</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{stat.value}</h3>
                        <span className="text-[10px] text-slate-400 group-hover:text-slate-700 font-semibold mt-1">View details →</span>
                      </div>
                    </div>
                  </Card3D>
                </Link>
              );
            })}
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Quick Actions (OD / Leave) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center text-center space-y-6">
              <h2 className="text-xl font-bold text-slate-900">Applications</h2>
              <div className="w-full grid gap-4">
                <Button onClick={() => setShowLeaveModal(true)} className="w-full bg-slate-900 hover:bg-slate-800 text-white py-6 rounded-xl font-bold text-lg shadow-sm">
                  Apply for Leave
                </Button>
                <Button onClick={() => setShowODModal(true)} className="w-full bg-slate-50 border-2 border-slate-900 text-slate-900 hover:bg-slate-100 py-6 rounded-xl font-bold text-lg">
                  Apply for On-Duty (OD)
                </Button>
              </div>
            </div>

            {/* Events List */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
              <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900">
                  Upcoming Events &amp; Guest Lectures
                </h2>
                <Link to="/notifications" className="text-xs text-slate-500 hover:text-slate-900 font-semibold transition-colors">
                  View All →
                </Link>
              </div>
              <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
                {events.length === 0 ? (
                  <Link to="/notifications" className="group flex flex-col items-center justify-center cursor-pointer">
                    <Calendar className="w-10 h-10 text-slate-400 group-hover:text-slate-700 transition-colors mb-3" />
                    <p className="text-slate-900 font-bold text-sm">No events scheduled</p>
                    <p className="text-xs text-slate-400 group-hover:text-slate-600 mt-1">Check notifications →</p>
                  </Link>
                ) : (
                  events.map(ev => (
                    <Link to="/notifications" key={ev._id} className="w-full bg-white p-3 rounded-lg shadow-sm border border-slate-200 mb-2 text-left hover:border-slate-300 transition-colors block">
                      <p className="font-bold text-slate-900">{ev.title}</p>
                      <p className="text-xs text-slate-600">{new Date(ev.date).toLocaleDateString()}</p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar Area */}
        <div className="w-full xl:w-[320px] 2xl:w-[380px] shrink-0 space-y-6">
          {/* Profile Overview */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
            <div className="w-20 h-20 bg-slate-900 text-white rounded-full mx-auto flex items-center justify-center text-2xl font-bold mb-4 shadow-md">
              {user?.name?.substring(0, 2).toUpperCase() || 'ST'}
            </div>
            <h2 className="text-xl font-bold text-slate-900">{realName}</h2>
            <p className="text-sm font-semibold text-slate-600 mb-2">B.Tech CSBS</p>
            <p className="text-xs text-gray-500 mb-4">{user?.username}</p>

            <Link to="/messages" className="block bg-slate-50 hover:bg-slate-100 p-4 rounded-xl border border-slate-200 mt-4 transition-colors group">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Assigned Faculty / Advisor</p>
              <div className="flex items-center gap-3 justify-center">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                  {assignedFaculty.charAt(0)}
                </div>
                <p className="font-bold text-slate-900">{assignedFaculty}</p>
                <span className="text-xs text-slate-400 group-hover:text-slate-800 font-semibold transition-colors">✉ Message</span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* OD Modal */}
      {showODModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] p-8 w-full max-w-md shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowODModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-black text-slate-900 mb-6">Apply On-Duty</h2>
            <form onSubmit={handleApplyOD} className="space-y-4">
              <div>
                <label className="text-sm font-bold text-slate-600">Event Name</label>
                <input required type="text" className="w-full mt-1 p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-slate-900" value={odForm.eventName} onChange={e => setOdForm({ ...odForm, eventName: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-600">Event Type</label>
                  <select className="w-full mt-1 p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-slate-900" value={odForm.type} onChange={e => setOdForm({ ...odForm, type: e.target.value })}>
                    <option>Technical</option>
                    <option>Non-Technical</option>
                    <option>Sports</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-600">Date</label>
                  <input required min={new Date().toISOString().split('T')[0]} type="date" className="w-full mt-1 p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-slate-900" value={odForm.date} onChange={e => setOdForm({ ...odForm, date: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-600">Poster / Proof (Image)</label>
                <div className="mt-1 border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-slate-600 cursor-pointer hover:bg-slate-50">
                  <Upload className="w-6 h-6 mb-2" />
                  <span className="text-xs font-bold">Click to upload image</span>
                  <input type="file" accept="image/*" className="hidden" />
                </div>
              </div>
              <Button type="submit" className="w-full py-4 text-sm font-bold rounded-xl mt-4 bg-slate-900 text-white hover:bg-slate-800">Submit to HOD</Button>
            </form>
          </div>
        </div>
      )}

      {/* Leave Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] p-8 w-full max-w-md shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowLeaveModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-black text-slate-900 mb-6">Apply Leave</h2>
            <form onSubmit={handleApplyLeave} className="space-y-4">
              <div>
                <label className="text-sm font-bold text-slate-600">Valid Reason</label>
                <textarea required rows={3} className="w-full mt-1 p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-slate-900" placeholder="Why are you taking leave?" value={leaveForm.reason} onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-600">Start Date</label>
                  <input required min={new Date().toISOString().split('T')[0]} type="date" className="w-full mt-1 p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-slate-900" value={leaveForm.startDate} onChange={e => setLeaveForm({ ...leaveForm, startDate: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-bold text-slate-600">End Date</label>
                  <input required min={leaveForm.startDate || new Date().toISOString().split('T')[0]} type="date" className="w-full mt-1 p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-slate-900" value={leaveForm.endDate} onChange={e => setLeaveForm({ ...leaveForm, endDate: e.target.value })} />
                </div>
              </div>
              <p className="text-xs text-center text-[#d93838] font-semibold mt-2">Note: Will be sent to your assigned Faculty Mentor <b>({assignedFaculty})</b> first.</p>
              <Button type="submit" className="w-full py-4 text-sm font-bold rounded-xl mt-4 bg-slate-900 text-white hover:bg-slate-800">Submit Leave</Button>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
