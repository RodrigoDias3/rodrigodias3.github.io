import type { Place } from "@/lib/festive/found";

/** Five masks on a 100 by 110 sheet. They have to be recognised at the size of the ball too. */
const art: Record<Place, React.ReactNode> = {
  // The careto of Podence: red tin, a sharp nose and a fringe of wool.
  about: (
    <>
      <path d="M12 40 4 8l15 14L27 0l12 18L50-3l11 21L73 0l8 22L96 8l-8 32Z" fill="#1fb866" />
      <path d="M16 38 14 14l14 12 8-16 14 14 14-14 8 16 14-12-2 24Z" fill="#ffc21a" />
      <path d="M14 34q36-18 72 0 4 46-36 74Q10 80 14 34Z" fill="#e2293f" />
      <path d="M22 48q12-9 22 2-11 7-22-2ZM78 48q-12-9-22 2 11 7 22-2Z" fill="#0a1613" />
      <path d="M50 42 39 78h22Z" fill="#a3142a" /><path d="M50 42 39 78h11Z" fill="#ff6b78" />
      <path d="M37 88q13 6 26 0" fill="none" stroke="#0a1613" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  work: (
    <>
      <path d="M50 44C36 20 40 4 52-4q12 20 6 48Z" fill="#ff5fae" /><path d="M44 44C22 30 20 14 26 4q18 12 26 38Z" fill="#2f8bff" /><path d="M56 44c22-14 24-30 18-40Q56 16 50 42Z" fill="#1fb866" />
      <path d="M50 42Q26 28 3 40q0 38 27 42 14 0 20-15 6 15 20 15 27-4 27-42-23-12-47 2Z" fill="#8d63ff" />
      <path d="M50 42Q26 28 3 40q0 38 27 42 14 0 20-15 6 15 20 15 27-4 27-42-23-12-47 2Z" fill="none" stroke="#ffc21a" strokeWidth="5" />
      <path d="M17 56q13-12 25 3-13 11-25-3ZM83 56q-13-12-25 3 13 11 25-3Z" fill="#0a1613" /><path d="m50 34 7 9-7 9-7-9Z" fill="#ffc21a" />
    </>
  ),
  journey: (
    <>
      <path d="M13 50 8 4l28 20q14-4 28 0L92 4l-5 46q3 44-37 56-40-12-37-56Z" fill="#22242e" />
      <path d="m16 15 13 11-10 10ZM84 15 71 26l10 10Z" fill="#ff5fae" />
      <path d="M19 50q14-10 25 5-15 10-25-5ZM81 50q-14-10-25 5 15 10 25-5Z" fill="#d2ff3a" /><path d="M32 44v13M68 44v13" stroke="#22242e" strokeWidth="5" />
      <path d="M42 70h16l-8 9Z" fill="#ff5fae" /><path d="M50 78v5q-6 9-14 4M50 83q6 9 14 4M30 74 8 69M30 80 9 85M70 74l22-5M70 80l21 5" fill="none" stroke="#f4f4f4" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  tools: (
    <>
      <path d="M50 2Q90 4 88 50q-4 46-38 58Q16 96 12 50 10 4 50 2Z" fill="#f7f5ee" /><path d="M13 40Q14 4 50 2q36 2 37 38Q74 20 50 20T13 40Z" fill="#22242e" />
      <path d="M22 52q10-10 21 0-11 8-21 0ZM78 52q-10-10-21 0 11 8 21 0Z" fill="#0a1613" />
      <path d="m32 60 6 14q-6 9-12 0Z" fill="#2f8bff" /><circle cx="73" cy="70" r="7" fill="#ff9bb0" />
      <path d="M40 86q10-9 20 0-10 10-20 0Z" fill="#e2293f" /><path d="M24 40q8-7 17-4M76 40q-8-7-17-4" fill="none" stroke="#22242e" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  beyond: (
    <>
      <path d="m50 0 9 17L75 7l1 19 20-2-9 18 15 12-17 10 8 18-20-1-3 19-16-11-13 15L38 91 21 99l-1-19-19 0 9-17L-2 52l16-11L6 24l19 2L27 7l15 10Z" fill="#ff7a2f" />
      <circle cx="50" cy="53" r="34" fill="#ffc21a" /><path d="M50 19a34 34 0 0 1 0 68Z" fill="#ffd95e" />
      <path d="M26 48q10-10 20 1-11 8-20-1ZM74 48q-10-10-20 1 11 8 20-1Z" fill="#0a1613" />
      <path d="M50 48v16h-7" fill="none" stroke="#c25a00" strokeWidth="3.5" strokeLinecap="round" /><path d="M34 70q16 14 32 0" fill="none" stroke="#a3142a" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
};

export function MaskArt({ id, size, className }: { id: Place; size?: number; className?: string }) {
  return <svg className={className} viewBox="-4 -6 108 118" width={size} height={size && (size * 118) / 108} aria-hidden="true">{art[id]}</svg>;
}
