const PATHS = {
  undo: 'M5.5 3 2.500 6l3 3M2.500 6H9a4 4 0 0 1 0 8H6',
  redo: 'm10.500 3 3 3-3 3M13.500 6H7a4 4 0 0 0 0 8h3',
  down: 'm4 6 4 4 4-4',
  check: 'm3 8.500 3.200 3L13 4.500',
  plus: 'M8 3v10M3 8h10',
  minus: 'M3 8h10',
  close: 'm4 4 8 8M12 4l-8 8',
  search: 'M7 11.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9ZM10.300 10.300 14 14',
  panel: 'M2.500 3h11v10h-11zM6.500 3v10',
  info: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 7.300v3.500M8 5.100v.1',
};
export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className="icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
