import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, FileText, X } from 'lucide-react';
import { PORTFOLIO_ACTS } from '@/lib/constants/acts';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { motion as motionTokens } from '@/design-system/tokens';
import { cn } from '@/lib/utils/cn';
import type { ActId } from '@/types/navigation';

interface MobileMenuProps {
  open: boolean;
  activeAct: ActId;
  onClose: () => void;
  onNavigate: (id: ActId) => void;
  onResumeAction: () => void;
}

export function MobileMenu({
  open,
  activeAct,
  onClose,
  onNavigate,
  onResumeAction,
}: MobileMenuProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const mainEl = document.getElementById('main-content') as (HTMLElement & { inert?: boolean }) | null;
    if (mainEl) mainEl.inert = true;

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      if (mainEl) mainEl.inert = false;
      prevFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motionTokens.duration.fast }}
          className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#05070b] px-[var(--jdds-gutter)] pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-4">
            <div className="flex flex-col">
              <span className="font-display text-sm font-semibold tracking-[0.18em] text-[#f4f6fa]">
                JASWANTH®
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--jdds-text-muted)]">
                Navigation // Index
              </span>
            </div>
            <IconButton
              ref={closeBtnRef}
              aria-label="Close navigation menu"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </IconButton>
          </div>

          <nav aria-label="Mobile acts" className="my-auto py-8">
            <ul className="space-y-3">
              {PORTFOLIO_ACTS.map((item) => {
                const isActive = activeAct === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        onClose();
                      }}
                      className={cn(
                        'flex w-full cursor-pointer items-baseline justify-between gap-4 border-b border-[var(--jdds-border-hairline)] py-3 text-left transition-colors duration-200',
                        isActive ? 'text-[#f4f6fa]' : 'text-[var(--jdds-text-secondary)] hover:text-[#f4f6fa]',
                      )}
                    >
                      <span className="flex shrink-0 items-baseline gap-3">
                        <span className="font-mono text-xs text-[#60a5fa]">
                          {item.actNumber}
                        </span>
                        <span className="font-display text-2xl font-medium tracking-[-0.02em]">
                          {item.label}
                        </span>
                      </span>
                      <span className="text-right font-mono text-[9px] uppercase leading-tight tracking-[0.1em] text-[var(--jdds-text-muted)]">
                        {item.subtitle}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex flex-col gap-3 border-t border-[var(--jdds-border-hairline)] pt-5 sm:flex-row">
            <Button
              variant="secondary"
              className="w-full justify-between"
              leftIcon={<FileText className="h-3.5 w-3.5" />}
              onClick={() => {
                onResumeAction();
                onClose();
              }}
            >
              Resume
            </Button>
            <Button
              variant="primary"
              className="w-full justify-between"
              rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              onClick={() => {
                onNavigate('connection');
                onClose();
              }}
            >
              Connect
            </Button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
