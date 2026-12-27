import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import api from '../services/api';
import { ClipboardList, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function Attendance() {
  const { user } = useAuthStore();
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [myTimetables, setMyTimetables] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);

  // Form State
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [date, setDate] = useState('');
  const [presentCount, setPresentCount] = useState<number>(0);
  const [absentCount, setAbsentCount] = useState<number>(0);
  const [absentRollNos, setAbsentRollNos] = useState('');

  const fetchData = async () => {
    try {
      const [attRes, timeRes, clsRes] = await Promise.all([
        api.get('/attendance'),
        api.get(`/timetables?staffId=${user?.id}`),
        api.get('/timetables/classes')
      ]);
      setAttendanceLogs(attRes.data);
      setMyTimetables(timeRes.data);
      setClasses(clsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/attendance', {
        classId: selectedClass,
        timetableSlot: selectedSlot,
        date,
        presentCount,
        absentCount,
        absentRollNos: absentRollNos.split(',').map(s => s.trim()).filter(Boolean)
      });
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1200px] mx-auto pb-10">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-50 rounded-full text-slate-600">
            <ClipboardList className="w-8 h-8 stroke-[1.5]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Attendance Log</h1>
            <p className="text-slate-500 font-medium mt-1">Track student attendance daily</p>
          </div>
        </div>
        {user?.role !== 'HOD' && (
          <Button 
            onClick={() => setShowModal(true)}
            className="bg-slate-900 text-white hover:bg-slate-800 font-bold shadow-md h-10 px-6"
          >
            Mark Attendance
          </Button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-800"></span>
            Recent Attendance Records
          </h2>
        </div>
        <div className="p-6">
          {attendanceLogs.length === 0 ? (
            <p className="text-center text-slate-500 py-10 font-bold">No attendance records found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {attendanceLogs.map((log) => (
                <div key={log._id} className="border border-slate-200 rounded-xl p-5 shadow-sm bg-[#ffffff]">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-slate-900">{log.classId?.year} Year - {log.classId?.department}</h3>
                      <p className="text-sm font-medium text-slate-600">{new Date(log.date).toDateString()}</p>
                    </div>
                    {log.absentCount > 10 ? (
                      <AlertTriangle className="w-6 h-6 text-slate-500" />
                    ) : (
                      <CheckCircle className="w-6 h-6 text-slate-500" />
                    )}
                  </div>
                  
                  <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-500">Subject:</span>
                      <span className="font-bold text-slate-900">{log.timetableSlot?.subject?.name} (Period {log.timetableSlot?.period})</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-500">Present:</span>
                      <span className="font-bold text-slate-600">{log.presentCount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-500">Absent:</span>
                      <span className="font-bold text-slate-600">{log.absentCount}</span>
                    </div>
                  </div>
                  
                  {log.absentRollNos?.length > 0 && (
                    <div className="text-xs font-bold text-slate-500">
                      Absentees: <span className="text-slate-500">{log.absentRollNos.join(', ')}</span>
                    </div>
                  )}
                  
                  <div className="mt-4 pt-4 border-t border-slate-200 text-xs font-bold text-slate-900">
                    Marked by: {log.markedBy?.name}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Mark Attendance</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900">X</button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Class</label>
                <select required value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20">
                  <option value="">Select Class...</option>
                  {classes.map(c => <option key={c._id} value={c._id}>{c.year} Year - {c.department}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Timetable Slot</label>
                <select required value={selectedSlot} onChange={e => setSelectedSlot(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20">
                  <option value="">Select Slot...</option>
                  {myTimetables.filter(t => !t.isBreak).map(t => (
                    <option key={t._id} value={t._id}>{t.day} - Period {t.period}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Date</label>
                <input type="date" required value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-900 mb-2">Present Count</label>
                  <input type="number" min="0" required value={presentCount} onChange={e => setPresentCount(Number(e.target.value))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-900 mb-2">Absent Count</label>
                  <input type="number" min="0" required value={absentCount} onChange={e => setAbsentCount(Number(e.target.value))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Absent Roll Nos (comma separated)</label>
                <input type="text" value={absentRollNos} onChange={e => setAbsentRollNos(e.target.value)} placeholder="e.g. 101, 105" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
              </div>

              <div className="pt-4">
                <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold h-12 rounded-xl">Submit Attendance</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
