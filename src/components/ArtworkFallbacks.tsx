import { useState } from 'react';
import { Flower2 } from 'lucide-react';

export function RangoliArtwork({ className = '' }: { className?: string }) {
  const petals12 = Array.from({ length: 12 }, (_, idx) => idx * 30);
  const petals24 = Array.from({ length: 24 }, (_, idx) => idx * 15);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#FBF3ED] via-[#F7EAE6] to-[#EFE8F6] ${className}`}
      role="img"
      aria-label="Sanskar Bharti and traditional floral petal rangoli mandala motif"
    >
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full max-w-[420px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="rangoliGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFDFB" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#F6E5DE" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E9DCF1" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="150" r="134" fill="url(#rangoliGlow)" stroke="#C98A92" strokeWidth="1.2" strokeDasharray="3 5" />
        <circle cx="200" cy="150" r="118" stroke="#9B6B9E" strokeWidth="1" strokeOpacity="0.55" />
        <circle cx="200" cy="150" r="96" stroke="#D19A72" strokeWidth="1.5" strokeOpacity="0.65" />

        {petals24.map((deg) => (
          <g key={`outer-${deg}`} transform={`rotate(${deg} 200 150)`}>
            <path
              d="M200 28 C206 42, 206 54, 200 62 C194 54, 194 42, 200 28 Z"
              fill={deg % 30 === 0 ? '#D98E9A' : '#E7B194'}
              fillOpacity="0.82"
            />
            <circle cx="200" cy="22" r="2.2" fill="#6B2748" fillOpacity="0.6" />
          </g>
        ))}

        {petals12.map((deg) => (
          <g key={`mid-${deg}`} transform={`rotate(${deg} 200 150)`}>
            <path
              d="M200 66 C214 84, 212 104, 200 116 C188 104, 186 84, 200 66 Z"
              fill={deg % 60 === 0 ? '#B89AD0' : '#F0A899'}
              fillOpacity="0.72"
              stroke="#6B2748"
              strokeOpacity="0.25"
              strokeWidth="0.9"
            />
            <circle cx="200" cy="76" r="2.5" fill="#FFFDFB" />
          </g>
        ))}

        {petals12.map((deg) => (
          <g key={`inner-${deg}`} transform={`rotate(${deg + 15} 200 150)`}>
            <path
              d="M200 110 C207 120, 207 132, 200 140 C193 132, 193 120, 200 110 Z"
              fill="#6B2748"
              fillOpacity="0.78"
            />
          </g>
        ))}

        <circle cx="200" cy="150" r="28" fill="#FFFDFB" stroke="#C98A92" strokeWidth="1.5" />
        <circle cx="200" cy="150" r="17" fill="#E6A498" fillOpacity="0.85" />
        <circle cx="200" cy="150" r="7" fill="#6B2748" />

        {[
          [82, 54],
          [318, 54],
          [82, 246],
          [318, 246],
        ].map(([cx, cy], i) => (
          <g key={`diya-${i}`}>
            <ellipse cx={cx} cy={cy + 6} rx="12" ry="5" fill="#C9885B" fillOpacity="0.85" />
            <path
              d={`M${cx} ${cy - 7} C${cx + 4} ${cy - 1}, ${cx + 4} ${cy + 4}, ${cx} ${cy + 5} C${cx - 4} ${cy + 4}, ${cx - 4} ${cy - 1}, ${cx} ${cy - 7} Z`}
              fill="#F3B552"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function SpecialOccasionsArtwork({ className = '' }: { className?: string }) {
  const garlands = Array.from({ length: 7 }, (_, i) => 56 + i * 48);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#FBF1EE] via-[#FAF5EF] to-[#F1EAF6] ${className}`}
      role="img"
      aria-label="Traditional Indian ceremonial mango-leaf toran and floral kalash illustration"
    >
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full max-w-[420px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M44 48 Q200 96 356 48"
          stroke="#8C536A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {garlands.map((x, idx) => (
          <g key={x}>
            <line x1={x} y1={66 + Math.sin((idx / 6) * Math.PI) * 16} x2={x} y2={132 + (idx % 2) * 16} stroke="#C9966B" strokeWidth="1.2" />
            <circle cx={x} cy={88 + Math.sin((idx / 6) * Math.PI) * 14} r="7" fill="#E89D8B" />
            <circle cx={x} cy={106 + Math.sin((idx / 6) * Math.PI) * 14} r="6.5" fill="#F2C2B8" />
            <circle cx={x} cy={124 + Math.sin((idx / 6) * Math.PI) * 14} r="5.5" fill="#C4ABD9" />
            <path
              d={`M${x} ${136 + (idx % 2) * 16} C${x + 6} ${145 + (idx % 2) * 16}, ${x + 4} ${156 + (idx % 2) * 16}, ${x} ${160 + (idx % 2) * 16} C${x - 4} ${156 + (idx % 2) * 16}, ${x - 6} ${145 + (idx % 2) * 16}, ${x} ${136 + (idx % 2) * 16} Z`}
              fill="#7A9B76"
              fillOpacity="0.82"
            />
          </g>
        ))}
        <circle cx="200" cy="212" r="46" fill="#FFFDFB" stroke="#DEC9C4" strokeWidth="1.2" />
        <path
          d="M180 218 C180 202, 220 202, 220 218 C220 234, 210 242, 200 242 C190 242, 180 234, 180 218 Z"
          fill="#D48B6A"
          fillOpacity="0.88"
        />
        <ellipse cx="200" cy="202" rx="14" ry="5" fill="#E8B899" />
        <circle cx="200" cy="191" r="10" fill="#B66B7A" fillOpacity="0.85" />
        <path d="M188 197 Q174 184 180 174 Q192 183 194 195 Z" fill="#7A9B76" />
        <path d="M212 197 Q226 184 220 174 Q208 183 206 195 Z" fill="#7A9B76" />
      </svg>
    </div>
  );
}

interface MediaFrameProps {
  imageSrc?: string;
  artworkVariant?: 'rangoli' | 'special-occasions';
  alt: string;
  fallbackTitle: string;
  className?: string;
  imgClassName?: string;
}

export function MediaFrame({
  imageSrc,
  artworkVariant,
  alt,
  fallbackTitle,
  className = '',
  imgClassName = '',
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (artworkVariant === 'rangoli' && (!imageSrc || hasError)) {
    return <RangoliArtwork className={className} />;
  }

  if (artworkVariant === 'special-occasions' && (!imageSrc || hasError)) {
    return <SpecialOccasionsArtwork className={className} />;
  }

  if (!imageSrc || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FBF1EE] via-[#F7EFEA] to-[#F1EAF6] p-6 text-center ${className}`}
      >
        <Flower2 className="h-8 w-8 text-[#6B2748]/70" aria-hidden="true" />
        <span className="font-display text-xl font-semibold text-[#2D1E26]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`h-full w-full object-cover ${imgClassName}`}
    />
  );
}
