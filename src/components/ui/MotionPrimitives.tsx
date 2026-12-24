import React, { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface KineticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  magnetic?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function KineticButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  magnetic = true,
  icon,
  children,
  className = '',
  onPointerMove,
  onPointerLeave,
  disabled,
  ...rest
}: KineticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [motionState, setMotionState] = useState({ x: 0, y: 0, rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (ref.current && e.pointerType === 'mouse' && !disabled) {
      const rect = ref.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      const dx = magnetic ? (px - 0.5) * 14 : 0;
      const dy = magnetic ? (py - 0.5) * 9 : 0;
      setMotionState({
        x: Math.max(-8, Math.min(8, dx)),
        y: Math.max(-5, Math.min(5, dy)),
        rx: magnetic ? (0.5 - py) * 9 : 0,
        ry: magnetic ? (px - 0.5) * 9 : 0,
        gx: px * 100,
        gy: py * 100,
        hovered: true,
      });
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    setMotionState({ x: 0, y: 0, rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
    onPointerLeave?.(e);
  };

  const sizeStyles =
    size === 'sm'
      ? 'px-4 py-2 text-xs'
      : size === 'lg'
        ? 'px-7 py-4 text-sm'
        : 'px-5 py-3 text-sm';

  const variantStyles =
    variant === 'primary'
      ? 'btn-3d-primary text-obsidian font-semibold border border-ember-bright/70'
      : variant === 'secondary'
        ? 'btn-3d-secondary text-bone border border-hairline hover:border-bone/70'
        : variant === 'outline'
          ? 'bg-obsidian/40 text-bone border border-hairline hover:border-ember hover:text-ember btn-3d-shell'
          : 'bg-transparent text-steel hover:text-bone border border-transparent';

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform: `perspective(600px) translate3d(${motionState.x}px, ${motionState.y}px, 0) rotateX(${motionState.rx}deg) rotateY(${motionState.ry}deg)`,
      }}
      className={`group btn-metallic inline-flex items-center justify-center gap-2 rounded font-sans uppercase tracking-[0.09em] whitespace-nowrap shrink-0 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-50 disabled:cursor-not-allowed ${sizeStyles} ${variantStyles} ${className}`}
      {...rest}
    >
      {/* Dynamic cursor-tracked specular flare */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: motionState.hovered ? 1 : 0,
          background:
            variant === 'primary'
              ? `radial-gradient(circle 90px at ${motionState.gx}% ${motionState.gy}%, rgba(255,255,255,0.34), transparent 72%)`
              : `radial-gradient(circle 100px at ${motionState.gx}% ${motionState.gy}%, rgba(255,90,31,0.28), transparent 72%)`,
        }}
      />
      {loading ? <Loader2 className="relative z-10 w-4 h-4 animate-spin" aria-hidden="true" /> : null}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      {icon && !loading ? (
        <span className="relative z-10 inline-flex items-center transition-transform duration-200 group-hover:translate-x-0.5">
          {icon}
        </span>
      ) : null}
    </button>
  );
}

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle: string;
}

export function SafeImage({ fallbackTitle, className = '', alt, src, ...rest }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-graphite via-charcoal to-obsidian border border-hairline text-center p-4 ${className}`}
      >
        <span className="font-display text-2xl uppercase tracking-wider text-bone/70">IRONVEIL</span>
        <span className="mt-1 text-xs uppercase tracking-widest text-steel">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}

interface TiltPedestalProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltPedestal({ children, className = '', maxTilt = 7 }: TiltPedestalProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ref.current || e.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
    });
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      style={{
        perspective: '1000px',
      }}
      className={className}
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full"
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,90,31,0.18), transparent 56%)`,
          }}
        />
      </div>
    </div>
  );
}

interface CinematicDividerProps {
  label?: string;
  accent?: 'ember' | 'lime';
}

export function CinematicDivider({ label, accent = 'ember' }: CinematicDividerProps) {
  const pulseColor = accent === 'lime' ? 'via-lime/90' : 'via-ember/90';
  return (
    <div className="relative h-[1px] w-full bg-hairline overflow-hidden" aria-hidden="true">
      <div
        className={`rail-pulse absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent ${pulseColor} to-transparent`}
      />
      {label ? (
        <span className="sr-only">{label}</span>
      ) : null}
    </div>
  );
}

interface ChapterItem {
  id: string;
  code: string;
  label: string;
}

interface ChapterProgressRailProps {
  chapters: ChapterItem[];
  activeId: string;
  zDepth?: number;
  onJump: (id: string) => void;
}

export function ChapterProgressRail({
  chapters,
  activeId,
  zDepth = 0,
  onJump,
}: ChapterProgressRailProps) {
  const zLabel = `Z-${String(Math.max(0, Math.round(zDepth))).padStart(3, '0')}`;
  return (
    <aside
      aria-label="Spatial chapter navigation"
      className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col gap-2.5 items-end"
    >
      <span className="font-mono text-[10px] tracking-[0.18em] text-lime tabular-nums mb-1">
        {zLabel}
      </span>
      <div className="flex flex-col gap-2 items-end">
        {chapters.map((ch) => {
          const isActive = ch.id === activeId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onJump(ch.id)}
              aria-label={`${ch.label} ${ch.code}`}
              className="group flex items-center gap-2 cursor-pointer py-0.5 focus-visible:outline-2 focus-visible:outline-lime rounded"
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.16em] transition-all duration-200 ${
                  isActive
                    ? 'text-bone font-semibold opacity-100 translate-x-0'
                    : 'text-steel-dim opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`font-mono text-[10px] tabular-nums transition-colors ${
                  isActive ? 'text-ember font-semibold' : 'text-steel-dim group-hover:text-steel'
                }`}
              >
                {ch.code}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-2 h-2 bg-ember shadow-[0_0_10px_#FF5A1F]'
                    : 'w-1.5 h-1.5 bg-steel-dim/55 group-hover:bg-steel'
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
