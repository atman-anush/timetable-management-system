import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, MessageSquare, Repeat, Clock, BookOpen, User, GraduationCap } from 'lucide-react';
import api from '../../services/api';
import TimetableSlot3D from '../ui/TimetableSlot3D';

interface TimetableSlot {
  _id: string;
  day: string;
  period: number;
  subject: { shortName: string; name: string; type: string } | null;
  staff: { name: string } | null;
  classId?: { year: string; department: string };
  isBreak: boolean;
  breakName: string | null;
}

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

const PERIODS = [
  { id: 'S1', time: '08:30 - 09:20', p: 1 },
  { id: 'S2', time: '09:20 - 10:10', p: 2 },
  { id: 'S3', time: '10:10 - 11:00', p: 3 },
  { id: 'BREAK', time: '11:00 - 11:10', p: -1 },
  { id: 'S4', time: '11:10 - 12:00', p: 4 },
  { id: 'S5', time: '12:00 - 12:50', p: 5 },
  { id: 'LUNCH', time: '12:50 - 01:25', p: -2 },
  { id: 'S6', time: '01:25 - 02:15', p: 6 },
  { id: 'S7', time: '02:15 - 03:05', p: 7 },
  { id: 'BREAK', time: '03:05 - 03:15', p: -3 },
  { id: 'S8', time: '03:15 - 04:05', p: 8 },
];

export default function TimetableGrid({ classId, staffId }: { classId?: string; staffId?: string }) {
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlotInfo, setSelectedSlotInfo] = useState<{ slot: TimetableSlot; col: any } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const queryParams = new URLSearchParams();
        if (classId) queryParams.append('classId', classId);
        if (staffId) queryParams.append('staffId', staffId);
        
        const res = await api.get(`/timetables?${queryParams.toString()}`);
        setTimetable(res.data);
      } catch (err) {
        console.error('Failed to fetch timetable:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, [classId, staffId]);

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-slate-700 animate-spin" />
        <span className="text-xs font-medium text-slate-400 tracking-wider uppercase">Loading academic matrix...</span>
      </div>
    );
  }

  const slotMap: Record<string, Record<number, TimetableSlot>> = {};
  DAYS.forEach(day => { slotMap[day] = {}; });
  timetable.forEach(slot => {
    if (slotMap[slot.day]) {
      slotMap[slot.day][slot.period] = slot;
    }
  });

  return (
    <div className="w-full overflow-x-auto bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/90 p-3 sm:p-4">
      <div className="min-w-[1040px]">
        {/* Header Row */}
        <div className="grid grid-cols-[90px_repeat(3,1fr)_46px_repeat(2,1fr)_46px_repeat(2,1fr)_46px_1fr] border-b border-slate-200 pb-2 mb-2">
          <div className="p-2 font-bold text-xs uppercase tracking-wider flex items-center justify-center text-slate-400">
            DAY
          </div>
          {PERIODS.map((p, idx) => (
            <div key={idx} className="p-2 text-center flex flex-col items-center justify-center">
              <span className={`font-semibold tracking-wider ${p.p < 0 ? 'text-[10px] text-slate-400' : 'text-xs text-slate-800'}`}>
                {p.id}
              </span>
              {p.time && (
                <span className="text-[10px] text-slate-400 font-normal mt-0.5 whitespace-nowrap">
                  {p.time}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Body Rows */}
        <div className="space-y-2">
          {DAYS.map((day, dayIdx) => (
            <motion.div 
              key={day} 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: dayIdx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-[90px_repeat(3,1fr)_46px_repeat(2,1fr)_46px_repeat(2,1fr)_46px_1fr] items-center rounded-xl hover:bg-slate-50/70 transition-all p-1"
            >
              {/* Day Label with 3D Pill Badge */}
              <div className="flex items-center justify-center py-3">
                <span className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs tracking-widest shadow-sm hover:scale-105 transition-transform duration-200 cursor-default">
                  {day}
                </span>
              </div>
              
              {PERIODS.map((col, idx) => {
                // Architectural Break & Lunch Pillars
                if (col.p === -1 || col.p === -3) {
                  return (
                    <div key={idx} className="h-full flex items-center justify-center py-2 px-1">
                      <div className="h-full w-full rounded-lg bg-slate-100/80 border border-dashed border-slate-200 flex items-center justify-center transition-colors hover:bg-slate-200/60">
                        <span className="text-[9px] font-bold tracking-widest text-slate-400 rotate-180" style={{ writingMode: 'vertical-rl' }}>
                          BREAK
                        </span>
                      </div>
                    </div>
                  );
                }
                if (col.p === -2) {
                  return (
                    <div key={idx} className="h-full flex items-center justify-center py-2 px-1">
                      <div className="h-full w-full rounded-lg bg-slate-100/90 border border-dashed border-slate-200 flex items-center justify-center transition-colors hover:bg-slate-200/60">
                        <span className="text-[9px] font-bold tracking-widest text-slate-500 rotate-180" style={{ writingMode: 'vertical-rl' }}>
                          LUNCH
                        </span>
                      </div>
                    </div>
                  );
                }

                const slot = slotMap[day]?.[col.p];
                
                if (!slot) {
                  return (
                    <div key={idx} className="h-full min-h-[64px] m-1 rounded-xl border border-dashed border-slate-200/60 flex items-center justify-center text-slate-300 text-xs font-light">
                      —
                    </div>
                  );
                }

                return (
                  <TimetableSlot3D
                    key={idx}
                    slot={slot}
                    col={col}
                    staffId={staffId}
                    onClick={() => setSelectedSlotInfo({ slot, col })}
                  />
                );
              })}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interactive Slot Detail Modal */}
      <AnimatePresence>
        {selectedSlotInfo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Academic Period Details
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    {selectedSlotInfo.slot.day} • {selectedSlotInfo.col.id} ({selectedSlotInfo.col.time})
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedSlotInfo(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-5 h-5 text-slate-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Subject</p>
                      <h4 className="text-base font-bold text-slate-900 leading-snug">
                        {selectedSlotInfo.slot.subject?.name || selectedSlotInfo.slot.subject?.shortName || 'Unassigned'}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-800 text-[10px] font-bold rounded">
                          {selectedSlotInfo.slot.subject?.shortName}
                        </span>
                        <span className="text-xs text-slate-500 font-medium capitalize">
                          {selectedSlotInfo.slot.subject?.type?.toLowerCase() || 'Theory'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <User className="w-4 h-4 text-slate-600" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Faculty</span>
                    </div>
                    <p className="font-bold text-slate-900 text-sm truncate">
                      {selectedSlotInfo.slot.staff?.name || 'Unassigned'}
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <GraduationCap className="w-4 h-4 text-slate-600" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Class</span>
                    </div>
                    <p className="font-bold text-slate-900 text-sm truncate">
                      {selectedSlotInfo.slot.classId ? `${selectedSlotInfo.slot.classId.year} ${selectedSlotInfo.slot.classId.department}` : 'CSBS Class'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <button
                    onClick={() => {
                      setSelectedSlotInfo(null);
                      navigate('/messages');
                    }}
                    className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Message Faculty
                  </button>
                  <button
                    onClick={() => {
                      setSelectedSlotInfo(null);
                      navigate('/substitutions');
                    }}
                    className="flex-1 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <Repeat className="w-4 h-4" />
                    Request Substitution
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
