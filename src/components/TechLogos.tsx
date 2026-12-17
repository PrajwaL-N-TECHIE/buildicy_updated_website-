import type { SVGProps } from "react";

export function ReactLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="2.2" fill="#61DAFB" />
      <ellipse cx="12" cy="12" rx="10" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="3.8"
        stroke="#61DAFB"
        strokeWidth="1.4"
        transform="rotate(60 12 12)"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="3.8"
        stroke="#61DAFB"
        strokeWidth="1.4"
        transform="rotate(120 12 12)"
      />
    </svg>
  );
}

export function PythonLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H6s-3-.3-3 4.3 2.6 4.4 2.6 4.4h1.6v-2.1s-.1-2.6 2.5-2.6h4.4s2.4 0 2.4-2.3V4.3S16.9 2 11.9 2Zm-2.4 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"
        fill="#3776AB"
      />
      <path
        d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2H12v-.6h6s3 .3 3-4.3-2.6-4.4-2.6-4.4h-1.6v2.1s.1 2.6-2.5 2.6H9.9s-2.4 0-2.4 2.3v3.9S7.1 22 12.1 22Zm2.4-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"
        fill="#FFD43B"
      />
    </svg>
  );
}

export function TypeScriptLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
      <path
        d="M13.5 11.6h-2.3V19H9.3v-7.4H7V10h6.5v1.6Zm6.3 5.2c0 1.5-1.1 2.4-3 2.4-1.1 0-2.2-.3-2.8-.7v-1.7c.7.4 1.7.8 2.6.8.8 0 1.3-.3 1.3-.8 0-.5-.4-.8-1.5-1.2-1.4-.5-2.3-1.2-2.3-2.5 0-1.4 1.1-2.3 2.8-2.3 1 0 1.9.2 2.5.5l-.5 1.5c-.6-.3-1.3-.5-2-.5-.7 0-1.1.3-1.1.7 0 .5.4.7 1.4 1.1 1.5.5 2.4 1.2 2.4 2.7Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function OpenAILogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M22.28 9.82a5.98 5.98 0 0 0-.51-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 10.69 0a5.98 5.98 0 0 0-5.77 4.15 6 6 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A6 6 0 0 0 13.26 24a5.98 5.98 0 0 0 5.77-4.15 6 6 0 0 0 4-2.9 6.05 6.05 0 0 0-.75-7.13ZM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .4-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.5 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.08 4.78 2.76a.77.77 0 0 0 .79 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.75 19.95a4.5 4.5 0 0 1-6.15-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.85-5.83-3.38 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.68Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86 6.29 11.7a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.46a.79.79 0 0 0-.4.68l.01 6.72Zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
    </svg>
  );
}

export function NextJsLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="10" fill="#0F172A" />
      <path
        d="M8.5 16.5V7.8l8.8 11.4"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M15.5 7.8v5.5" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function NodeJsLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 2 3.5 6.9v9.8L12 21.6l8.5-4.9V6.9L12 2Z"
        fill="#539E43"
      />
      <path
        d="M12 16.4c-1.8 0-2.9-.8-3.1-2.1h1.5c.2.5.7.8 1.6.8 1 0 1.5-.4 1.5-1s-.5-.9-1.7-1.1c-1.8-.3-2.7-.9-2.7-2.2 0-1.3 1.1-2.2 2.8-2.2 1.6 0 2.7.8 2.9 2h-1.5c-.2-.5-.6-.8-1.4-.8-.9 0-1.4.4-1.4.9 0 .5.4.8 1.6 1 1.8.3 2.8.9 2.8 2.3 0 1.4-1.1 2.4-2.9 2.4Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function DockerLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M13.5 9.5h2.2v2h-2.2v-2Zm-2.7 0H13v2h-2.2v-2Zm-2.7 0h2.2v2H8.1v-2Zm-2.7 0h2.2v2H5.4v-2Zm5.4-2.5H13v2h-2.2V7Zm-2.7 0h2.2v2H8.1V7Zm2.7-2.5H13v2h-2.2v-2Zm9.9 6.2c-.5-.3-1.6-.4-2.4-.2-.1-.9-.7-1.6-1.4-2.1l-.3-.2-.2.3c-.4.6-.5 1.6-.3 2.3.1.4.3.7.6 1-.5.3-1.1.4-1.7.4H3.1l-.1.5c-.2 1.7.2 3.4 1.1 4.8 1.1 1.6 2.8 2.5 5 2.5 4.8 0 8.3-2.2 10-6.2.7 0 2.1 0 2.8-1.4 0-.1.1-.3.2-.5l-.4-.2Z"
        fill="#2496ED"
      />
    </svg>
  );
}

export function CloudAwsLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M6.8 15.2A4.3 4.3 0 0 1 7.6 6.7a5.2 5.2 0 0 1 9.9 1.2 3.7 3.7 0 0 1-.4 7.3H6.8Z"
        fill="#F59E0B"
        opacity="0.2"
        stroke="#EA580C"
        strokeWidth="1.6"
      />
      <path
        d="M4.5 18.2c4.4 2.3 10.2 2.3 14.8-.1"
        stroke="#EA580C"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="m17.5 17.3 2 .6-.8 1.9"
        stroke="#EA580C"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TailwindLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3.9.9 2 2 4.6 2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.7 7.1 14.6 6 12 6ZM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3.9.9 2 2 4.6 2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C10.7 13.1 9.6 12 7 12Z"
        fill="#06B6D4"
      />
    </svg>
  );
}

export function GitHubLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.8c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"
      />
    </svg>
  );
}

export function PostgresLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M17.2 6.1C15.8 4.4 13.7 4 12 4.3c-1.7-.3-3.8.1-5.2 1.8-1.7 2.1-1.5 5.4-.4 7.7.7 1.5 1.9 2.4 2.7 2.9v2.8c0 .8.7 1.5 1.5 1.5h2.8c.8 0 1.5-.7 1.5-1.5v-2.8c.8-.5 2-1.4 2.7-2.9 1.1-2.3 1.3-5.6-.4-7.7Z"
        fill="#336791"
      />
      <circle cx="9.6" cy="10.2" r="1" fill="#FFFFFF" />
      <circle cx="14.4" cy="10.2" r="1" fill="#FFFFFF" />
      <path d="M12 12.3v5.4" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function AgentSparkLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 2.5 14.4 9.6 21.5 12l-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4L12 2.5Z"
        fill="#7C3AED"
      />
    </svg>
  );
}
