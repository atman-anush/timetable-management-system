import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TimetableSlot3DProps {
  slot: {
    _id: string;
    day: string;
    period: number;
    subject: { shortName: string; name: string; type: string } | null;
    staff: { name: string } | null;
    classId?: { year: string; department: string };
  };
  col: { id: string; time: string };
  staffId?: string;
  onClick?: () => void;
}

export default function TimetableSlot3D({ slot, col, staffId, onClick }: TimetableSlot3DProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Executive palette - Zero neon cyber green, zero violet/purple
  const getPalette = (type?: string) => {
    switch (type?.toUpperCase()) {
      case 'LAB':
        return {
          bg: 'bg-sky-50/90 hover:bg-sky-50',
          text: 'text-sky-950',
          border: 'border-sky-200',
          badge: 'bg-sky-100 text-sky-800 border-sky-300',
          indicator: 'bg-sky-600',
        };
      case 'PLACEMENT':
        return {
          bg: 'bg-amber-50/90 hover:bg-amber-50',
          text: 'text-amber-950',
          border: 'border-amber-200',
          badge: 'bg-amber-100 text-amber-800 border-amber-300',
          indicator: 'bg-amber-600',
        };
      case 'PROJECT':
        return {
          bg: 'bg-zinc-100/90 hover:bg-zinc-50',
          text: 'text-zinc-950',
          border: 'border-zinc-300',
          badge: 'bg-zinc-200 text-zinc-800 border-zinc-300',
          indicator: 'bg-zinc-600',
        };
      case 'COMM':
        return {
          bg: 'bg-blue-50/90 hover:bg-blue-50',
          text: 'text-blue-950',
          border: 'border-blue-200',
          badge: 'bg-blue-100 text-blue-800 border-blue-300',
          indicator: 'bg-blue-600',
        };
      case 'LIBRARY':
      case 'PT':
        return {
          bg: 'bg-stone-100/90 hover:bg-stone-50',
          text: 'text-stone-900',
          border: 'border-stone-200',
          badge: 'bg-stone-200 text-stone-700 border-stone-300',
          indicator: 'bg-stone-500',
        };
      default:
        // Core Theory: Crisp Titanium Slate
        return {
          bg: 'bg-slate-50/95 hover:bg-white',
          text: 'text-slate-900',
          border: 'border-slate-200',
          badge: 'bg-slate-200 text-slate-800 border-slate-300',
          indicator: 'bg-slate-700',
        };
    }
  };

  const palette = getPalette(slot.subject?.type);

  return (
    <div style={{ perspective: '800px' }} className="h-full w-full p-1 relative">
      <motion.div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onClick}
        animate={{
          translateZ: isHovered ? 14 : 0,
          scale: isHovered ? 1.03 : 1,
          boxShadow: isHovered 
            ? '0 16px 25px -4px rgba(15, 23, 42, 0.15), 0 8px 10px -6px rgba(15, 23, 42, 0.1)' 
            : '0 1px 3px 0 rgba(15, 23, 42, 0.05)',
        }}
        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`h-full min-h-[64px] rounded-xl border ${palette.border} ${palette.bg} p-2 flex flex-col items-center justify-center text-center cursor-pointer relative transition-colors select-none z-10`}
      >
        {/* Subtle physical top specular highlight */}
        <div className="absolute inset-x-2 top-0 h-px bg-white/60 pointer-events-none" />

        {/* Indicator dot */}
        <span className={`w-1.5 h-1.5 rounded-full ${palette.indicator} absolute top-2 right-2 opacity-70`} />

        <span className={`font-bold text-[12px] leading-tight tracking-tight ${palette.text}`}>
          {slot.subject?.shortName || '—'}
        </span>

        {staffId && slot.classId ? (
          <span className="text-[10px] font-medium text-slate-500 mt-1 line-clamp-1">
            {slot.classId.year} {slot.classId.department}
          </span>
        ) : slot.staff?.name ? (
          <span className="text-[10px] font-medium text-slate-500 mt-1 line-clamp-1">
            {slot.staff.name.replace(/(Dr\.|Mr\.|Mrs\.|Ms\.)\s*/g, '')}
          </span>
        ) : null}

        {/* Floating 3D Tooltip */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 min-w-[210px] w-max max-w-[280px] bg-slate-950/95 backdrop-blur-xl border border-slate-800 text-white text-xs rounded-xl p-3.5 shadow-2xl z-50 pointer-events-none text-left"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${palette.badge}`}>
                  {col.id}
                </span>
                <span className="text-slate-400 text-[10px] font-medium">{col.time}</span>
              </div>

              <p className="font-semibold text-white text-[13px] leading-snug mb-2">
                {slot.subject?.name || slot.subject?.shortName}
              </p>

              <div className="space-y-1 text-[11px] text-slate-300">
                {slot.staff?.name && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-medium">Faculty:</span>
                    <span className="text-slate-200 font-semibold">{slot.staff.name}</span>
                  </div>
                )}
                {slot.classId && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-medium">Class:</span>
                    <span className="text-slate-200">{slot.classId.year} Year CSBS</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

