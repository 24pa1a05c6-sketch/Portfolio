import { useUniverse } from '@/app/providers/universeContext';
import { PORTFOLIO_ACTS } from '@/lib/constants/acts';
import { cn } from '@/lib/utils/cn';

export function ActIndicator() {
  const { activeAct, scrollToAct } = useUniverse();

  return (
    <aside
      aria-label="Section act progress"
      className="pointer-events-none fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 xl:flex"
    >
      {PORTFOLIO_ACTS.map((item) => {
        const isActive = activeAct === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToAct(item.id)}
            aria-label={`Jump to Act ${item.actNumber}: ${item.label}`}
            className="group pointer-events-auto relative flex h-5 w-7 cursor-pointer items-center justify-end"
          >
            <span
              className={cn(
                'pointer-events-none absolute right-8 whitespace-nowrap translate-x-2 rounded-xs border border-[var(--jdds-border-hairline)] bg-[#05070b]/95 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100',
                isActive ? 'text-[#f4f6fa]' : 'text-[var(--jdds-text-secondary)]',
              )}
            >
              {item.actNumber} // {item.label}
            </span>
            <span
              className={cn(
                'block h-px transition-all duration-300',
                isActive
                  ? 'w-6 bg-[#3b82f6] shadow-[0_0_8px_rgba(59,130,246,0.85)]'
                  : 'w-2.5 bg-[var(--jdds-border-strong)] group-hover:w-5 group-hover:bg-[var(--jdds-text-secondary)]',
              )}
            />
          </button>
        );
      })}
    </aside>
  );
}
