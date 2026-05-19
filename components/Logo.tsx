import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="inline-flex flex-col leading-none">
      <span className="font-heading text-2xl font-semibold tracking-tight text-gray-900">
        Wigs <span className="text-brand-600">by Ebahi</span>
      </span>
      <span className="text-[9px] uppercase tracking-[0.35em] text-gray-400 mt-0.5">
        Premium Quality Wigs
      </span>
    </Link>
  );
}
