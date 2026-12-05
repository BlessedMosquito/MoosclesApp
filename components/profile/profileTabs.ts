export type ProfileTab = 'account' | 'body' | 'goals';

export const PROFILE_TABS: { value: ProfileTab; label: string }[] = [
  { value: 'account', label: 'Account' },
  { value: 'body', label: 'Body' },
  { value: 'goals', label: 'Goals' },
];

export function isProfileTab(value: string | null): value is ProfileTab {
  return PROFILE_TABS.some((tab) => tab.value === value);
}
