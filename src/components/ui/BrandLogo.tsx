import React from 'react';

export const BRAND_LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-12-07_at_10.52.25_PM_76bb0326.jpeg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-8 h-8 rounded-xl',
  md: 'w-10 h-10 rounded-2xl',
  lg: 'w-12 h-12 rounded-2xl',
  xl: 'w-16 h-16 rounded-3xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`${SIZE_CLASSES[size]} overflow-hidden shrink-0 shadow-md shadow-teal-600/20 ring-1 ring-teal-500/25 bg-white flex items-center justify-center ${className}`}
    >
      <img
        src={BRAND_LOGO_SRC}
        alt="SkillSwap Logo"
        className="w-full h-full object-contain p-0.5"
        decoding="async"
      />
    </div>
  );
};
