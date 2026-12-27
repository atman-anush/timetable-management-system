import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import TimetableGrid from '../components/common/TimetableGrid';
import { CalendarDays } from 'lucide-react';
import api from '../services/api';

export default function MyTimetable() {
  const { user } = useAuthStore();
  const [repClassId, setRepClassId] = useState<string | null>(null);

  const isStudentOrRep = user?.role === 'CLASS_REPRESENTATIVE' || user?.role === 'STUDENT';

  useEffect(() => {
    if (isStudentOrRep) {
      // Find which class this student/rep belongs to
      api.get('/timetables').then(res => {
        const timetables = res.data;
        const uniqueClasses = Array.from(new Set(timetables.map((t: any) => t.classId?._id)))
          .map(id => timetables.find((t: any) => t.classId?._id === id)?.classId)
          .filter(Boolean) as any[];
        
        // Match year from user name (e.g. "2nd Year Rep") or fallback to "2nd"
        const yearMatch = user?.name ? user.name.split(' ')[0] : '2nd';
        const foundClass = uniqueClasses.find(c => c.year === yearMatch) || uniqueClasses[0];
        if (foundClass) {
          setRepClassId(foundClass._id);
        }
      });
    }
  }, [user, isStudentOrRep]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1200px] mx-auto pb-10">
      {/* Banner */}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r shadow-lg border ${isStudentOrRep ? 'from-slate-900 via-slate-800 to-slate-900 border-slate-200' : 'from-slate-900 via-slate-800 to-slate-900 border-slate-200'}`}>
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent mix-blend-overlay"></div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-slate-900 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

        <div className="relative z-10 p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md border border-white/10 shadow-inner">
              <CalendarDays className="w-8 h-8 text-slate-300" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">
                My Timetable
              </h1>
              <p className="text-slate-300 font-medium mt-1 text-sm sm:text-base">
                Welcome, {user?.name || 'User'}. Here is your academic schedule.
              </p>
            </div>
          </div>
          
          <div className="bg-black/20 px-4 py-2 rounded-lg backdrop-blur-sm border border-white/5 text-right hidden sm:block shadow-inner">
            <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest leading-tight">
              {isStudentOrRep ? 'Class Portal' : 'Staff Portal'}
            </p>
            <p className="text-sm font-bold text-slate-300">
              CSBS Department
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-2">
          Weekly Allocation
        </h2>
        
        {/* Render grid conditionally based on role */}
        {isStudentOrRep ? (
          repClassId ? <TimetableGrid classId={repClassId} /> : <div className="p-8 text-center text-slate-500 font-medium">Locating your class schedule...</div>
        ) : (
          <TimetableGrid staffId={user?.id} />
        )}
      </div>
    </div>
  );
}
