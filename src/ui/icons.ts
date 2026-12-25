/**
 * Thư viện SVG Icons vector độc quyền cho dự án "Ai Bị Hút?"
 * Tuân thủ nghiêm ngặt DESIGN.md: Không dùng Emoji hệ thống, nét viền mận đậm #6B3A5B.
 * Unified spec: viewBox="0 0 24 24", stroke-width="2.2", round caps/joins.
 */

const svg = (body: string, extraClass = ''): string =>
  `<svg class="ui-icon ui-svg-icon${extraClass ? ` ${extraClass}` : ''}" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icons = {
  ufo: svg(
    '<ellipse cx="12" cy="12" rx="10" ry="4.5" /><path d="M7 12 C7 7, 17 7, 17 12" /><circle cx="12" cy="7" r="1.5" fill="currentColor" /><line x1="8" y1="16" x2="6" y2="20" /><line x1="16" y1="16" x2="18" y2="20" />'
  ),

  list: svg(
    '<line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />'
  ),

  settings: svg(
    '<circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />'
  ),

  presentation: svg(
    '<rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /><polygon points="10 8 15 10 10 12 10 8" fill="currentColor" />'
  ),

  debug: svg(
    '<path d="M12 2a4 4 0 0 0-4 4v2H6a2 2 0 0 0-2 2v2h2v4a6 6 0 0 0 12 0v-4h2v-2a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z" /><line x1="9" y1="13" x2="15" y2="13" />'
  ),

  users: svg(
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />'
  ),

  refresh: svg(
    '<path d="M23 4v6h-6" /><path d="M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />'
  ),

  camera: svg(
    '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" />'
  ),

  plus: svg('<line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />'),

  edit: svg('<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />'),

  trash: svg(
    '<polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />'
  ),

  chevronDown: svg('<polyline points="6 9 12 15 18 9" />', 'chevron'),

  close: svg('<line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />'),

  dice: svg(
    '<rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8" cy="8" r="1.5" fill="currentColor" /><circle cx="16" cy="16" r="1.5" fill="currentColor" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /><circle cx="16" cy="8" r="1.5" fill="currentColor" /><circle cx="8" cy="16" r="1.5" fill="currentColor" />'
  ),

  check: svg('<polyline points="20 6 9 17 4 12" />'),

  sparkle: svg(
    '<path d="M12 2l2.4 6.8L21 12l-6.6 3.2L12 22l-2.4-6.8L3 12l6.6-3.2z" fill="currentColor" opacity="0.25" /><path d="M12 2l2.4 6.8L21 12l-6.6 3.2L12 22l-2.4-6.8L3 12l6.6-3.2z" />'
  ),

  palette: svg(
    '<circle cx="13.5" cy="6.5" r="1.5" fill="currentColor" /><circle cx="17.5" cy="10.5" r="1.5" fill="currentColor" /><circle cx="8.5" cy="7.5" r="1.5" fill="currentColor" /><circle cx="6.5" cy="12.5" r="1.5" fill="currentColor" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.8-.7 1.8-1.7 0-.4-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.8-1.7H16c3.3 0 6-2.7 6-6 0-5.5-4.5-9.3-10-9.3z" />'
  ),

  paste: svg(
    '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" />'
  ),

  sound: svg(
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />'
  ),

  moreHorizontal: svg(
    '<circle cx="12" cy="12" r="1.5" fill="currentColor" /><circle cx="19" cy="12" r="1.5" fill="currentColor" /><circle cx="5" cy="12" r="1.5" fill="currentColor" />'
  ),

  wave: svg(
    '<path d="M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 5-3 7 0" /><path d="M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 5-3 7 0" />'
  ),

  claw: svg(
    '<path d="M12 2v6" /><path d="M7 8h10" /><path d="M7 8c-2 3-2 7 1 9" /><path d="M17 8c2 3 2 7-1 9" /><path d="M12 8c0 3 0 6 0 8" />'
  ),

  pelican: svg(
    '<circle cx="8" cy="9" r="4" /><path d="M12 9c3 0 7 2 8 5-3 2-6 2-8 0" /><path d="M6 13c-2 3-1 7 2 8h8" />'
  ),

  dog: svg(
    '<path d="M6 4l2 5h8l2-5-3 1-5-1-4 1z" /><path d="M8 9v5a4 4 0 0 0 8 0V9" /><circle cx="10" cy="12" r="1" fill="currentColor" /><circle cx="14" cy="12" r="1" fill="currentColor" /><path d="M12 14v1" />'
  ),

  flower: svg(
    '<circle cx="12" cy="12" r="3" /><path d="M12 2a4 4 0 0 0-4 4c0 2 2 3 4 3s4-1 4-3a4 4 0 0 0-4-4z" /><path d="M12 22a4 4 0 0 0 4-4c0-2-2-3-4-3s-4 1-4 3a4 4 0 0 0 4 4z" /><path d="M2 12a4 4 0 0 0 4 4c2 0 3-2 3-4s-1-4-3-4a4 4 0 0 0-4 4z" /><path d="M22 12a4 4 0 0 0-4-4c-2 0-3 2-3 4s1 4 3 4a4 4 0 0 0 4-4z" />'
  ),

  // Wave 5A.2 unified icon set additions
  chartBar: svg(
    '<line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /><line x1="3" y1="20" x2="21" y2="20" />'
  ),

  trophy: svg(
    '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />'
  ),

  alert: svg(
    '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />'
  ),

  bolt: svg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />'),

  history: svg(
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" />'
  ),

  upload: svg(
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />'
  ),

  download: svg(
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />'
  ),

  save: svg(
    '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />'
  ),

  music: svg(
    '<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />'
  ),

  sun: svg(
    '<circle cx="12" cy="12" r="4" /><line x1="12" y1="2" x2="12" y2="4" /><line x1="12" y1="20" x2="12" y2="22" /><line x1="4.93" y1="4.93" x2="6.34" y2="6.34" /><line x1="17.66" y1="17.66" x2="19.07" y2="19.07" /><line x1="2" y1="12" x2="4" y2="12" /><line x1="20" y1="12" x2="22" y2="12" /><line x1="4.93" y1="19.07" x2="6.34" y2="17.66" /><line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />'
  ),

  leaf: svg(
    '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />'
  ),

  snowflake: svg(
    '<line x1="2" y1="12" x2="22" y2="12" /><line x1="12" y1="2" x2="12" y2="22" /><path d="M20 16l-4-4 4-4" /><path d="M4 8l4 4-4 4" /><path d="M16 4l-4 4-4-4" /><path d="M8 20l4-4 4 4" />'
  ),

  wind: svg(
    '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" /><path d="M9.6 4.6A2 2 0 1 1 11 8H2" /><path d="M12.6 19.4A2 2 0 1 0 14 16H2" />'
  ),

  male: svg(
    '<circle cx="10" cy="14" r="5" /><line x1="19" y1="5" x2="13.6" y2="10.4" /><polyline points="14 5 19 5 19 10" />'
  ),

  female: svg(
    '<circle cx="12" cy="9" r="5" /><line x1="12" y1="14" x2="12" y2="21" /><line x1="9" y1="18" x2="15" y2="18" />'
  ),

  genderNeutral: svg(
    '<circle cx="12" cy="8" r="4" /><path d="M5 20a7 7 0 0 1 14 0" />'
  ),

  graduationCap: svg(
    '<path d="M22 10L12 5 2 10l10 5 10-5z" /><path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5" />'
  ),

  shuffle: svg(
    '<polyline points="16 3 21 3 21 8" /><line x1="4" y1="20" x2="21" y2="3" /><polyline points="21 16 21 21 16 21" /><line x1="15" y1="15" x2="21" y2="21" /><line x1="4" y1="4" x2="9" y2="9" />'
  ),

  broom: svg(
    '<path d="M19 5l-7 7" /><path d="M5 19l4.5-1.5L14 13l-3-3-4.5 4.5L5 19z" /><path d="M11 10l3 3" />'
  ),

  checkCircle: svg(
    '<circle cx="12" cy="12" r="9" /><polyline points="8.5 12.5 11 15 15.5 9.5" />'
  ),

  xCircle: svg(
    '<circle cx="12" cy="12" r="9" /><line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />'
  ),

  star: svg(
    '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />'
  ),

  heart: svg(
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />'
  ),

  sliders: svg(
    '<line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />'
  ),

  box: svg(
    '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />'
  ),

  layers: svg(
    '<polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />'
  ),

  pause: svg('<rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />'),

  building: svg(
    '<path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M9 21v-4h6v4" /><line x1="9" y1="10" x2="9.01" y2="10" /><line x1="15" y1="10" x2="15.01" y2="10" />'
  ),

  scale: svg(
    '<line x1="12" y1="3" x2="12" y2="21" /><path d="M5 7h14" /><path d="M5 7l-3 7h6l-3-7z" /><path d="M19 7l-3 7h6l-3-7z" /><line x1="8" y1="21" x2="16" y2="21" />'
  ),

  flame: svg(
    '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />'
  ),

  gem: svg(
    '<polygon points="6 3 18 3 22 9 12 21 2 9 6 3" /><polyline points="2 9 22 9" /><polyline points="12 21 8 9 6 3" /><polyline points="12 21 16 9 18 3" />'
  ),

  paw: svg(
    '<circle cx="11" cy="5" r="1.5" /><circle cx="16" cy="7" r="1.5" /><circle cx="6.5" cy="8.5" r="1.5" /><circle cx="18.5" cy="12" r="1.5" /><path d="M12 10c-3 0-5 2.5-5 5.5A2.5 2.5 0 0 0 9.5 18c1 0 1.7-.5 2.5-.5s1.5.5 2.5.5a2.5 2.5 0 0 0 2.5-2.5C17 12.5 15 10 12 10z" />'
  ),
};
