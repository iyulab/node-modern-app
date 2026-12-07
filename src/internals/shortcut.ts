/** 단축키 글(`mod+k`)을 읽는 한 곳 — 판정(`commands.ts`)과 표지(사이드바 «찾기»)가 같은 해석을 쓴다. */
export interface Shortcut {
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

export const isApplePlatform = (): boolean =>
  typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);

/** 모르는 꼴이면 `null`. `mod` 는 macOS 에서 ⌘, 그 밖에서 Ctrl 이다. */
export function readShortcut(spec: string, apple = isApplePlatform()): Shortcut | null {
  const parts = spec.toLowerCase().split('+').map((p) => p.trim()).filter(Boolean);
  const key = parts.pop();
  if (!key) return null;
  const want: Shortcut = { key, ctrl: false, meta: false, alt: false, shift: false };
  for (const m of parts) {
    if (m === 'mod') want[apple ? 'meta' : 'ctrl'] = true;
    else if (m === 'ctrl' || m === 'control') want.ctrl = true;
    else if (m === 'meta' || m === 'cmd') want.meta = true;
    else if (m === 'alt' || m === 'option') want.alt = true;
    else if (m === 'shift') want.shift = true;
    else return null;
  }
  return want;
}

const keyName = (key: string): string => (key.length === 1 ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1));

/** 보이는 표지 — macOS 는 기호를 붙여(`⌘K`), 그 밖은 낱말로(`Ctrl K`). */
export function shortcutText(spec: string, apple = isApplePlatform()): string {
  const s = readShortcut(spec, apple);
  if (!s) return '';
  const name = keyName(s.key);
  if (apple) return `${s.ctrl ? '⌃' : ''}${s.alt ? '⌥' : ''}${s.shift ? '⇧' : ''}${s.meta ? '⌘' : ''}${name}`;
  return [s.ctrl && 'Ctrl', s.alt && 'Alt', s.shift && 'Shift', s.meta && 'Meta', name].filter(Boolean).join(' ');
}

/** `aria-keyshortcuts` 값 — `Control+K`. */
export function ariaShortcut(spec: string, apple = isApplePlatform()): string {
  const s = readShortcut(spec, apple);
  if (!s) return '';
  return [s.ctrl && 'Control', s.alt && 'Alt', s.shift && 'Shift', s.meta && 'Meta', keyName(s.key)].filter(Boolean).join('+');
}
