export type LibraryTab = 'workouts' | 'exercises' | 'templates';

export const LIBRARY_TABS: { value: LibraryTab; label: string }[] = [
  { value: 'workouts', label: 'Workouts' },
  { value: 'exercises', label: 'Exercises' },
  { value: 'templates', label: 'Templates' },
];

export const LIBRARY_SUBTITLES: Record<LibraryTab, string> = {
  workouts: 'Every workout you have logged.',
  exercises: 'Track how your lifts progress over time.',
  templates: 'Ready-made strength workouts.',
};

export function isLibraryTab(value: string | null): value is LibraryTab {
  return LIBRARY_TABS.some((tab) => tab.value === value);
}
