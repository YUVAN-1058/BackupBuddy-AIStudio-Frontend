import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const iconSize = size === 'lg' ? 42 : size === 'sm' ? 28 : 34;
  const textClass =
    size === 'lg'
      ? 'text-2xl tracking-[-0.02em]'
      : size === 'sm'
        ? 'text-[15px] tracking-[-0.015em]'
        : 'text-lg tracking-[-0.02em]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="11" fill="#DDEBE3" />
        <rect
          x="0.75"
          y="0.75"
          width="38.5"
          height="38.5"
          rx="10.25"
          stroke="#B8D8CB"
          strokeWidth="1.5"
        />
        {/* Clean dual-corridor mark symbolizing shared route + backup ride */}
        <path
          d="M12 27.5C12 21.5 16.5 19 20.5 17C24.5 15 28 13.5 28 9.5"
          stroke="#527C68"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M12 27.5C12 23.5 18 22.5 22.5 21C25.5 20 28 18.2 28 14.5"
          stroke="#263B32"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.4"
        />
        <circle cx="12" cy="27.5" r="3.2" fill="#263B32" />
        <circle cx="28" cy="9.5" r="3.2" fill="#527C68" />
        <circle cx="28" cy="14.8" r="2.2" fill="#7EA693" />
      </svg>
      {showWordmark && (
        <span className={`font-display font-semibold text-[#263B32] ${textClass}`}>
          Backup Buddy
        </span>
      )}
    </span>
  );
};
