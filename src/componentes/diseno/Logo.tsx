import Link from "next/link";

/** Fruto de borojó estilizado: redondo, café, con hoja naranja. */
export function IconoBorojo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 8c1-4 4-6 8-6-1 4-4 6-8 6Z" fill="#f97316" />
      <circle cx="16" cy="19" r="11" fill="#5b2c1a" />
      <ellipse cx="12" cy="15" rx="3" ry="2" fill="#7c5a4a" opacity="0.8" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 rounded-md font-titulo text-2xl font-semibold tracking-tight"
    >
      <IconoBorojo />
      <span>Borojó</span>
    </Link>
  );
}
