import React, { useState } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  ...rest
}) => {
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAE2D6] via-[#DFD5C5] to-[#C9B99F] text-[#4A453F] p-6 text-center ${className}`}
      >
        <div className="w-10 h-10 rounded-full border border-[#9A7B4F]/40 flex items-center justify-center mb-2">
          <span className="font-serif text-lg text-[#9A7B4F]">U</span>
        </div>
        <span className="text-xs font-medium tracking-wide uppercase text-[#4A453F]/80">
          {fallbackLabel || alt || 'URBAN SPACING INTERIORS'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setErrored(true)}
      {...rest}
    />
  );
};
