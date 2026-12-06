import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BookSpineColor } from '../../types/readingWorld';

interface PixelImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  fallbackTitle?: string;
  spineColor?: BookSpineColor;
}

export const PixelImage: React.FC<PixelImageProps> = ({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[3/4]',
  fallbackTitle,
  spineColor = 'forest',
}) => {
  const [hasError, setHasError] = useState(false);

  const colorMap: Record<BookSpineColor, string> = {
    forest: 'bg-[#23422E] text-[#FDF8EE] border-[#1A3324]',
    burgundy: 'bg-[#5E2129] text-[#FDF8EE] border-[#3E271C]',
    chocolate: 'bg-[#3E271C] text-[#FDF8EE] border-[#2A1A12]',
    gold: 'bg-[#754E3B] text-[#FDF8EE] border-[#3E271C]',
    navy: 'bg-[#1E2D3D] text-[#FDF8EE] border-[#131D28]',
    plum: 'bg-[#4A253B] text-[#FDF8EE] border-[#2E1624]',
    terracotta: 'bg-[#7C3A27] text-[#FDF8EE] border-[#4E2316]',
    sage: 'bg-[#35523E] text-[#FDF8EE] border-[#213427]',
  };

  if (!src || hasError) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-between p-3 border-2 ${colorMap[spineColor]} ${aspectClass} ${className}`}
      >
        <div className="w-full border-t border-b border-[#E8A44A]/40 py-1 text-center">
          <span className="font-pixel text-[9px] tracking-wider text-[#F4C47C] uppercase">
            Ex Libris
          </span>
        </div>
        <div className="my-auto flex flex-col items-center text-center px-1">
          <BookOpen className="w-6 h-6 text-[#F4C47C] mb-1.5 opacity-90" />
          {fallbackTitle && (
            <span className="font-serif text-xs font-semibold leading-snug line-clamp-3 text-[#FDF8EE]">
              {fallbackTitle}
            </span>
          )}
        </div>
        <div className="w-full h-1 bg-[#E8A44A]/30" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#2A1A12] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover pixel-art-crisp"
      />
    </div>
  );
};
