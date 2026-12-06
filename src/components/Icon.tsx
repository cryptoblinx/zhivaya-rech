import type { SVGProps } from "react";

const PATHS = {
  today: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  units: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7.5h8M8 11h5" />
    </>
  ),
  alphabet: (
    <>
      <path d="M3 19 8 5l5 14M4.8 14h6.4" />
      <path d="M15.5 10.5a3 3 0 0 1 5.5 1.7V19M21 15.2c-3.6-.6-6 .2-6 2s2.6 2.4 6-.6" />
    </>
  ),
  reader: (
    <>
      <path d="M2.5 5.5c3-1.3 6.2-1.3 9.5.7v13.3c-3.3-2-6.5-2-9.5-.7z" />
      <path d="M21.5 5.5c-3-1.3-6.2-1.3-9.5.7v13.3c3.3-2 6.5-2 9.5-.7z" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="2.5" width="6" height="11.5" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v4M8.5 21.5h7" />
    </>
  ),
  volume: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4" />
    </>
  ),
  refresh: <path d="M19.5 8.5A8 8 0 0 0 4.6 9M4.5 15.5A8 8 0 0 0 19.4 15M19.5 4v4.5H15M4.5 20v-4.5H9" />,
  volumeOff: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </>
  ),
  slow: (
    <>
      <path d="M4 15a8 8 0 0 1 16 0" />
      <path d="M12 15 8.5 10.5M3 19h18" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  play: <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />,
  flame: <path d="M12 21.5c-4 0-6.5-2.7-6.5-6.2 0-3.6 2.6-5.6 3.6-8.8 2.1 1.3 3 3.2 3 4.9 1.1-.6 1.9-1.9 2-3.4 2.4 1.9 4.4 4.3 4.4 7.3 0 3.5-2.5 6.2-6.5 6.2z" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  sprout: (
    <>
      <path d="M12 21v-9" />
      <path d="M12 12c0-4-3-6.5-7.5-6.5 0 4 3 6.5 7.5 6.5zM12 14c0-3.6 2.6-6 6.5-6 0 3.6-2.6 6-6.5 6z" />
    </>
  ),
  chevronLeft: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  back: <path d="M19.5 12h-15m6.5-6.5L4.5 12l6.5 6.5" />,
  chevronRight: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  translate: (
    <>
      <path d="M3 5.5h10M8 3.5v2M5 5.5c.8 3.4 3 6 6.5 7.5M11 5.5c-.8 3.4-3 6-6.5 7.5" />
      <path d="m12.5 21 4-10 4 10M13.8 18h5.4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  chat: <path d="M4 5.5h16v10.5H9.5L5 20v-4H4z" />,
  send: <path d="M4 12 20 4l-4 16-4.5-6.5zM11.5 13.5 20 4" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
