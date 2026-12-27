import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '../components/ui/card';
import { Users, BookOpen, Clock, FileText, ChevronRight } from 'lucide-react';
import { STUDENT_DATA } from '../data/studentsData';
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

export default function MyClassDashboard() {
  const studentsCount = STUDENT_DATA['2nd'].length;

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="visible" 
      className="space-y-8 max-w-[1200px] mx-auto pb-10"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-[32px] font-bold text-slate-900 leading-tight tracking-tight">
          My Class Dashboard
        </h1>
        <p className="text-slate-500 font-medium mt-1">Overview of 2nd Year CSBS.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/class-students" className="block group focus:outline-none">
          <Card3D depth={20} className="rounded-2xl transition-transform duration-200 group-hover:scale-[1.02]">
            <div className="p-6 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-md group-hover:border-slate-300 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-slate-100 text-slate-800 rounded-xl shadow-sm border border-slate-200/40 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <Users className="w-6 h-6 stroke-[1.75]" />
                </div>
              </div>
              <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-wider">Total Students</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">{studentsCount}</h3>
              <p className="text-[11px] text-slate-400 group-hover:text-slate-700 font-semibold mt-2">View directory →</p>
            </div>
          </Card3D>
        </Link>

        <Link to="/my-timetable" className="block group focus:outline-none">
          <Card3D depth={20} className="rounded-2xl transition-transform duration-200 group-hover:scale-[1.02]">
            <div className="p-6 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-md group-hover:border-slate-300 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-slate-100 text-slate-800 rounded-xl shadow-sm border border-slate-200/40 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <BookOpen className="w-6 h-6 stroke-[1.75]" />
                </div>
              </div>
              <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-wider">Today's Classes</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">4</h3>
              <p className="text-[11px] text-slate-400 group-hover:text-slate-700 font-semibold mt-2">View schedule →</p>
            </div>
          </Card3D>
        </Link>

        <Link to="/my-timetable" className="block group focus:outline-none">
          <Card3D depth={20} className="rounded-2xl transition-transform duration-200 group-hover:scale-[1.02]">
            <div className="p-6 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-md group-hover:border-slate-300 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-slate-100 text-slate-800 rounded-xl shadow-sm border border-slate-200/40 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <Clock className="w-6 h-6 stroke-[1.75]" />
                </div>
              </div>
              <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-wider">Overall Attendance</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">94%</h3>
              <p className="text-[11px] text-slate-400 group-hover:text-slate-700 font-semibold mt-2">View attendance →</p>
            </div>
          </Card3D>
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900 mb-6">
            Quick Links
          </h2>
          <div className="space-y-3">
            <Link to="/class-students" className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-900 rounded-lg">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">View Class List</h3>
                  <p className="text-xs font-medium text-slate-500">Full student directory</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link to="/my-timetable" className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-900 rounded-lg">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Class Timetable</h3>
                  <p className="text-xs font-medium text-slate-500">View schedule</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link to="/leaves" className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-900 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Leave Requests</h3>
                  <p className="text-xs font-medium text-slate-500">Manage your leaves</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2 border-l-4 border-slate-900 pl-3 text-slate-900">
              Recent Announcements
            </h2>
            <Link to="/notifications" className="text-xs text-slate-500 hover:text-slate-900 font-semibold transition-colors">
              View All →
            </Link>
          </div>
          <Link to="/notifications" className="flex flex-col items-center justify-center text-center py-8 group cursor-pointer">
            <div className="w-16 h-16 bg-slate-50 group-hover:bg-slate-100 rounded-full flex items-center justify-center mb-4 transition-colors">
              <FileText className="w-8 h-8 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </div>
            <p className="font-bold text-slate-900">No recent announcements</p>
            <p className="text-sm text-slate-500">Announcements for your class will appear here.</p>
            <span className="text-xs text-slate-400 group-hover:text-slate-700 font-semibold mt-3 transition-colors">Go to Notifications Board →</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
