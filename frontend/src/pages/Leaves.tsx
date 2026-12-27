import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useSocketStore } from '../stores/socketStore';
import api from '../services/api';
import { Calendar, Check, X, FileText, User, UserX } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function Leaves() {
  const { user } = useAuthStore();
  const { socket } = useSocketStore();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Form State
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [proofImage, setProofImage] = useState('');

  const fetchData = async () => {
    try {
      const res = await api.get('/leave');
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  useEffect(() => {
    if (socket) {
      const handleNotif = (notif: any) => {
        if (notif.type.includes('leave')) {
          fetchData();
        }
      };
      socket.on('new_notification', handleNotif);
      return () => {
        socket.off('new_notification', handleNotif);
      };
    }
  }, [socket]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !reason) return;
    try {
      await api.post('/leave', { date, reason, proofImage });
      setShowModal(false);
      setDate('');
      setReason('');
      setProofImage('');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAction = async (id: string, status: 'Approved' | 'Declined') => {
    try {
      setProcessingId(id);

      // Attempt PATCH first, fallback to PUT
      let succeeded = false;
      try {
        await api.patch(`/leave/${id}`, { status });
        succeeded = true;
      } catch (patchErr) {
        try {
          await api.put(`/leave/${id}`, { status });
          succeeded = true;
        } catch (putErr) {
          console.error('Both PATCH and PUT failed:', putErr);
        }
      }

      if (succeeded) {
        setLeaves(prev => prev.map(l => l._id === id ? { ...l, status } : l));
      }
    } catch (err) {
      console.error('Failed to update leave status:', err);
    } finally {
      setProcessingId(null);
      fetchData();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1000px] mx-auto pb-10">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-50 rounded-full text-slate-600">
            <UserX className="w-8 h-8 stroke-[1.5]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
            <p className="text-slate-500 font-medium mt-1">Manage leave and absence requests</p>
          </div>
        </div>
        {user?.role !== 'HOD' && (
          <Button 
            onClick={() => setShowModal(true)}
            className="bg-slate-900 text-white hover:bg-slate-800 font-bold shadow-md h-10 px-6"
          >
            Apply for Leave
          </Button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
        <div className="p-5 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-800"></span>
            {user?.role === 'HOD' ? 'All Leave Requests' : 'My Leave Requests'}
          </h2>
        </div>
        
        <div className="p-6 overflow-y-auto hide-scrollbar flex-1 space-y-4">
          {leaves.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 py-20">
              <UserX className="w-16 h-16 mb-4 opacity-50" />
              <p className="font-bold text-slate-900 text-lg">No leave requests found.</p>
            </div>
          ) : (
            leaves.map(leave => (
              <div key={leave._id} className="border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow bg-white flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
                      {user?.role === 'HOD' && (
                        <>
                          <User className="w-5 h-5 text-slate-600" />
                          {leave.staff?.name}
                        </>
                      )}
                      {user?.role !== 'HOD' && (
                        <>
                          <Calendar className="w-5 h-5 text-slate-600" />
                          {new Date(leave.date).toDateString()}
                        </>
                      )}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                      leave.status === 'Pending' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      leave.status === 'Approved' ? 'bg-slate-900 text-white border border-slate-700 shadow-sm' : 
                      'bg-red-100 text-red-800 border border-red-300'
                    }`}>
                      {leave.status}
                    </span>
                  </div>
                  
                  {user?.role === 'HOD' && (
                    <div className="text-sm font-bold text-slate-600 flex items-center gap-2">
                      <Calendar className="w-4 h-4"/> Requested for: {new Date(leave.date).toDateString()}
                    </div>
                  )}

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <p className="text-sm font-medium text-slate-900 italic">"{leave.reason}"</p>
                  </div>
                  {leave.proofImage && (
                    <div className="mt-2">
                      <p className="text-[10px] font-bold text-slate-600 uppercase mb-1">Attached Proof:</p>
                      <img src={leave.proofImage} alt="Proof" className="h-20 w-auto rounded border border-slate-200 shadow-sm cursor-pointer hover:opacity-90" onClick={() => window.open(leave.proofImage, '_blank')} />
                    </div>
                  )}
                </div>

                {user?.role === 'HOD' && leave.status === 'Pending' && (
                  <div className="flex flex-row md:flex-col gap-2 w-full md:w-32 shrink-0">
                    <Button 
                      onClick={() => handleAction(leave._id, 'Approved')} 
                      disabled={processingId === leave._id}
                      size="sm" 
                      className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold h-10 shadow-sm active:scale-95 transition-all"
                    >
                      {processingId === leave._id ? (
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Check className="w-4 h-4 mr-1" /> Approve
                        </>
                      )}
                    </Button>
                    <Button 
                      onClick={() => handleAction(leave._id, 'Declined')} 
                      disabled={processingId === leave._id}
                      size="sm" 
                      variant="outline" 
                      className="flex-1 border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-300 font-bold h-10 active:scale-95 transition-all"
                    >
                      <X className="w-4 h-4 mr-1" /> Decline
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                  <FileText className="w-5 h-5 text-slate-600"/>
                </div>
                Apply for Leave
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900 hover:bg-white p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-white">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">Date <span className="text-slate-500">*</span></label>
                  <input 
                    type="date" 
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-slate-200 transition-all text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">Reason / Description <span className="text-slate-500">*</span></label>
                  <textarea 
                    required
                    rows={4}
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder="Please provide a valid reason or details..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-slate-200 transition-all resize-none text-slate-900"
                  />
                </div>

                {user?.role === 'STUDENT' || user?.role === 'CLASS_REPRESENTATIVE' ? (
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">OD Certificate / Proof Image (Optional)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800"
                    />
                    {proofImage && (
                      <div className="mt-3">
                        <img src={proofImage} alt="Preview" className="h-24 w-auto rounded-lg border border-slate-200 shadow-sm" />
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              <div className="pt-4 flex gap-4">
                <Button type="button" onClick={() => setShowModal(false)} variant="outline" className="flex-1 font-bold h-12 rounded-xl border-slate-200 hover:bg-slate-50 text-slate-600">Cancel</Button>
                <Button type="submit" className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold h-12 rounded-xl shadow-md hover:shadow-lg transition-all">Submit Request</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
