import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, Box, ChevronDown, PlayCircle } from 'lucide-react';
import { ASSETS } from '../data/ironveilData';
import { Ironveil3DStage } from './Ironveil3DStage';
import { KineticButton, SafeImage } from './ui/MotionPrimitives';

interface HeroSectionProps {
  onShopClick: () => void;
  onWatchFilm: () => void;
  onEnterShowroom?: () => void;
  onScrollToManifesto: () => void;
}

export function HeroSection({
  onShopClick,
  onWatchFilm,
  onEnterShowroom,
  onScrollToManifesto,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-mask-line', {
        clipPath: 'inset(0 100% 0 0)',
        x: -18,
        opacity: 0,
        duration: 0.82,
        stagger: 0.14,
        ease: 'power4.out',
        clearProps: 'clipPath,transform,opacity',
      });
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        delay: 0.18,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[700px] lg:min-h-[840px] flex items-center overflow-hidden bg-obsidian border-b border-hairline"
    >
      {/* Layered Cinematic Photography (Real Supplied Asset) */}
      <div className="absolute inset-0">
        <SafeImage
          src={ASSETS.shakerBurst}
          alt="Matte black IRONVEIL shaker bottle erupting with fine white protein powder cloud"
          fallbackTitle="IRONVEIL Hero"
          className="w-full h-full object-cover object-[62%_center] teal-orange-grade opacity-50 scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/88 via-[48%] to-obsidian/22" />
        <div className="absolute inset-0 vignette-overlay" />
      </div>

      {/* Live Interactive Three.js Architectural Portal + Calibration Rig */}
      <Ironveil3DStage
        mode="hero"
        accentHex="#FF5A1F"
        className="absolute inset-0 w-full h-full z-10 opacity-35 sm:opacity-60 lg:opacity-95"
      />

      {/* Precision Animated SVG Orbital Reticle (Right Chamber Accent) */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute right-[12%] top-1/2 -translate-y-1/2 w-[500px] h-[500px] z-10 opacity-35"
      >
        <svg viewBox="0 0 400 400" className="w-full h-full slow-spin">
          <circle
            cx="200"
            cy="200"
            r="186"
            fill="none"
            stroke="#A8ADB5"
            strokeWidth="0.6"
            strokeDasharray="6 14"
            opacity="0.45"
          />
          <circle
            cx="200"
            cy="200"
            r="158"
            fill="none"
            stroke="#FF5A1F"
            strokeWidth="0.8"
            strokeDasharray="64 260"
            className="svg-draw"
          />
        </svg>
      </div>

      {/* Dynamic Athletic Speed Lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10" aria-hidden="true">
        <div className="speed-line absolute top-[24%] left-0 w-80 h-[1px] bg-gradient-to-r from-transparent via-ember/65 to-transparent" />
        <div
          className="speed-line absolute top-[69%] left-0 w-[420px] h-[1px] bg-gradient-to-r from-transparent via-bone/35 to-transparent"
          style={{ animationDelay: '1.8s' }}
        />
      </div>

      {/* 2.39:1 Subtle Letterbox Bars */}
      <div className="absolute top-0 inset-x-0 h-4 lg:h-5 bg-obsidian z-20 border-b border-hairline/50" aria-hidden="true" />
      <div className="absolute bottom-0 inset-x-0 h-4 lg:h-5 bg-obsidian z-20 border-t border-hairline/50" aria-hidden="true" />

      {/* Semantic Foreground Copy & Actions */}
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-4 lg:px-8 py-20 lg:py-28">
        <div className="max-w-[540px] lg:max-w-[600px] flex flex-col gap-6">
          <div className="hero-stagger flex items-center gap-3 text-xs font-mono uppercase tracking-[0.2em] text-lime">
            <span>Enter the World</span>
            <span aria-hidden="true" className="text-hairline">·</span>
            <span>Lot #IV-2026</span>
          </div>

          <h1 className="font-display text-[54px] sm:text-[76px] lg:text-[108px] leading-[0.94] uppercase tracking-[-0.02em] text-bone text-balance">
            <span className="hero-mask-line block">FORGED FOR</span>
            <span className="hero-mask-line block">
              THE{' '}
              <span className="font-editorial italic lowercase font-normal text-ember inline-block pr-3 sm:pr-4">
                heavy
              </span>
              <span className="text-chrome">SETS.</span>
            </span>
          </h1>

          <p className="hero-stagger text-base sm:text-lg text-steel max-w-md lg:max-w-lg leading-relaxed text-pretty">
            Lab-tested supplements with every dose shown. Nothing hidden behind proprietary blends.
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
            <KineticButton
              variant="primary"
              size="lg"
              onClick={onShopClick}
              icon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            >
              Shop the Stack
            </KineticButton>

            <KineticButton
              variant="secondary"
              size="lg"
              onClick={onWatchFilm}
              icon={<PlayCircle className="w-4 h-4 text-ember" aria-hidden="true" />}
            >
              Watch the Film
            </KineticButton>
          </div>

          {onEnterShowroom && (
            <button
              type="button"
              onClick={onEnterShowroom}
              className="hero-stagger self-start inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-steel hover:text-ember transition-colors cursor-pointer group"
            >
              <Box className="w-3.5 h-3.5 text-ember transition-transform group-hover:rotate-12" aria-hidden="true" />
              <span>Enter 3D Product Showroom</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          )}

          {/* Quiet Editorial Specs Strip */}
          <div className="hero-stagger pt-6 mt-2 border-t border-hairline/70 flex flex-wrap items-center gap-x-8 gap-y-3 max-w-xl">
            <div>
              <span className="block font-display text-2xl text-bone tabular-nums leading-none">25g</span>
              <span className="text-[11px] uppercase tracking-widest text-steel">Cold-Filtered Whey</span>
            </div>
            <div>
              <span className="block font-display text-2xl text-bone tabular-nums leading-none">100%</span>
              <span className="text-[11px] uppercase tracking-widest text-steel">Open-Label Dosing</span>
            </div>
            <div>
              <span className="block font-display text-2xl text-lime tabular-nums leading-none">0</span>
              <span className="text-[11px] uppercase tracking-widest text-steel">Proprietary Blends</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Cue */}
      <button
        type="button"
        onClick={onScrollToManifesto}
        aria-label="Scroll to Chapter 01"
        className="hidden sm:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-1 text-steel hover:text-bone transition-colors cursor-pointer"
      >
        <span className="text-[10px] font-mono uppercase tracking-[0.22em]">Scroll</span>
        <ChevronDown className="w-4 h-4 animate-bounce text-ember" aria-hidden="true" />
      </button>
    </section>
  );
}
