/**
 * Concept Preview Artwork for Project 03 — GameHub.
 * Storefront architecture & localStorage library schematic (not a real product screenshot).
 */
export function GameHubVisual() {
  const modules = [
    { label: 'Catalog', detail: '50 Curated Titles' },
    { label: 'Discovery', detail: 'Search · Genre · Sort' },
    { label: 'Commerce', detail: 'Cart · Wishlist · Checkout' },
    { label: 'Library', detail: 'Owned & Recently Viewed' },
  ];

  return (
    <div className="relative flex h-full min-h-[290px] flex-col justify-between overflow-hidden rounded-sm border border-[var(--jdds-border-hairline)] bg-[#080b15] p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#818cf8]">
          CONCEPT PREVIEW // STOREFRONT ARCHITECTURE
        </span>
        <span className="font-mono text-[10px] text-[var(--jdds-text-muted)]">
          localStorage State
        </span>
      </div>

      {/* Storefront Wireframe Preview */}
      <div className="my-5 space-y-3">
        <div className="flex items-center justify-between rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0d1221] px-3 py-2 font-mono text-[10px] text-[var(--jdds-text-muted)]">
          <span>SEARCH_CATALOG [50 TITLES]</span>
          <span className="text-[#818cf8]">GENRE FILTER · SORT</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {modules.map((mod) => (
            <div
              key={mod.label}
              className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0b101d] p-3"
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#818cf8]">
                {mod.label}
              </span>
              <span className="mt-1 block font-sans text-xs text-[var(--jdds-text-secondary)]">
                {mod.detail}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] text-[var(--jdds-text-muted)]">
        <span>Zero-Framework Vanilla JS</span>
        <span className="text-[#818cf8]">Client Persistence</span>
      </div>
    </div>
  );
}
