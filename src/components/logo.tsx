export function Logo() {
  return (
    <p className="flex items-center gap-3 font-bold tracking-tight">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8">
        <rect width="32" height="32" rx="7" className="fill-teal-800" />
        <path
          d="M9 23c0-7 14-5 14-12"
          className="fill-none stroke-white stroke-3"
          strokeLinecap="round"
        />
        <circle cx="9" cy="23" r="3.5" className="fill-white" />
        <circle cx="23" cy="10" r="4.5" className="fill-amber-400" />
      </svg>
      Service Request Operations
    </p>
  );
}
