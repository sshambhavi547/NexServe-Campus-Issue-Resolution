import { CampusMap } from '@/components/map/CampusMap';

export function CampusMapPage() {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-slate-50">Campus map</h1>
      <CampusMap />
    </div>
  );
}
