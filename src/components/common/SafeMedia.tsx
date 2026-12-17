import React, { useState } from 'react';

interface SafeAvatarProps {
  src?: string;
  name: string;
  sizeClass?: string;
}

export const SafeAvatar: React.FC<SafeAvatarProps> = ({
  src,
  name,
  sizeClass = 'w-9 h-9',
}) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (!src || failed) {
    return (
      <span
        aria-label={name}
        className={`${sizeClass} rounded-full bg-indigo-tint text-on-indigo-tint border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center font-label text-label-md font-semibold shrink-0`}
      >
        {initials || 'LF'}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0`}
    />
  );
};

interface SafeBookCoverProps {
  src?: string;
  title: string;
  author: string;
  category: string;
}

const COVER_GRADIENTS: Record<string, string> = {
  'Computer Science': 'from-[#002046] to-[#1B365D]',
  Architecture: 'from-[#2A3342] to-[#4B41E1]',
  Literature: 'from-[#1B4332] to-[#2D6A4F]',
  'Physics & Math': 'from-[#321C00] to-[#6B4423]',
  Systems: 'from-[#1E293B] to-[#334155]',
};

export const SafeBookCover: React.FC<SafeBookCoverProps> = ({
  src,
  title,
  author,
  category,
}) => {
  const [failed, setFailed] = useState(false);
  const gradient = COVER_GRADIENTS[category] ?? 'from-[#002046] to-[#4B41E1]';

  if (!src || failed) {
    return (
      <div
        aria-label={`${title} cover`}
        className={`w-20 h-28 rounded-sm bg-gradient-to-br ${gradient} text-white p-2 flex flex-col justify-between shrink-0 border border-light-outline-variant dark:border-dark-outline-variant select-none`}
      >
        <span className="font-mono text-[9px] uppercase tracking-wider opacity-80 truncate">
          {category}
        </span>
        <span className="font-headline text-[11px] font-bold leading-tight line-clamp-3">
          {title}
        </span>
        <span className="font-body text-[9px] opacity-85 truncate">{author}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} cover`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-20 h-28 rounded-sm object-cover shrink-0 border border-light-outline-variant dark:border-dark-outline-variant"
    />
  );
};
