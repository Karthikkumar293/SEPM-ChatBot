import { BookOpen, FileText } from 'lucide-react';
import { useState } from 'react';

const COVER_URLS: Record<'spm' | 'se', string> = {
  spm: '/src/assets/images/book_cover_spm_1796356209071.jpg',
  se: '/src/assets/images/book_cover_se_1796356209556.jpg',
};

interface BookCoverThumbProps {
  variant: 'spm' | 'se' | 'custom';
  title: string;
  size?: 'sm' | 'md';
}

export function BookCoverThumb({ variant, title, size = 'md' }: BookCoverThumbProps) {
  const [failed, setFailed] = useState(false);

  const dims = size === 'sm' ? 'h-16 w-12' : 'h-28 w-[5.25rem]';

  if (variant === 'custom' || failed) {
    return (
      <div
        className={`${dims} flex shrink-0 flex-col items-center justify-center rounded-xl border border-orange-500/25 bg-[#151210] text-orange-400`}
        aria-hidden="true"
      >
        {variant === 'custom' ? (
          <FileText className={size === 'sm' ? 'h-4 w-4' : 'h-6 w-6'} />
        ) : (
          <BookOpen className={size === 'sm' ? 'h-4 w-4' : 'h-6 w-6'} />
        )}
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#141417] shadow-[0_8px_20px_rgba(0,0,0,0.45)]`}
    >
      <img
        src={COVER_URLS[variant]}
        alt={`Hardcover edition illustration for ${title}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
