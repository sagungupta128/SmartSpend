import { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B20]/55 p-4 backdrop-blur-sm">
      <div
        className={`animate-fade-up w-full ${maxWidth} rounded-2xl border border-[#E3DDE7] bg-white/95 p-6 shadow-2xl backdrop-blur-md dark:border-[#304248] dark:bg-[#1C2B30]/95`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#332B39] dark:text-[#F2EDE4]">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#766E79] transition hover:bg-[#E2D9E8] hover:text-[#332B39] dark:text-[#A9B8B6] dark:hover:bg-[#304248] dark:hover:text-[#F2EDE4]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
