import type { TouchEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';
import { SITE_CONFIG } from '@/config/siteConfig';
import { COURTYARD_PROJECTS } from '../data/projectsMeta';
import { phase4Anim, usePortfolioStore } from '../state/usePortfolioStore';

interface ProjectOverlayProps {
  reducedMotion: boolean;
  onSelectProject: (index: number) => void;
  onReturnToIndex: () => void;
  onOpenContact?: () => void;
}

/**
 * Phase 4/6 Project Case-Study Overlay:
 * - Zero cards/boxes: clean editorial typography directly over dark 3D courtyard with subtle <=55% scrim
 * - Supports Up/Down arrow keys, [ INDEX ] click, and horizontal mobile touch swipe between projects
 * - Dynamic lazy import of Lenis keeps initial JS lean
 * - High-contrast >=4.5:1 AA labels (#8B929E / #9AA0AA / #E8EAEE) & >=44px touch targets
 */
export function ProjectOverlay({
  reducedMotion,
  onSelectProject,
  onReturnToIndex,
  onOpenContact,
}: ProjectOverlayProps) {
  const stage = usePortfolioStore((s) => s.stage);
  const activeProject = usePortfolioStore((s) => s.activeProject);

  const isVisible =
    activeProject !== null && (stage === 'project' || stage === 'flying');

  const scrollWrapperRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);
  const secondSectionRef = useRef<HTMLElement | null>(null);
  const activeIndexBtnRef = useRef<HTMLButtonElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const coordsRef = useRef<HTMLSpanElement | null>(null);
  const scrollHintRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; inIndex: boolean } | null>(null);

  // Smooth 0.5s CSS text crossfade (250ms fade out + 250ms fade in) on project change
  const [displayedIdx, setDisplayedIdx] = useState<number>(activeProject ?? 0);
  const [contentVisible, setContentVisible] = useState<boolean>(true);

  useEffect(() => {
    if (activeProject === null) return;
    if (reducedMotion) {
      setDisplayedIdx(activeProject);
      setContentVisible(true);
      return;
    }
    if (activeProject === displayedIdx) {
      setContentVisible(true);
      return;
    }

    setContentVisible(false);
    const swapTimer = window.setTimeout(() => {
      setDisplayedIdx(activeProject);
      window.requestAnimationFrame(() => setContentVisible(true));
    }, 240);

    return () => window.clearTimeout(swapTimer);
  }, [activeProject, displayedIdx, reducedMotion]);

  const project =
    isVisible && activeProject !== null
      ? (COURTYARD_PROJECTS[displayedIdx] ?? COURTYARD_PROJECTS[activeProject] ?? COURTYARD_PROJECTS[0])
      : null;

  // Dynamically load & bind Lenis inside project overlay container + drive 3D scroll rotation channel
  useEffect(() => {
    if (!isVisible) {
      phase4Anim.scrollProgress = 0;
      return;
    }

    const wrapper = scrollWrapperRef.current;
    const content = scrollContentRef.current;
    if (!wrapper || !content) return;

    wrapper.scrollTop = 0;
    phase4Anim.scrollProgress = 0;

    if (scrollHintRef.current) {
      scrollHintRef.current.style.opacity = '1';
    }

    if (reducedMotion) {
      const onNativeScroll = () => {
        const maxScroll = Math.max(1, wrapper.scrollHeight - wrapper.clientHeight);
        const progress = Math.min(1, Math.max(0, wrapper.scrollTop / maxScroll));
        if (scrollHintRef.current) {
          scrollHintRef.current.style.opacity = progress > 0.25 ? '0' : '1';
        }
      };
      wrapper.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => {
        wrapper.removeEventListener('scroll', onNativeScroll);
        phase4Anim.scrollProgress = 0;
      };
    }

    let cancelled = false;
    let rafId = 0;
    let lenisInstance: Lenis | null = null;

    void import('lenis').then(({ default: LenisCtor }) => {
      if (cancelled || !scrollWrapperRef.current || !scrollContentRef.current) return;
      const instance = new LenisCtor({
        wrapper: scrollWrapperRef.current,
        content: scrollContentRef.current,
        duration: 1.15,
        smoothWheel: true,
        gestureOrientation: 'vertical',
        wheelMultiplier: 0.95,
        touchMultiplier: 1.2,
      });
      lenisInstance = instance;
      lenisRef.current = instance;

      instance.on('scroll', (ev) => {
        const p = Math.min(1, Math.max(0, ev.progress || 0));
        phase4Anim.scrollProgress = p;
        if (scrollHintRef.current) {
          scrollHintRef.current.style.opacity = String(Math.max(0, 1 - p * 3.2));
        }
      });

      const raf = (time: number) => {
        if (cancelled) return;
        instance.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      lenisInstance?.destroy();
      lenisRef.current = null;
      phase4Anim.scrollProgress = 0;
    };
  }, [isVisible, reducedMotion]);

  // Reset scroll + auto-center active [ INDEX ] button on horizontal mobile bar
  useEffect(() => {
    if (!isVisible) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (scrollWrapperRef.current) {
      scrollWrapperRef.current.scrollTop = 0;
    }
    phase4Anim.scrollProgress = 0;
    if (scrollHintRef.current) {
      scrollHintRef.current.style.opacity = '1';
    }
    if (activeIndexBtnRef.current) {
      activeIndexBtnRef.current.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeProject, isVisible, reducedMotion]);

  // Live bottom-right camera parallax readout without React re-renders
  useEffect(() => {
    if (!isVisible) return;
    let rafId = 0;
    const updateCoords = () => {
      if (coordsRef.current) {
        const xStr = phase4Anim.parallaxX.toFixed(3);
        const yStr = phase4Anim.parallaxY.toFixed(3);
        coordsRef.current.textContent = `X ${xStr} / Y ${yStr}`;
      }
      rafId = window.requestAnimationFrame(updateCoords);
    };
    rafId = window.requestAnimationFrame(updateCoords);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible]);

  // Keyboard Up/Down arrow project switching inside overlay
  useEffect(() => {
    if (!isVisible || activeProject === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        onSelectProject((activeProject + 1) % COURTYARD_PROJECTS.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        onSelectProject(
          (activeProject - 1 + COURTYARD_PROJECTS.length) % COURTYARD_PROJECTS.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject, isVisible, onSelectProject]);

  if (!isVisible || !project || activeProject === null) {
    return null;
  }

  const projectLinks = SITE_CONFIG.projects[project.configKey];
  const hasLiveUrl = Boolean(projectLinks.liveUrl);
  const hasGithubUrl = Boolean(projectLinks.githubUrl);

  const handleScrollDown = () => {
    const target = secondSectionRef.current;
    const wrapper = scrollWrapperRef.current;
    if (!target || !wrapper) return;
    if (lenisRef.current && !reducedMotion) {
      lenisRef.current.scrollTo(target, { offset: -40 });
    } else {
      wrapper.scrollTo({
        top: target.offsetTop - 40,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  // Horizontal touch swipe between projects (ignoring horizontal swipes inside [ INDEX ] bar)
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    const inIndex = Boolean(target?.closest('[data-project-index-nav="true"]'));
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      inIndex,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.inIndex || e.changedTouches.length !== 1) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        onSelectProject((activeProject + 1) % COURTYARD_PROJECTS.length);
      } else {
        onSelectProject(
          (activeProject - 1 + COURTYARD_PROJECTS.length) % COURTYARD_PROJECTS.length,
        );
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-25"
      role="region"
      aria-label={`${project.name} case study`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Subtle max-55% scrim ensuring typography stays legible without boxing the 3D scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden md:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(5, 6, 8, 0.55) 0%, rgba(5, 6, 8, 0.52) 32%, rgba(5, 6, 8, 0.28) 48%, rgba(5, 6, 8, 0) 68%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 md:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 6, 8, 0.25) 0%, rgba(5, 6, 8, 0.05) 26%, rgba(5, 6, 8, 0.52) 42%, rgba(5, 6, 8, 0.55) 100%)',
        }}
      />

      {/* Top-center identity label */}
      <div className="pointer-events-none fixed inset-x-0 top-3.5 z-30 flex justify-center md:top-6 [@media(max-height:520px)]:top-2.5">
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: '#8B929E',
          }}
        >
          COMPUTER SCIENCE UNDERGRADUATE
        </span>
      </div>

      {/* Top-left [ INDEX ] switcher (vertical on tall desktop, horizontal scroller on mobile & short landscape) */}
      <nav
        aria-label="Project index"
        data-project-index-nav="true"
        className="fixed inset-x-0 top-7 z-30 px-5 md:inset-x-auto md:left-7 md:top-6 md:px-0 [@media(max-height:520px)]:inset-x-0 [@media(max-height:520px)]:left-auto [@media(max-height:520px)]:top-6 [@media(max-height:520px)]:px-5"
      >
        <div className="flex items-center gap-4 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:block md:overflow-visible md:py-0 [@media(max-height:520px)]:flex [@media(max-height:520px)]:overflow-x-auto [@media(max-height:520px)]:py-0.5">
          <div
            className="shrink-0"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: '#8B929E',
            }}
          >
            [ INDEX ]
          </div>

          <ul className="flex shrink-0 items-center gap-3 md:mt-2 md:flex-col md:items-start md:gap-0.5 [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:flex-row [@media(max-height:520px)]:items-center [@media(max-height:520px)]:gap-3">
            {COURTYARD_PROJECTS.map((item) => {
              const isActive = item.index === activeProject;
              return (
                <li key={item.slug} className="shrink-0">
                  <button
                    ref={isActive ? activeIndexBtnRef : undefined}
                    type="button"
                    aria-label={`Switch to project ${item.indexName}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => {
                      if (!isActive) onSelectProject(item.index);
                    }}
                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 whitespace-nowrap bg-transparent px-1 text-left transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-white md:min-h-[28px] md:px-0 [@media(max-height:520px)]:min-h-[44px] [@media(max-height:520px)]:px-1"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: isActive ? '#FFFFFF' : '#8B929E',
                    }}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-white"
                      />
                    ) : null}
                    <span className="transition-colors hover:text-[#E8EAEE]">
                      {item.indexName}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Scrollable overlay body (Lenis container) with top/bottom masks clearing fixed [ INDEX ] & bottom bar */}
      <div
        ref={scrollWrapperRef}
        className="fixed inset-0 z-20 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:[mask-image:linear-gradient(180deg,transparent_0px,transparent_72px,black_102px,black_calc(100%-64px),transparent_calc(100%-36px))] md:[mask-image:linear-gradient(180deg,transparent_0px,transparent_152px,black_192px,black_calc(100%-64px),transparent_calc(100%-32px))] [@media(max-height:520px)]:[mask-image:linear-gradient(180deg,transparent_0px,transparent_64px,black_92px,black_calc(100%-32px),transparent_calc(100%-8px))]"
      >
        <div ref={scrollContentRef} className="relative w-full">
          {/* Primary Viewport Fold */}
          <div className="flex min-h-dvh w-full flex-col justify-end px-5 pb-24 pt-[25dvh] md:justify-center md:px-7 md:pb-24 md:pt-44 lg:px-14 [@media(max-height:520px)]:justify-start [@media(max-height:520px)]:pb-24 [@media(max-height:520px)]:pt-24">
            <div className="w-full max-w-[440px]">
              <div
                className={
                  reducedMotion
                    ? ''
                    : 'transition-opacity duration-[250ms] ease-in-out'
                }
                style={{ opacity: contentVisible ? 1 : 0 }}
              >
                <button
                  type="button"
                  onClick={onReturnToIndex}
                  className="mb-1 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 bg-transparent pr-3 text-[#9AA0AA] transition-colors duration-200 hover:text-white focus-visible:outline-1 focus-visible:outline-white md:mb-2"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  ← TO INDEX
                </button>

                <div
                  className="mb-1.5"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  <div className="text-[#E8EAEE]">{project.indexName}</div>
                  <div className="mt-0.5 text-[#8B929E]">{project.tagline}</div>
                </div>

                <h1
                  className="font-light text-[#E8EAEE] [text-shadow:0_1px_14px_rgba(5,6,8,0.65)]"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(26px, 4.2vw, 48px)',
                    fontWeight: 300,
                    lineHeight: 1.05,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {project.headline}
                </h1>

                <p className="mt-2.5 max-w-[440px] text-[14px] leading-[1.48] text-[#9AA0AA] [text-shadow:0_1px_10px_rgba(5,6,8,0.7)] md:mt-4 md:text-[15px] md:leading-[1.52]">
                  {project.body}
                </p>

                <dl
                  className="mt-3 space-y-1 md:mt-6 md:space-y-2"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 leading-relaxed">
                    <dt className="shrink-0 text-[#8B929E]">STACK:</dt>
                    <dd className="text-[#E8EAEE]">{project.stackText}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 leading-relaxed">
                    <dt className="shrink-0 text-[#8B929E]">ROLE:</dt>
                    <dd className="text-[#E8EAEE]">{project.role}</dd>
                  </div>
                </dl>

                {project.note ? (
                  <p
                    className="mt-2 text-[#8B929E]"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.11em',
                    }}
                  >
                    {project.note}
                  </p>
                ) : null}

                {hasLiveUrl || hasGithubUrl ? (
                  <div className="mt-4 flex flex-wrap items-center gap-3 md:mt-5">
                    {hasLiveUrl ? (
                      <a
                        href={projectLinks.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center bg-white px-4 text-[#050608] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-1 focus-visible:outline-white"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.12em',
                        }}
                      >
                        LIVE SITE ↗
                      </a>
                    ) : null}
                    {hasGithubUrl ? (
                      <a
                        href={projectLinks.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center border border-white/25 bg-transparent px-4 text-[#E8EAEE] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.12em',
                        }}
                      >
                        GITHUB ↗
                      </a>
                    ) : null}
                  </div>
                ) : null}

                <ul
                  aria-label="Technology stack"
                  className="mt-3 flex flex-wrap gap-1.5 md:mt-5"
                >
                  {project.stackChips.map((chip) => (
                    <li
                      key={chip}
                      className="border border-white/15 px-2 py-0.5 text-[#9AA0AA] md:px-2.5 md:py-1"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                      }}
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Second Scroll Section (01 / OVERVIEW, 02 / ARCHITECTURE, 03 / OUTCOME) */}
          <section
            ref={secondSectionRef}
            aria-label="Project architecture details"
            className="px-5 pb-28 pt-4 md:px-7 md:pb-36 md:pt-8 lg:px-14"
          >
            <div className="w-full max-w-[440px] space-y-10 border-t border-white/12 pt-10">
              <div
                className={`space-y-9 ${
                  reducedMotion
                    ? ''
                    : 'transition-opacity duration-[250ms] ease-in-out'
                }`}
                style={{ opacity: contentVisible ? 1 : 0 }}
              >
                {project.scrollBlocks.map((block) => (
                  <div key={block.label}>
                    <h2
                      className="text-[#8B929E]"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                      }}
                    >
                      {block.label}
                    </h2>
                    <p className="mt-2.5 text-[15px] leading-[1.6] text-[#9AA0AA]">
                      {block.body}
                    </p>
                  </div>
                ))}

                {onOpenContact ? (
                  <div className="border-t border-white/10 pt-8">
                    <div
                      className="text-[#8B929E]"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                      }}
                    >
                      NEXT
                    </div>
                    <button
                      type="button"
                      onClick={onOpenContact}
                      className="mt-1 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 bg-transparent pr-3 text-[#E8EAEE] underline-offset-4 decoration-1 transition-colors duration-200 hover:text-white hover:underline focus-visible:outline-1 focus-visible:outline-white"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10.5px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                      }}
                    >
                      CONTACT →
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom-left scroll hint (shifts right-of-center on short landscape to keep text column unobstructed) */}
      <button
        ref={scrollHintRef}
        type="button"
        onClick={handleScrollDown}
        className="fixed bottom-3 left-5 z-30 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center bg-transparent pr-3 text-[#8B929E] transition-colors duration-200 hover:text-[#E8EAEE] focus-visible:outline-1 focus-visible:outline-white md:bottom-5 md:left-7 [@media(max-height:520px)]:bottom-2.5 [@media(max-height:520px)]:left-auto [@media(max-height:520px)]:right-40 [@media(max-height:520px)]:pr-0"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
        }}
      >
        ↓ SCROLL DOWN
      </button>

      {/* Bottom-right live camera parallax coordinates */}
      <div className="pointer-events-none fixed bottom-6 right-5 z-30 md:bottom-8 md:right-7">
        <span
          ref={coordsRef}
          className="tabular-nums text-[#8B929E]"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          X 0.000 / Y 0.000
        </span>
      </div>
    </div>
  );
}
