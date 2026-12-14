import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, FileText, Menu } from 'lucide-react';
import { useUniverse } from '@/app/providers/universeContext';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { PORTFOLIO_ACTS } from '@/lib/constants/acts';
import { cn } from '@/lib/utils/cn';
import { MobileMenu } from './MobileMenu';
import { NavLink } from './NavLink';

interface NavbarProps {
  onResumeAction?: () => void;
}

export function Navbar({ onResumeAction }: NavbarProps) {
  const { activeAct, scrollToAct } = useUniverse();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 28);

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleResume = () => {
    if (onResumeAction) {
      onResumeAction();
      return;
    }
    scrollToAct('connection');
  };

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-[var(--jdds-ease-expo)]',
          scrolled
            ? 'border-b border-[var(--jdds-border-hairline)] bg-[#05070b]/84 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <Container size="wide" className="flex h-[72px] items-center justify-between gap-6">
          {/* Brand Identity */}
          <a
            href="#awakening"
            onClick={(e) => {
              e.preventDefault();
              scrollToAct('awakening');
            }}
            className="group flex items-center gap-3 focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1522] font-mono text-[10px] font-medium text-[#60a5fa] transition-colors duration-300 group-hover:border-[#3b82f6]"
            >
              J
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-sm font-semibold tracking-[0.16em] text-[#f4f6fa]">
                JASWANTH®
              </span>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--jdds-text-muted)]">
                Beyond The Code
              </span>
            </span>
          </a>

          {/* Desktop Act Navigation */}
          <nav aria-label="Primary portfolio acts" className="hidden items-center gap-6 lg:flex">
            {PORTFOLIO_ACTS.map((item) => (
              <NavLink
                key={item.id}
                href={item.href}
                actNumber={item.actNumber}
                label={item.label}
                active={activeAct === item.id}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToAct(item.id);
                }}
              />
            ))}
          </nav>

          {/* Actions & Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5">
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex"
              leftIcon={<FileText className="h-3.5 w-3.5" />}
              onClick={handleResume}
            >
              Resume
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="hidden sm:inline-flex"
              rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              onClick={() => scrollToAct('connection')}
            >
              Contact
            </Button>
            <IconButton
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </IconButton>
          </div>
        </Container>

        {/* Subtle Top Scroll-Progress Hairline (transform-only, zero layout shift) */}
        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#1d4ed8] via-[#3b82f6] to-[#60a5fa] opacity-80"
        />
      </header>

      <MobileMenu
        open={mobileOpen}
        activeAct={activeAct}
        onClose={() => setMobileOpen(false)}
        onNavigate={scrollToAct}
        onResumeAction={handleResume}
      />
    </>
  );
}
