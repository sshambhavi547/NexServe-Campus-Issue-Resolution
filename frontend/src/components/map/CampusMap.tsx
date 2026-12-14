/**
 * Placeholder for the Phase 3 "Campus Operations Map" feature described in the
 * project brief (Building → Floor → Room picker, open-issue counts per building).
 * Swap this out for a real map/SVG floor-plan implementation later.
 */
export function CampusMap() {
  return (
    <div className="flex h-80 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 dark:border-ink-700 bg-surface-card dark:bg-ink-800 text-center">
      <span className="text-sm font-medium text-ink-900 dark:text-slate-50">Campus map coming soon</span>
      <p className="max-w-xs text-xs text-slate-400">
        This will let you pick Building → Floor → Room and see open-issue counts across
        campus, as outlined in Phase 3 of the project plan.
      </p>
    </div>
  );
}
