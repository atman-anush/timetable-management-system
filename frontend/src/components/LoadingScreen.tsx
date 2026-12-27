export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f8fafc]">
      <style>{`
        .loader-container {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .loader-square {
          width: 14px;
          height: 14px;
          border-radius: 3px;
          animation: pulseFade 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        .sq-1 {
          background-color: #0f172a;
          animation-delay: 0s;
        }

        .sq-2 {
          background-color: #2563eb;
          animation-delay: 0.15s;
        }

        .sq-3 {
          background-color: #94a3b8;
          animation-delay: 0.3s;
        }

        @keyframes pulseFade {
          0%, 100% {
            transform: scale(0.85);
            opacity: 0.4;
          }
          50% {
            transform: scale(1.15);
            opacity: 1;
          }
        }
      `}</style>
      
      <div className="loader-container">
        <div className="loader-square sq-1"></div>
        <div className="loader-square sq-2"></div>
        <div className="loader-square sq-3"></div>
      </div>
      <span className="mt-4 text-[11px] font-semibold text-slate-400 tracking-wider uppercase">Loading System</span>
    </div>
  );
}
