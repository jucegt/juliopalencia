import { LaptopIcon, MoonIcon, SunIcon } from '@lucide/astro';

export const contact = {
  href: 'mailto:hola@juliopalencia.com',
};

export const themes = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
  { value: 'system', label: 'System', icon: LaptopIcon },
];
