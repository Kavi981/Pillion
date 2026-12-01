import React from 'react';

interface PillionLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'compact' | 'icon';
  showTagline?: boolean;
  className?: string;
  glow?: boolean;
}

export const PillionLogo: React.FC<PillionLogoProps> = ({
  size = 'md',
  variant = 'compact',
  showTagline = false,
  className = '',
  glow = true,
}) => {
  const sizeMap = {
    sm: { icon: 30, text: 'text-lg', badge: 'rounded-lg', gap: 'gap-2.5' },
    md: { icon: 38, text: 'text-xl', badge: 'rounded-xl', gap: 'gap-3' },
    lg: { icon: 50, text: 'text-2xl', badge: 'rounded-2xl', gap: 'gap-3.5' },
    xl: { icon: 68, text: 'text-3xl', badge: 'rounded-2xl', gap: 'gap-4' },
  };

  const { icon, text, gap } = sizeMap[size];

  return (
    <div className={`inline-flex items-center ${gap} select-none group ${className}`}>
      {/* Golden Squircle Emblem with Motorbike Rider + Pillion & Winding Highway */}
      <div className="relative flex-shrink-0 flex items-center justify-center">
        {glow && (
          <div
            className="absolute -inset-1 rounded-2xl bg-amber-500/30 blur-md opacity-75 group-hover:opacity-100 group-hover:bg-amber-400/45 transition-all duration-300 pointer-events-none"
            aria-hidden="true"
          />
        )}
        <svg
          width={icon}
          height={icon}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative transform transition-all duration-300 group-hover:scale-105 group-hover:-translate-y-0.5"
        >
          <defs>
            <linearGradient id="pBadgeGrad" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="35%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            <linearGradient id="pRoadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#FDE047" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* Squircle Badge Base */}
          <rect x="2" y="2" width="96" height="96" rx="24" fill="url(#pBadgeGrad)" />
          
          {/* Subtle Inner Top Rim */}
          <rect x="2" y="2" width="96" height="48" rx="24" fill="white" fillOpacity="0.22" />

          {/* S-Curve Winding Road in Background */}
          <path
            d="M 68 4 
               C 72 18, 64 26, 56 31
               C 46 37, 42 43, 35 52
               C 27 61, 16 71, 6 81
               L 6 88
               C 20 78, 33 66, 43 58
               C 52 51, 60 44, 68 36
               C 76 27, 81 16, 78 4 Z"
            fill="url(#pRoadGrad)"
          />

          {/* Motorcycle with Driver & Pillion (Silhouette) */}
          <g fill="#0F172A" transform="scale(0.8) translate(12, 10)">
            {/* Rear Wheel */}
            <circle cx="38" cy="85" r="13" stroke="#0F172A" strokeWidth="4" fill="none" />
            <circle cx="38" cy="85" r="5" fill="#0F172A" />

            {/* Front Wheel */}
            <circle cx="86" cy="85" r="13" stroke="#0F172A" strokeWidth="4" fill="none" />
            <circle cx="86" cy="85" r="5" fill="#0F172A" />

            {/* Chassis / Frame / Tank */}
            <path
              d="M 38 85 
                 L 50 74 
                 L 66 74 
                 L 86 85 
                 L 74 68 
                 L 62 68 
                 L 52 70 
                 L 42 80 
                 Z"
            />
            {/* Exhaust Pipe */}
            <path
              d="M 50 82 L 38 87 L 32 87"
              stroke="#0F172A"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Front Fork & Handlebars */}
            <path
              d="M 86 85 L 73 62 L 70 58"
              stroke="#0F172A"
              strokeWidth="3.6"
              strokeLinecap="round"
            />

            {/* Driver (Front Rider) */}
            <circle cx="66" cy="46" r="6.5" />
            <path
              d="M 66 52 
                 L 60 67 
                 L 54 75 
                 L 62 75 
                 L 68 66 
                 L 71 58 
                 Z"
            />
            <path
              d="M 64 55 L 71 60"
              stroke="#0F172A"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Pillion Passenger (Sitting Behind) */}
            <circle cx="51" cy="48" r="6" />
            <path
              d="M 51 54 
                 L 46 68 
                 L 42 76 
                 L 48 76 
                 L 52 67 
                 L 55 56 
                 Z"
            />
            <path
              d="M 50 58 L 60 62"
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Typography: Wordmark and Tagline */}
      {variant !== 'icon' && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-black tracking-tight text-white group-hover:text-amber-400 transition-colors duration-200 font-display ${text}`}
            >
              Pillion
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 group-hover:scale-125 transition-transform" />
          </div>
          {(variant === 'full' || showTagline) && (
            <span className="text-[9.5px] tracking-[0.22em] font-bold text-amber-500/95 uppercase mt-0.5 font-sans">
              Ride Together
            </span>
          )}
        </div>
      )}
    </div>
  );
};
