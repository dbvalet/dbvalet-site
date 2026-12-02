import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function PostgresIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 4.5c3.8 0 6.5 2 6.5 5.4 0 2.7-1.4 4.7-3 5.7v2.9c0 1.1-.8 2-1.8 2s-1.7-.9-1.7-2v-2.2" />
      <path d="M12 4.5C8.2 4.5 5.5 6.5 5.5 9.9c0 2.2 1.1 3.9 2.3 4.8" />
      <path d="M9.2 10.2c-.8 2.2-1.4 4.8-.6 6.8.5 1.2 1.8 1.5 2.6.8" />
      <circle cx="9.6" cy="9.2" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="14.4" cy="9.2" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function NeonIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      <path d="M8.5 15.5v-7l7 7v-7" />
    </svg>
  );
}

export function AwsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6.5 13.5c-1.8 0-3-1.2-3-2.8 0-1.5 1-2.6 2.5-2.8A4.6 4.6 0 0 1 15 6.8a3.4 3.4 0 0 1 5.5 2.7c0 2.2-1.7 4-4 4H6.5Z" />
      <path d="M5 17.5c4 2.2 10 2.2 14 0" />
      <path d="M17.5 16.5l2 1-1.3 1.8" />
    </svg>
  );
}

export function SupabaseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M13 3L5.5 13.5H12L11 21l7.5-10.5H12L13 3Z" />
    </svg>
  );
}

export function LocalhostIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3.5" y="4.5" width="17" height="12" rx="2" />
      <path d="M8 20h8M12 16.5V20" />
      <path d="M8 9.5l2 2-2 2M12.5 13.5h3" />
    </svg>
  );
}

export function ClaudeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function CodexIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <polygon points="12 3.5 19.5 7.75 19.5 16.25 12 20.5 4.5 16.25 4.5 7.75 12 3.5" />
      <path d="M9.5 9.5L7 12l2.5 2.5M14.5 9.5L17 12l-2.5 2.5" />
    </svg>
  );
}

export function CursorIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5.5 4.5L19 10.5l-6 2.2-2.2 6-5.3-14.2Z" />
    </svg>
  );
}

export function PsqlIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 7l5 5-5 5M12.5 17H19" />
    </svg>
  );
}

export function WriteRoleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" />
    </svg>
  );
}
