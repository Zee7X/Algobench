import * as k from "@/components/iso/iso-kit";
import { Dots, FaceText, IsoFigure, Line, Solid } from "@/components/iso/react/draw";
import type { Lang } from "@/lib/i18n";

// The home page figure: DSA is the foundation slab, backend and frontend stand on it.
const W = 520;
const H = 360;
const PLATE = { x: -120, y: -60, w: 240, d: 120, r: 8 };
const BASE = { x: -96, y: -40, w: 192, d: 80, r: 4 };
const BASE_H = 14;
const TOWERS = [
  { plan: { x: -82, y: -28, w: 64, d: 56, r: 3 }, h: 52, label: "BACKEND" },
  { plan: { x: 18, y: -28, w: 64, d: 56, r: 3 }, h: 36, label: "FRONTEND" },
];

const P = k.fitProjection([...k.boxCorners(PLATE, -14, 0), ...k.boxCorners(BASE, 0, BASE_H + 60)], W, H, { pad: 22, azimuth: 40 });

export function HeroFigure({ lang }: { lang: Lang }) {
  const screws = k.corners(PLATE, 10);
  const top = BASE_H;
  return (
    <div className="hero-figure">
    <IsoFigure width={W} height={H} label={lang === "id" ? "Fondasi struktur data dan algoritma, dengan backend dan frontend berdiri di atasnya." : "A foundation of data structures and algorithms, with backend and frontend standing on it."}>
      <path className="iso-halo" d={k.haloOf(PLATE, -14, 12, P)} />
      {k.corners(PLATE, 22).map(([x, y]) => (
        <Solid key={`${x},${y}`} paths={k.cylinder(x, y, 6, -14, 3, P, 24)} tone="lo" />
      ))}
      <Solid paths={k.slabOf(PLATE, -11, 11, P, 8, 1.4)} tone="mid" />
      <Line d={k.planOutline(k.insetPlan(PLATE, 5), 0, P)} tone="lo" />
      <Dots points={screws.map(([x, y]) => k.iso([x, y, 0], P))} size={0.5} />
      <Solid paths={k.slabOf(BASE, 0, BASE_H, P, 4, 0.8)} tone="hi" inner={<Line d={k.sideSeam(BASE, 7, P, 4)} tone="faint" />} />
      <FaceText transform={k.sideMatrix([BASE.x + BASE.w, 0], 9.4, P, "right")} size={5.4} tone="mid" anchor="middle">
        {lang === "id" ? "FONDASI · DSA" : "FOUNDATION · DSA"}
      </FaceText>
      {TOWERS.map((tower) => (
        <g key={tower.label}>
          <Solid paths={k.slabOf(tower.plan, top, tower.h, P, 3, 0.6)} tone="hi" />
          <Line d={k.planOutline(k.insetPlan(tower.plan, 4), top + tower.h, P, 3)} tone="faint" />
          <FaceText transform={k.sideMatrix([tower.plan.x + tower.plan.w, tower.plan.y + tower.plan.d / 2], top + tower.h / 2 + 2, P, "right")} size={5.4} tone="mid" anchor="middle">
            {tower.label}
          </FaceText>
        </g>
      ))}
    </IsoFigure>
    </div>
  );
}
