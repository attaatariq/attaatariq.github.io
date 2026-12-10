// Inline SVG icon set (24px grid). Stroke icons inherit currentColor.
const stroke = (d) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const fill = (d) => `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${d}</svg>`;

const ICONS = {
  'arrow-right': stroke('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  'arrow-left': stroke('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  'arrow-up-right': stroke('<path d="M7 17 17 7M8 7h9v9"/>'),
  'arrow-up': stroke('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  'chevron-left': stroke('<path d="m15 18-6-6 6-6"/>'),
  'chevron-right': stroke('<path d="m9 18 6-6-6-6"/>'),
  download: stroke('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  mail: stroke('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
  phone: stroke('<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'),
  'map-pin': stroke('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: stroke('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  globe: stroke('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  copy: stroke('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),
  check: stroke('<path d="m5 12 5 5 9-10"/>'),
  close: stroke('<path d="M6 6l12 12M18 6 6 18"/>'),
  search: stroke('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  external: stroke('<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
  images: stroke('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>'),
  shield: stroke('<path d="M12 3 5 6v5c0 4.5 3 8.4 7 10 4-1.6 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>'),
  award: stroke('<circle cx="12" cy="9" r="6"/><path d="m8.5 13.8-1.5 7.2 5-2.5 5 2.5-1.5-7.2"/><path d="m10 9 1.5 1.5L14.5 7.5"/>'),
  layers: stroke('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  api: stroke('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'),
  building: stroke('<path d="M4 21V7l8-4 8 4v14"/><path d="M9 21v-5h6v5M8 10h.01M12 10h.01M16 10h.01M8 13.5h.01M12 13.5h.01M16 13.5h.01M2 21h20"/>'),
  cloud: stroke('<path d="M7 18a5 5 0 0 1-.6-9.96A6.5 6.5 0 0 1 19 9.5a4.25 4.25 0 0 1-.5 8.5H7Z"/><path d="m10 14 2-2 2 2M12 12v5"/>'),
  spark: stroke('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/><circle cx="12" cy="12" r="2"/>'),
  card: stroke('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>'),
  access: stroke('<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5V14M12 14l-3 6.5M12 14l3 6.5"/>'),
  device: stroke('<rect x="2" y="4" width="14" height="10" rx="2"/><rect x="16" y="8" width="6" height="12" rx="1.5"/><path d="M6 18h6M9 14v4"/>'),
  briefcase: stroke('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12.5h18"/>'),
  code: stroke('<path d="m8 8-4 4 4 4M16 8l4 4-4 4"/>'),
  pen: stroke('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>'),
  book: stroke('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>'),
  workflow: stroke('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.2 7.5 10.5 15M15.8 7.5 13.5 15M8.5 6h7"/>'),
  cart: stroke('<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6H17.5a2 2 0 0 0 2-1.55L21 8H7"/>'),
  users: stroke('<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M14.6 19a4.8 4.8 0 0 1 6.4-3.8"/>'),
  truck: stroke('<path d="M1.5 16V7.5A1.5 1.5 0 0 1 3 6h10.5v10"/><path d="M13.5 10h4.2l3.3 3.2V16H13.5"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/><path d="M8.5 17.5h7"/>'),
  'heart-pulse': stroke('<path d="M12 20.5S3.5 14.8 3.5 9.4A4.4 4.4 0 0 1 12 7.1 4.4 4.4 0 0 1 20.5 9.4c0 5.4-8.5 11.1-8.5 11.1Z"/><path d="M8.5 12h2.2l1.3-2.4 1.5 4.2 1.2-1.8H15.5"/>'),
  home: stroke('<path d="m3.5 11 8.5-7.5L20.5 11"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>'),
  megaphone: stroke('<path d="M3.5 11v2.5A2.5 2.5 0 0 0 6 16h1.2l1.3 3.5h2.2L9.5 16H11l8.5-3.5v-5L11 4H6a2.5 2.5 0 0 0-2.5 2.5V9"/><path d="M20 9.2v5.6"/>'),
  package: stroke('<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9M8 5.3l8 4.2"/>'),
  'hand-heart': stroke('<path d="M12 11.5c-1.4-1.6-3.8-1.3-4.8.3-1 1.5-.3 3.6 1.3 4.5L12 18l3.5-1.7c1.6-.9 2.3-3 1.3-4.5-1-1.6-3.4-1.9-4.8-.3Z"/><path d="M4 14.5V12a2 2 0 0 1 2-2h1.2M20 14.5V12a2 2 0 0 0-2-2h-1.2M5.5 19.5h13"/>'),
  paw: stroke('<circle cx="7" cy="8" r="2"/><circle cx="17" cy="8" r="2"/><circle cx="5.5" cy="13" r="1.8"/><circle cx="18.5" cy="13" r="1.8"/><path d="M9.2 14.2c.6-1.5 1.7-2.4 2.8-2.4s2.2.9 2.8 2.4c.7 1.7-.1 3.6-1.7 4.3a3.1 3.1 0 0 1-2.2 0c-1.6-.7-2.4-2.6-1.7-4.3Z"/>'),
  install: stroke('<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M12 7.5v7M9 12l3 3 3-3M10 18.5h4"/>'),
  refresh: stroke('<path d="M20 11a8 8 0 0 0-14.5-4.5L3 9M3 4v5h5M4 13a8 8 0 0 0 14.5 4.5L21 15M21 20v-5h-5"/>'),
  'wifi-off': stroke('<path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 12.6a10 10 0 0 1 4.3-2.4M19 12.6a10 10 0 0 0-2.3-1.6M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11 5.1"/><circle cx="12" cy="20" r=".8" fill="currentColor"/>'),
  sparkles: stroke('<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>'),
  linkedin: fill('<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/>'),
  github: fill('<path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3Z"/>'),
  x: fill('<path d="M18.9 1.5h3.68l-8.04 9.19L24 22.5h-7.4l-5.8-7.58-6.63 7.58H.48l8.6-9.83L0 1.5h7.59l5.24 6.93 6.07-6.93Zm-1.29 18.8h2.04L6.48 3.6H4.3L17.61 20.3Z"/>'),
  facebook: fill('<path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"/>'),
  instagram: stroke('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r=".6" fill="currentColor"/>'),
  whatsapp: fill('<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.17c-.25.71-1.47 1.3-2.04 1.38-.52.08-1.18.11-1.91-.12-.44-.14-.99-.33-1.71-.64-3.02-1.3-4.98-4.35-5.13-4.55-.15-.2-1.25-1.66-1.25-3.17s.79-2.25 1.07-2.56c.28-.3.61-.38.81-.38h.58c.19 0 .44-.07.69.53.25.61.85 2.1.93 2.25.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.39-.45.53-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.28.1 1.76.83 2.06.98.3.15.5.23.57.35.08.13.08.74-.17 1.45Z"/>')
};

export function icon(name, extraClass = '') {
  const svg = ICONS[name] || ICONS.sparkles;
  return extraClass ? svg.replace('class="icon"', `class="icon ${extraClass}"`) : svg;
}
