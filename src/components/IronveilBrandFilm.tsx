import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Box,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS } from '../data/ironveilData';
import { Ironveil3DStage } from './Ironveil3DStage';
import { KineticButton, SafeImage } from './ui/MotionPrimitives';

export interface BrandFilmScene {
  id: number;
  code: string;
  label: string;
  caption: string;
  startSec: number;
  endSec: number;
  accentHex: string;
}

export const FILM_SCENES: BrandFilmScene[] = [
  {
    id: 1,
    code: '01',
    label: 'The Human',
    caption: 'Every legacy begins in silence.',
    startSec: 0,
    endSec: 3.5,
    accentHex: '#A8ADB5',
  },
  {
    id: 2,
    code: '02',
    label: 'The Awakening',
    caption: 'Step forward. The arena responds.',
    startSec: 3.5,
    endSec: 7.0,
    accentHex: '#FF5A1F',
  },
  {
    id: 3,
    code: '03',
    label: 'The Transformation',
    caption: 'Physical iron meets precision science.',
    startSec: 7.0,
    endSec: 10.5,
    accentHex: '#FF7643',
  },
  {
    id: 4,
    code: '04',
    label: 'The Product Reveal',
    caption: 'Whey Isolate 01 — Nothing hidden.',
    startSec: 10.5,
    endSec: 14.0,
    accentHex: '#FF5A1F',
  },
  {
    id: 5,
    code: '05',
    label: 'The Brand Statement',
    caption: 'Built by discipline. Defined by legacy.',
    startSec: 14.0,
    endSec: 17.5,
    accentHex: '#D4FF3A',
  },
  {
    id: 6,
    code: '06',
    label: 'The Final Shot',
    caption: 'Enter the world. Experience the legacy.',
    startSec: 17.5,
    endSec: 20.0,
    accentHex: '#FF5A1F',
  },
];

const TOTAL_DURATION_SEC = 20.0;

interface IronveilBrandFilmProps {
  mode: 'hero' | 'modal';
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExploreCollection?: () => void;
  onDiscoverIronveil?: () => void;
  onEnterShowroom?: () => void;
  onSceneChangeSound?: () => void;
}

