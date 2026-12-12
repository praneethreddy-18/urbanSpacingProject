import React from 'react';

interface BrandLogoProps {
  name?: string;
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  name = 'URBAN SPACING INTERIORS',
  variant = 'dark',
  compact = false,
}) => {
  const parts = name.trim().split(/\s+/);
  const primary =
    parts.length > 2 ? parts.slice(0, -1).join(' ') : parts[0] || 'URBAN SPACING';
  const secondary =
    parts.length > 1 ? parts[parts.length - 1] : 'INTERIORS';

  const textColor = variant === 'light' ? 'text-[#FAF8F5]' : 'text-[#1F1D1B]';
  const subColor = variant === 'light' ? 'text-[#D9CEBD]' : 'text-[#9A7B4F]';
  const borderColor = variant === 'light' ? 'border-[#C9A978]/60' : 'border-[#9A7B4F]/60';
  const strokeColor = variant === 'light' ? '#C9A978' : '#9A7B4F';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative flex h-9 w-9 items-center justify-center border ${borderColor} bg-[#9A7B4F]/10`}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          {/* Architectural U-frame & spatial portal */}
          <path
            d="M7 7V20C7 22.76 9.24 25 12 25H20C22.76 25 25 22.76 25 20V7"
            stroke={strokeColor}
            strokeWidth="1.6"
          />
          <path
            d="M12.5 7V18.5H19.5V7"
            stroke={strokeColor}
            strokeWidth="1.3"
            opacity="0.75"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className={`font-serif text-base sm:text-lg tracking-[0.2em] font-semibold ${textColor}`}>
            {primary}
          </div>
          <div className={`text-[9px] tracking-[0.34em] uppercase mt-0.5 font-medium ${subColor}`}>
            {secondary}
          </div>
        </div>
      )}
    </div>
  );
};
