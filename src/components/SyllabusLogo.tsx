interface SyllabusLogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export function SyllabusLogo({ compact = false, showTagline = false }: SyllabusLogoProps) {
  return (
    <div className="inline-flex shrink-0 items-center gap-2.5 select-none">
      {/* Open academic book seamlessly unified with glowing AI neural crown */}
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-orange-500/35 bg-gradient-to-br from-[#1b120c] via-[#120d0a] to-[#0a0a0c] shadow-[0_0_18px_rgba(255,106,0,0.28)]">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sgpt-orange" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFC266" />
              <stop offset="50%" stopColor="#FF7A00" />
              <stop offset="100%" stopColor="#D93800" />
            </linearGradient>
          </defs>
          {/* Neural crown / AI brain arcs above open book */}
          <path
            d="M11 11.2C11 8.4 13.2 6.5 16 6.5C18.8 6.5 21 8.4 21 11.2"
            stroke="url(#sgpt-orange)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="16" cy="11.2" r="1.75" fill="#FFB347" />
          <circle cx="11.2" cy="11.4" r="1.35" fill="#FF6A00" />
          <circle cx="20.8" cy="11.4" r="1.35" fill="#FF6A00" />
          <path
            d="M12.5 11.3H14.3M17.7 11.3H19.5M16 6.7V9.4"
            stroke="#FF9A00"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Open Academic Book */}
          <path
            d="M5.5 16.2C8.8 15.2 12.6 15.7 16 17.6C19.4 15.7 23.2 15.2 26.5 16.2V24.6C23.1 23.5 19.4 23.9 16 25.8C12.6 23.9 8.9 23.5 5.5 24.6V16.2Z"
            stroke="url(#sgpt-orange)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M16 17.6V25.5"
            stroke="#FF8C24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {!compact && (
        <div className="min-w-0">
          <span className="font-display block whitespace-nowrap text-[15px] font-bold tracking-tight text-white">
            Syllabus<span className="text-[#FF7A1A]">GPT</span>
          </span>
          {showTagline && (
            <span className="block truncate text-[11px] text-zinc-400">
              Your Intelligent Academic AI Assistant
            </span>
          )}
        </div>
      )}
    </div>
  );
}