export function IronveilBrandFilm({
  mode,
  soundEnabled,
  onToggleSound,
  onExploreCollection,
  onDiscoverIronveil,
  onEnterShowroom,
  onSceneChangeSound,
}: IronveilBrandFilmProps) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [elapsedSec, setElapsedSec] = useState(prefersReduced ? 18.2 : 0);
  const [playing, setPlaying] = useState(!prefersReduced);
  const [completed, setCompleted] = useState(prefersReduced);
  const lastTickRef = useRef<number>(performance.now());
  const prevSceneIdRef = useRef<number>(prefersReduced ? 6 : 1);

  const safeElapsed = Math.max(0, Math.min(TOTAL_DURATION_SEC, elapsedSec));
  const activeScene =
    FILM_SCENES.find((s) => safeElapsed >= s.startSec && safeElapsed < s.endSec) ??
    (safeElapsed >= TOTAL_DURATION_SEC
      ? FILM_SCENES[FILM_SCENES.length - 1]
      : FILM_SCENES[0]);

  useEffect(() => {
    if (activeScene.id !== prevSceneIdRef.current) {
      prevSceneIdRef.current = activeScene.id;
      if (soundEnabled && playing) {
        onSceneChangeSound?.();
      }
    }
  }, [activeScene.id, soundEnabled, playing, onSceneChangeSound]);

  useEffect(() => {
    if (!playing || prefersReduced) return;
    lastTickRef.current = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - lastTickRef.current) * 0.001));
      lastTickRef.current = now;
      setElapsedSec((prev) => {
        const next = Math.max(0, prev) + dt;
        if (next >= TOTAL_DURATION_SEC) {
          setPlaying(false);
          setCompleted(true);
          return TOTAL_DURATION_SEC;
        }
        return next;
      });
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, prefersReduced]);

  const jumpToScene = (scene: BrandFilmScene) => {
    setElapsedSec(scene.startSec + 0.02);
    setCompleted(false);
    setPlaying(true);
  };

  const handleSkipIntro = () => {
    setElapsedSec(18.0);
    setCompleted(true);
    setPlaying(false);
  };

  const handleReplay = () => {
    setElapsedSec(0);
    setCompleted(false);
    setPlaying(true);
  };

  const progressPct = Math.min(100, (safeElapsed / TOTAL_DURATION_SEC) * 100);
  const formattedTime = `00:${String(Math.floor(safeElapsed)).padStart(2, '0')} / 00:20`;
  const isModal = mode === 'modal';

  return (
    <section
      id={isModal ? undefined : 'hero'}
      aria-label="IRONVEIL 20-second cinematic brand commercial"
      className={`relative w-full overflow-hidden bg-obsidian select-none ${
        isModal
          ? 'aspect-[9/15] sm:aspect-video rounded-lg border border-hairline'
          : 'min-h-[calc(100svh-96px)] lg:h-[calc(100svh-96px)] lg:min-h-[680px] lg:max-h-[804px] flex flex-col justify-between pb-16 lg:pb-0 border-b border-hairline'
      }`}
    >
      {/* === LAYER 1: REAL-TIME THREE.JS ARCHITECTURAL UNIVERSE === */}
      <Ironveil3DStage
        mode={isModal ? 'chamber' : 'hero'}
        accentHex={activeScene.accentHex}
        intensity={activeScene.id >= 2 && activeScene.id <= 4 ? 1.4 : 1.0}
        className={`absolute inset-0 w-full h-full z-10 transition-opacity duration-700 ${
          activeScene.id === 1
            ? 'opacity-25 lg:opacity-45'
            : activeScene.id === 5
              ? 'opacity-15 lg:opacity-20'
              : activeScene.id === 4
                ? 'opacity-30 lg:opacity-45'
                : activeScene.id === 2 || activeScene.id === 6
                  ? 'opacity-45 lg:opacity-85'
                  : 'opacity-35 lg:opacity-60'
        }`}
      />

      {/* === LAYER 2: DIRECTED 6-SCENE HUMAN CINEMATOGRAPHY & CGI COMPOSITING === */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="sync">
          {activeScene.id === 1 && (
            <motion.div
              key="scene-1"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 0.78, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SafeImage
                src={ASSETS.athleteMarcus}
                alt="Close-up of athlete chalking hands inside dark obsidian training chamber"
                fallbackTitle="Scene 01 — The Human"
                className="w-full h-full object-cover object-[50%_22%] lg:object-[64%_22%] contrast-125 brightness-75 saturate-75"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-obsidian/35" />
            </motion.div>
          )}

          {activeScene.id === 2 && (
            <motion.div
              key="scene-2"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 0.68, scale: 1.01 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SafeImage
                src={ASSETS.athleteElena}
                alt="Athlete walking forward out of monumental dark stadium tunnel as orange lighting awakens"
                fallbackTitle="Scene 02 — The Awakening"
                className="w-full h-full object-cover object-[50%_25%] lg:object-[60%_28%] teal-orange-grade brightness-80"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/75 to-obsidian/30" />
            </motion.div>
          )}

          {activeScene.id === 3 && (
            <motion.div
              key="scene-3"
              initial={{ opacity: 0, scale: 1.12, x: 18 }}
              animate={{ opacity: 0.72, scale: 1.0, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SafeImage
                src={ASSETS.barbellGrip}
                alt="Athlete hand gripping knurled steel barbell illuminated by golden volumetric light beam"
                fallbackTitle="Scene 03 — The Transformation"
                className="w-full h-full object-cover object-center contrast-125 brightness-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/72 to-ember/15" />
            </motion.div>
          )}

          {activeScene.id === 4 && (
            <motion.div
              key="scene-4"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 0.58, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SafeImage
                src={ASSETS.shakerBurst}
                alt="Matte black IRONVEIL shaker bottle exploding with fine white powder plume"
                fallbackTitle="Scene 04 — The Product Reveal"
                className="w-full h-full object-cover object-[60%_center] teal-orange-grade"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/84 to-obsidian/35" />
            </motion.div>
          )}

          {activeScene.id === 5 && (
            <motion.div
              key="scene-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.42 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              className="absolute inset-0"
            >
              <SafeImage
                src={ASSETS.athleteDevon}
                alt="Olympic lifter gripping heavy barbell inside dark atmospheric arena"
                fallbackTitle="Scene 05 — Brand Statement"
                className="w-full h-full object-cover object-[50%_20%] grayscale contrast-125 brightness-50"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/75 to-obsidian/70" />
            </motion.div>
          )}

          {activeScene.id === 6 && (
            <motion.div
              key="scene-6"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 0.65, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SafeImage
                src={ASSETS.athleteMarcus}
                alt="Athlete standing inside the IRONVEIL digital environment"
                fallbackTitle="Scene 06 — Final Shot"
                className="w-full h-full object-cover object-[50%_20%] lg:object-[48%_20%] teal-orange-grade brightness-70"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 via-[48%] to-obsidian/28" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle cinematic vignette & film-strip edge bars */}
        <div className="absolute inset-0 vignette-overlay pointer-events-none" />
      </div>

      {/* Volumetric directional flare / speed lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10" aria-hidden="true">
        <div
          className="speed-line absolute top-[24%] left-0 w-80 h-[1px] bg-gradient-to-r from-transparent via-ember/80 to-transparent"
        />
        <div
          className="speed-line absolute top-[71%] left-0 w-[440px] h-[1px] bg-gradient-to-r from-transparent via-bone/40 to-transparent"
          style={{ animationDelay: '1.6s' }}
        />
      </div>

      {/* 2.39:1 Letterbox Bars */}
      <div className="absolute top-0 inset-x-0 h-3 lg:h-4 bg-obsidian z-20 border-b border-hairline/50" aria-hidden="true" />
      {isModal && (
        <div className="absolute bottom-0 inset-x-0 h-3 bg-obsidian z-20 border-t border-hairline/50" aria-hidden="true" />
      )}

      {/* === LAYER 3: SCENE-SPECIFIC HERO PRODUCT COMPOSITING (SCENE 04 & 06) === */}
      <AnimatePresence>
        {(activeScene.id === 4 || activeScene.id === 6) && (
          <motion.div
            key={`hero-product-card-${activeScene.id}`}
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className={`hidden sm:flex absolute z-20 pointer-events-none ${
              activeScene.id === 4
                ? 'right-6 lg:right-12 top-1/2 -translate-y-1/2'
                : 'right-6 lg:right-12 bottom-24 lg:bottom-24'
            }`}
          >
            <div className="relative rounded-xl border border-ember/45 bg-obsidian/70 p-2 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
              <div
                aria-hidden="true"
                className="absolute -inset-2 rounded-2xl bg-ember/15 blur-xl pointer-events-none"
              />
              <SafeImage
                src={ASSETS.wheyTub}
                alt="IRONVEIL Whey Isolate 01 actual product container"
                fallbackTitle="Whey Isolate 01"
                className={`relative z-10 rounded-lg object-cover ${
                  activeScene.id === 4 ? 'w-52 lg:w-64 h-64 lg:h-80' : 'w-32 lg:w-40 h-40 lg:h-52'
                }`}
              />
              <div className="relative z-10 mt-2 px-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                <span className="text-bone">Whey Isolate 01</span>
                <span className="text-lime">25g</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* === LAYER 4: CINEMATIC COPY & INTERACTIVE HTML CTAs === */}
      <div className="relative z-20 flex-1 flex items-center max-w-[1440px] mx-auto w-full px-4 lg:px-8 pt-12 pb-6 lg:py-12">
        {activeScene.id === 5 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(10,10,11,0.82),transparent_68%)]"
          />
        )}
        <div
          className={
            activeScene.id === 5
              ? 'relative z-10 w-full text-center flex flex-col items-center gap-5'
              : 'relative z-10 max-w-[560px] lg:max-w-[620px] flex flex-col gap-5'
          }
        >
          {/* Scene Timecode Eyebrow */}
          <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.2em] text-lime">
            <span>Scene {activeScene.code} / 06</span>
            <span aria-hidden="true" className="text-hairline">·</span>
            <span className="text-ember">{activeScene.label}</span>
          </div>

          {/* Animated Scene Headlines */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`headline-${activeScene.id}`}
              initial={{ opacity: 0, y: 20, clipPath: 'inset(0 100% 0 0)' }}
              animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0)' }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3"
            >
              {activeScene.id === 1 && (
                <h1 className="font-display text-[50px] sm:text-[74px] lg:text-[104px] leading-[0.94] uppercase text-bone text-balance">
                  SILENCE BEFORE{' '}
                  <span className="font-editorial italic lowercase font-normal text-ember">
                    the storm.
                  </span>
                </h1>
              )}
              {activeScene.id === 2 && (
                <h1 className="font-display text-[50px] sm:text-[74px] lg:text-[104px] leading-[0.94] uppercase text-bone text-balance">
                  THE ARENA{' '}
                  <span className="font-editorial italic lowercase font-normal text-ember">
                    awakens.
                  </span>
                </h1>
              )}
              {activeScene.id === 3 && (
                <h1 className="font-display text-[48px] sm:text-[70px] lg:text-[100px] leading-[0.94] uppercase text-bone text-balance">
                  IRON MEETS{' '}
                  <span className="text-chrome">PRECISION.</span>
                </h1>
              )}
              {activeScene.id === 4 && (
                <h1 className="font-display text-[50px] sm:text-[72px] lg:text-[102px] leading-[0.94] uppercase text-bone text-balance">
                  WHEY ISOLATE{' '}
                  <span className="font-editorial italic lowercase font-normal text-ember">
                    01
                  </span>
                </h1>
              )}
              {activeScene.id === 5 && (
                <h1 className="font-display text-[58px] sm:text-[88px] lg:text-[128px] leading-[0.9] uppercase tracking-[-0.02em] text-chrome">
                  IRONVEIL
                  <span className="block mt-2 text-2xl sm:text-4xl lg:text-5xl text-bone tracking-wide">
                    BUILT BY DISCIPLINE.
                  </span>
                  <span className="block font-editorial italic lowercase font-normal text-3xl sm:text-5xl lg:text-6xl text-ember mt-1">
                    defined by legacy.
                  </span>
                </h1>
              )}
              {activeScene.id === 6 && (
                <h1 className="font-display text-[50px] sm:text-[72px] lg:text-[104px] leading-[0.94] uppercase text-bone text-balance">
                  ENTER THE{' '}
                  <span className="font-editorial italic lowercase font-normal text-ember inline-block pr-2">
                    world.
                  </span>
                  <br />
                  <span className="text-chrome">THE LEGACY.</span>
                </h1>
              )}

              <p className="text-base sm:text-lg text-steel max-w-md lg:max-w-lg leading-relaxed">
                {activeScene.caption}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Persistent Real HTML CTA Buttons (Never Blocked by Film!) */}
          {!isModal && (
            <div
              className={`flex flex-wrap items-center gap-3 pt-2 ${
                activeScene.id === 5 ? 'justify-center' : 'justify-start'
              }`}
            >
              <KineticButton
                variant="primary"
                size="lg"
                onClick={onExploreCollection}
                icon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                Explore Collection
              </KineticButton>
              <KineticButton
                variant="secondary"
                size="lg"
                onClick={onDiscoverIronveil}
              >
                Discover IRONVEIL
              </KineticButton>
            </div>
          )}

          {!isModal && onEnterShowroom && activeScene.id !== 5 && (
            <button
              type="button"
              onClick={onEnterShowroom}
              className="self-start inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-steel hover:text-ember transition-colors cursor-pointer group"
            >
              <Box className="w-3.5 h-3.5 text-ember" aria-hidden="true" />
              <span>Enter 3D Product Showroom</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* === LAYER 5: INTERACTIVE FILM TRANSPORT BAR === */}
      <div className="relative z-30 w-full bg-obsidian/92 border-t border-hairline px-4 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-2.5">
          {/* Scrubbable 6-Scene Progress Rail */}
          <div className="relative h-1.5 w-full rounded-full bg-charcoal overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-ember via-ember-bright to-lime transition-[width] duration-75"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: Transport Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (completed) handleReplay();
                  else setPlaying((p) => !p);
                }}
                aria-label={completed ? 'Replay brand film' : playing ? 'Pause brand film' : 'Play brand film'}
                className="w-8 h-8 rounded bg-graphite border border-hairline hover:border-ember flex items-center justify-center text-bone cursor-pointer transition-colors"
              >
                {completed ? (
                  <RotateCcw className="w-3.5 h-3.5 text-ember" aria-hidden="true" />
                ) : playing ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-ember" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute film sound effects' : 'Enable film sound effects'}
                className="w-8 h-8 rounded bg-graphite border border-hairline hover:border-ember flex items-center justify-center text-bone cursor-pointer transition-colors"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-ember" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-steel" aria-hidden="true" />
                )}
              </button>

              <span className="ml-1 font-mono text-[11px] text-steel tabular-nums">
                {formattedTime}
              </span>
            </div>

            {/* Center: Interactive 6-Scene Jump Buttons */}
            <div className="hidden md:flex items-center gap-1.5" role="group" aria-label="Jump to film scene">
              {FILM_SCENES.map((scene) => {
                const isActive = scene.id === activeScene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => jumpToScene(scene)}
                    className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-colors border ${
                      isActive
                        ? 'bg-ember text-obsidian border-ember font-semibold'
                        : 'bg-charcoal text-steel border-hairline hover:text-bone'
                    }`}
                  >
                    {scene.code}
                  </button>
                );
              })}
            </div>

            {/* Right: Skip Intro */}
            <div className="flex items-center gap-3">
              {!completed && (
                <button
                  type="button"
                  onClick={handleSkipIntro}
                  className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-steel hover:text-bone cursor-pointer"
                >
                  Skip Intro
                  <FastForward className="w-3 h-3 text-ember" aria-hidden="true" />
                </button>
              )}
              {completed && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-ember hover:underline cursor-pointer"
                >
                  Replay Film
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
