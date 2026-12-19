import { CATEGORIES, type ActionDef, type CategoryId } from './types';

const files = import.meta.glob<{ default: ActionDef }>(['./*/*.ts', '!./*/*.test.ts'], { eager: true });
const byPath = Object.entries(files).map(([path, m]) => ({ path, a: m.default }));

/** Urutan menu mengikuti docs/FORMULAS.md. */
const ORDER = `sum average max-min median mode weighted arithmetic sum-row plus-minus average-row running-total subtotal sumproduct round round-multiple mod
sum-by-group average-by-group count-by-group max-by-group sum-if count-if count-filled count-distinct sum-between-dates
percent-of-total percent-change discount add-tax remove-tax margin target
lookup lookup-two exists compare-lists range-lookup lookup-last all-matches
if levels multi-if replace-code fix-errors mark-empty overdue
dedupe mark-duplicates trim case text-to-number text-to-date remove-blank-rows fill-down replace-text clean phone
join split-name split take before-after count-length pad-zero contains mask auto-code rupiah-text spell-number
age date-diff workdays date-add date-part date-name month-end week-quarter days-left work-hours time-decimal
sort filter top-n rank rank-group unique random numbering
monthly cross total-row merge-sheets split-sheets transpose unpivot
payment schedule future-value saving-goal depreciation feasibility break-even
summary stdev correlation trend histogram percentile outliers compare-groups`.split(/\s+/);

export const ACTIONS: ActionDef[] = ORDER.map((id) => byPath.find((x) => x.a.id === id)!.a);
export const actionsIn = (c: CategoryId) => ACTIONS.filter((a) => a.category === c);
export const actionById = (id: string) => ACTIONS.find((a) => a.id === id);
export { CATEGORIES };
