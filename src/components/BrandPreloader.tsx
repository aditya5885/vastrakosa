import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'vastrakosa_preloader_seen';

export const BrandPreloader: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'lifting' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
    try {
      if (sessionStorage.getItem(SESSION_KEY) === '1') return 'done';
    } catch {
      // Ignore storage errors
    }
    return 'loading';
  });

  useEffect(() => {
    if (phase !== 'loading') return;

    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore
    }

    const start = performance.now();
    const duration = 550; // Crisp, ultra-fast 0.55s entrance
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase('lifting');
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'lifting') return;
    const timer = window.setTimeout(() => setPhase('done'), 460);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      aria-label="Loading Vastrakosa"
      role="status"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#2B0811] text-[#FAF6EE] transition-transform duration-[450ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === 'lifting' ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 46%, rgba(197,161,91,0.18) 0%, rgba(84,27,39,0.55) 42%, #24060D 100%)',
      }}
    >
      <div className="pointer-events-none absolute inset-5 sm:inset-8 border border-[#C5A15B]/20 rounded-2xl" />

      <div className="relative flex flex-col items-center text-center px-6">
        <div className="relative preloader-logo-pop">
          <img
            src="/vastrakosalogo.png"
            alt="Vastrakosa"
            fetchPriority="high"
            className="w-56 sm:w-68 md:w-72 h-auto object-contain rounded-2xl drop-shadow-[0_18px_50px_rgba(230,202,138,0.22)]"
          />
        </div>

        <div className="mt-7 w-52 sm:w-64 flex flex-col items-center gap-2">
          <div className="w-full h-[2px] rounded-full bg-[#C5A15B]/20 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C5A15B] via-[#F4E2B6] to-[#E6CA8A]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="font-serif text-xs tracking-[0.26em] text-[#E6CA8A]/80">
            {String(progress).padStart(2, '0')}%
          </span>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-transparent via-[#E6CA8A] to-transparent opacity-85" />
    </div>
  );
};

export default BrandPreloader;
