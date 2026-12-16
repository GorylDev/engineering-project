import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Olfunara, strona główna">
      <svg className="brand-mark" aria-hidden="true" viewBox="0 0 34 34">
        <circle cx="14.5" cy="17.5" r="5.6" fill="none" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="24" cy="22.5" r="2" fill="#f7abc4" />
      </svg>
      olfunara
    </Link>
  );
}
