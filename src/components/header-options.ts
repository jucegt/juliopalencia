import { LaptopIcon, MoonIcon, SunIcon } from '@lucide/astro';
import { ui } from '@src/i18n/config';

export const themes = [
  { value: 'light', label: ui.light, icon: SunIcon },
  { value: 'dark', label: ui.dark, icon: MoonIcon },
  { value: 'system', label: ui.system, icon: LaptopIcon },
];
