/** The three book illustrations share one transparent sprite sheet. */
export type BookKind = 'new' | 'review' | 'wrong';

export function BookArt({ kind }: { kind: BookKind }) {
  return <span aria-hidden="true" className={`book-art book-${kind}`} />;
}

export function StreakArt() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path fill="#fb834b" d="M16 2C25 5 29 13 28 18Q31 17 32 12C45 31 28 39 20 38C5 38 0 24 9 13Q8 18 12 19Q20 12 16 2" />
      <path fill="#ffd267" d="M21 17C24 23 30 25 28 32S12 39 12 30Q12 27 15 24L16 28Q21 24 21 17" />
    </svg>
  );
}

export function StarArt() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path fill="#ffc442" stroke="#f5ae30" strokeWidth="1.3" d="M17 5Q20 0 23 5L27 13L36 14Q41 15 37 20L31 26L32 35Q32 40 27 37L20 33L12 37Q7 39 8 34L9 26L3 20Q-1 15 5 14L13 13Z" />
      <path stroke="#fff1ab" strokeLinecap="round" strokeWidth="3" d="M15 17L19 9M10 18L11 18" />
    </svg>
  );
}

export function KeysArt() {
  return (
    <svg viewBox="0 0 44 40" aria-hidden="true">
      <rect x="1" y="7" width="42" height="29" rx="7" fill="#429b84" />
      <rect x="1" y="5" width="42" height="27" rx="7" fill="#69c2a3" />
      <path stroke="#fffef5" strokeWidth="3.3" strokeLinecap="round" d="M8 12h.5m6.5 0h.5m6.5 0h.5m6.5 0h.5m6.5 0h.5M11 18h.5m6.5 0h.5m6.5 0h.5m6.5 0h.5M14 25h16" />
    </svg>
  );
}
