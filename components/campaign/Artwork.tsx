import Image from "next/image";
import { useId } from "react";

/**
 * Original vector artwork for seasonal banners: gift boxes with gold ribbons, a gold palm frond (Los Cabos), a few
 * sparkles and a warm light behind real catalog photos on white tiles. No stock photos, no generated people.
 */
export type ArtProduct = { id: number; img: string; name: string };

function Gift({ box, lid, className, id }: { box: string; lid: string; className?: string; id: string }) {
  return (
    <svg viewBox="0 0 120 114" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f3dfa6" /><stop offset=".5" stopColor="#d4b26a" /><stop offset="1" stopColor="#a8833a" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={box} /><stop offset="1" stopColor={box} stopOpacity=".86" /></linearGradient>
      </defs>
      <ellipse cx="60" cy="110" rx="54" ry="4" fill="#000" opacity=".28" />
      <rect x="9" y="42" width="102" height="66" rx="5" fill={`url(#${id}b)`} />
      <rect x="9" y="48" width="102" height="5" fill="#000" opacity=".1" />
      <rect x="3" y="28" width="114" height="20" rx="4" fill={lid} />
      <rect x="52" y="28" width="16" height="80" fill={`url(#${id}g)`} />
      <path d="M60 29C44 6 20 10 30 25c4 5 18 5 30 4Z" fill={`url(#${id}g)`} />
      <path d="M60 29C76 6 100 10 90 25c-4 5-18 5-30 4Z" fill={`url(#${id}g)`} />
      <path d="M60 29 48 44M60 29l12 15" stroke="#a8833a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="29" r="6.5" fill="#b8913f" />
    </svg>
  );
}

function Frond({ className }: { className?: string }) {
  // A stem along a curve with leaflets on both sides
  const leaves: string[] = [];
  for (let i = 1; i <= 13; i++) {
    const t = i / 14;
    const x = 10 + 200 * t, y = 12 + 95 * t * t;
    const len = 46 * Math.sin(Math.PI * (0.18 + 0.75 * t));
    leaves.push(`M${x.toFixed(1)} ${y.toFixed(1)}q${(len * 0.25).toFixed(1)} ${(-len * 0.9).toFixed(1)} ${(len * 0.15).toFixed(1)} ${(-len).toFixed(1)}`);
    leaves.push(`M${x.toFixed(1)} ${y.toFixed(1)}q${(len * 0.55).toFixed(1)} ${(len * 0.5).toFixed(1)} ${(len * 0.75).toFixed(1)} ${(len * 0.45).toFixed(1)}`);
  }
  return (
    <svg viewBox="0 0 230 130" className={className} fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
      <path d="M10 12Q110 18 210 107" strokeWidth="2.2" />
      {leaves.map((d, i) => <path key={i} d={d} strokeWidth="1.4" />)}
    </svg>
  );
}

const Sparkle = ({ className }: { className?: string }) => (
  <svg viewBox="-10 -10 20 20" className={className} aria-hidden><path d="M0-9C1-2 2-1 9 0 2 1 1 2 0 9-1 2-2 1-9 0-2-1-1-2 0-9Z" fill="currentColor" /></svg>
);

export function Artwork({ products, discount, compact = false }: { products: ArtProduct[]; discount: string; compact?: boolean }) {
  const id = useId().replace(/:/g, "");
  const [a, b, c] = products;
  const tile = "absolute overflow-hidden rounded-2xl bg-white p-2 shadow-[0_22px_40px_-16px_rgba(0,0,0,.55)] ring-1 ring-white/60";
  return (
    <div className={`relative isolate h-full w-full overflow-hidden ${compact ? "min-h-[12rem]" : "min-h-[21rem]"}`} aria-hidden>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_58%_58%,rgba(243,223,166,.42),rgba(212,178,106,.12)_45%,transparent_72%)]" />
      {!compact && <div className="absolute bottom-[5%] left-1/2 -z-10 h-12 w-[78%] -translate-x-1/2 rounded-[50%] bg-black/30 blur-2xl" />}
      <Frond className={`absolute text-[#d4b26a]/70 ${compact ? "-right-6 -top-3 w-40" : "-right-4 -top-2 w-64"}`} />
      <Frond className={`absolute -scale-x-100 text-[#d4b26a]/35 ${compact ? "-left-10 top-10 w-32" : "-left-8 top-16 w-48"}`} />
      <Sparkle className="absolute left-[18%] top-[14%] h-3 w-3 text-[#f3dfa6]" />
      <Sparkle className="absolute right-[30%] top-[30%] h-2 w-2 text-white/80" />
      <Sparkle className="absolute left-[46%] top-[8%] h-4 w-4 text-[#d4b26a]" />
      {b && <div className={`${tile} ${compact ? "left-[4%] top-[26%] h-[5.5rem] w-[5.5rem] -rotate-6" : "left-[6%] top-[27%] h-40 w-40 -rotate-6"}`}><Image src={b.img} alt="" fill sizes="150px" className="object-contain p-1.5" /></div>}
      {a && <div className={`${tile} z-10 ${compact ? "left-[26%] top-[8%] h-28 w-28" : "left-[30%] top-[13%] h-52 w-52"}`}><Image src={a.img} alt="" fill sizes="200px" className="object-contain p-2" /></div>}
      {c && <div className={`${tile} ${compact ? "left-[53%] top-[30%] h-[5.5rem] w-[5.5rem] rotate-6" : "right-[7%] top-[31%] h-40 w-40 rotate-6"}`}><Image src={c.img} alt="" fill sizes="150px" className="object-contain p-1.5" /></div>}
      <Gift id={`${id}a`} box="#ffffff" lid="#f4f1ea" className={`absolute z-20 ${compact ? "bottom-1 left-[12%] w-20" : "bottom-[7%] left-[14%] w-36"}`} />
      <Gift id={`${id}b`} box="#1d4a63" lid="#173b50" className={`absolute z-20 ${compact ? "bottom-1 right-[6%] w-16" : "bottom-[7%] right-[13%] w-28"}`} />
      <div className={`absolute z-30 flex flex-col items-center justify-center rounded-full bg-[conic-gradient(from_200deg,#f3dfa6,#d4b26a,#a8833a,#d4b26a,#f3dfa6)] text-navy-deep shadow-lg ring-4 ring-white/20 ${compact ? "right-3 top-4 h-16 w-16" : "right-6 top-6 h-24 w-24"}`}>
        <span className={`font-display font-extrabold leading-none ${compact ? "text-lg" : "text-[1.7rem]"}`}>{discount.split(" ")[0]}</span>
        <span className={`font-bold uppercase tracking-[0.18em] ${compact ? "text-[8px]" : "text-[10px]"}`}>{discount.split(" ")[1] ?? ""}</span>
      </div>
    </div>
  );
}
