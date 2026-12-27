import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { 
  LayoutDashboard, 
  CalendarDays, 
  Users, 
  Repeat, 
  FileText, 
  Layers,
  Bell, 
  MessageSquare, 
  CheckSquare,
  BarChart3,
  Menu,
  LogOut,
  UserCheck,
  GraduationCap
} from 'lucide-react';

export default function Sidebar({ isOpen }: { isOpen: boolean }) {
  const { user, logout } = useAuthStore();

  const getNavItems = () => {
    switch (user?.role) {
      case 'HOD':
        return [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
          { label: 'My Timetable', icon: CalendarDays, path: '/my-timetable' },
          { label: 'Staff Timetables', icon: Users, path: '/staff-timetables' },
          { label: 'Substitutions', icon: Repeat, path: '/substitutions' },
          { label: 'Leave Requests', icon: FileText, path: '/leaves' },
          { label: 'Class Timetables', icon: Layers, path: '/class-timetables' },
          { label: 'Notifications', icon: Bell, path: '/notifications' },
          { label: 'Messages', icon: MessageSquare, path: '/messages' },
          { label: 'Attendance', icon: CheckSquare, path: '/attendance' },
          { label: 'Reports', icon: BarChart3, path: '/reports' },
        ];
      case 'STAFF':
        return [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
          { label: 'My Timetable', icon: CalendarDays, path: '/my-timetable' },
          { label: 'Substitutions', icon: Repeat, path: '/substitutions' },
          { label: 'Leave Requests', icon: FileText, path: '/leaves' },
          { label: 'Messages', icon: MessageSquare, path: '/messages' },
          { label: 'Reports', icon: BarChart3, path: '/reports' },
        ];
      case 'CLASS_REPRESENTATIVE':
        return [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
          { label: 'My Timetable', icon: CalendarDays, path: '/my-timetable' },
          { label: 'My Class', icon: GraduationCap, path: '/my-class' },
          { label: 'Class Students', icon: Users, path: '/class-students' },
          { label: 'Substitution Requests', icon: Repeat, path: '/substitutions' },
          { label: 'Leave Requests', icon: FileText, path: '/leaves' },
          { label: 'Messages', icon: MessageSquare, path: '/messages' },
        ];
      case 'STUDENT':
        return [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
          { label: 'My Timetable', icon: CalendarDays, path: '/my-timetable' },
          { label: 'My Class', icon: GraduationCap, path: '/my-class' },
          { label: 'Leave & OD', icon: FileText, path: '/leaves' },
          { label: 'Notifications', icon: Bell, path: '/notifications' },
          { label: 'Messages', icon: MessageSquare, path: '/messages' },
        ];
      default:
        return [];
    }
  };

  const getFooterText = () => {
    switch (user?.role) {
      case 'HOD':
        return ['DISCIPLINE', 'INNOVATION', 'OPPORTUNITY', 'SUCCESS'];
      case 'STAFF':
        return ['PLAN TODAY', 'TEACH TOMORROW', 'MAKE A DIFFERENCE'];
      case 'CLASS_REPRESENTATIVE':
        return ['LEARN', 'COORDINATE', 'GROW'];
      case 'STUDENT':
        return ['STUDY', 'ACHIEVE', 'SUCCEED'];
      default:
        return ['PLAN', 'COORDINATE', 'GROW'];
    }
  };

  const navItems = getNavItems();
  const footerLines = getFooterText();

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#090d16] text-slate-200 border-r border-slate-800/80 shadow-2xl transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex flex-col h-full bg-gradient-to-b from-white/[0.02] to-transparent">
        {/* Logo Area */}
        <div className="h-20 flex items-center justify-center border-b border-slate-800/80 px-4">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="College Logo" className="w-9 h-9 rounded-full object-cover shadow-sm border border-slate-700" />
            <span className="font-bold tracking-[0.15em] text-xs uppercase text-slate-200">
              {user?.role === 'HOD' ? 'HOD PANEL' : user?.role === 'STAFF' ? 'STAFF PORTAL' : user?.role === 'STUDENT' ? 'STUDENT' : 'CLASS REP'}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 mt-6 overflow-y-auto hide-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                `group relative flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide uppercase transition-all duration-200 active:scale-[0.98] ${
                  isActive 
                    ? 'bg-slate-850 text-white border border-slate-700/80 shadow-[0_4px_16px_rgba(0,0,0,0.35)]' 
                    : 'text-slate-400 hover:bg-slate-900/80 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2.5 bottom-2.5 w-1 bg-blue-500 rounded-r shadow-[0_0_8px_rgba(59,130,246,0.7)]" />
                  )}
                  <item.icon className={`w-4 h-4 stroke-[1.75] transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-blue-400' : 'group-hover:text-blue-400'}`} />
                  <span className="tracking-wider">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer Area */}
        <div className="p-6 mt-auto pb-8 border-t border-slate-800/80">
          <button 
            onClick={logout}
            className="group flex items-center gap-3 text-slate-400 hover:text-white mb-6 text-xs font-semibold uppercase tracking-wider transition-colors w-full active:scale-[0.98]"
          >
            <LogOut className="w-4 h-4 stroke-[1.75] transition-transform duration-200 group-hover:-translate-x-1 text-slate-400 group-hover:text-red-400" />
            <span>Logout</span>
          </button>
          
          <div className="h-px bg-slate-800 w-8 mb-4 rounded-full" />
          <div className="text-[9px] font-bold tracking-[0.2em] text-slate-500 space-y-1.5 uppercase">
            {footerLines.map(line => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
