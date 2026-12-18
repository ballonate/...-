import { useState } from 'react';
import { ASSETS } from '../data/seedData';

interface CatLogoProps {
  size?: number;
  className?: string;
}

/**
 * Displays the generated four-color geometric cat mascot with a crisp inline SVG fallback.
 */
export function CatLogo({ size = 44, className = '' }: CatLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        role="img"
        aria-label="قطّي الحارس"
      >
        <path d="M16 26L14 10L28 19H16V26Z" fill="#4285F4" />
        <path d="M48 26L50 10L36 19H48V26Z" fill="#EA4335" />
        <rect x="14" y="20" width="36" height="32" rx="16" fill="#FBBC05" />
        <path
          d="M32 20H34C42.8366 20 50 27.1634 50 36C50 44.8366 42.8366 52 34 52H32V20Z"
          fill="#34A853"
        />
        <circle cx="24" cy="34" r="3.2" fill="#2F2118" />
        <circle cx="40" cy="34" r="3.2" fill="#2F2118" />
        <path
          d="M28 41C29.5 43 34.5 43 36 41"
          stroke="#2F2118"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M32 37.5L29.5 39.8H34.5L32 37.5Z" fill="#EA4335" />
      </svg>
    );
  }

  return (
    <img
      src={ASSETS.catLogo}
      alt="شعار القطة الصغيرة بأربعة ألوان"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      style={{ width: size, height: size }}
      className={`rounded-xl object-cover shrink-0 bg-[#FAF7F2] ${className}`}
    />
  );
}

export function FourColorBar({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1 ${className}`} aria-hidden="true">
      <span className="h-1 flex-1 rounded-full bg-[#4285F4]" />
      <span className="h-1 flex-1 rounded-full bg-[#EA4335]" />
      <span className="h-1 flex-1 rounded-full bg-[#FBBC05]" />
      <span className="h-1 flex-1 rounded-full bg-[#34A853]" />
    </div>
  );
}
