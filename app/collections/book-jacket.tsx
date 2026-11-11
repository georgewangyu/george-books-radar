import type { CSSProperties } from "react";
import type { Book } from "@/lib/books";

const coverColors = [
  ["#3a5144", "#f4e5b9"], ["#b94e35", "#fff0c9"],
  ["#d5b752", "#343f35"], ["#2d4456", "#e9ded1"],
  ["#e8d9cb", "#8a332b"], ["#6c3c44", "#f1dbb5"],
] as const;
const coverStyles: Record<string, { colors: number; art: number; title?: string }> = {
  exhalation: { colors: 0, art: 0 },
  "creativity-inc": { colors: 1, art: 1 },
  "the-three-body-problem": { colors: 3, art: 2 },
  range: { colors: 2, art: 3 },
  "tomorrow-and-tomorrow-and-tomorrow": { colors: 4, art: 4, title: "Tomorrow, and Tomorrow, and Tomorrow" },
};

export function BookJacket({ book, small = false }: { book: Book; small?: boolean }) {
  const hash = [...book.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const design = coverStyles[book.id] ?? { colors: hash % coverColors.length, art: hash % 5 };
  const colors = coverColors[design.colors];
  const style = { "--jacket": colors[0], "--jacket-ink": colors[1] } as CSSProperties;
  return (
    <div className={`br-jacket br-art-${design.art}${small ? " br-jacket-small" : ""}`} style={style} aria-hidden="true">
      <div className="br-jacket-face">
        <span className="br-jacket-author">{book.author}</span>
        <strong className="br-jacket-title">{design.title ?? book.title}</strong>
        <svg className="br-jacket-art" viewBox="0 0 160 120" fill="none">
          {design.art === 0 && <g stroke="currentColor" strokeWidth="1.2">{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx="80" cy="60" rx={18 + i * 6} ry={10 + i * 5} transform={`rotate(${i * 8} 80 60)`} />)}</g>}
          {design.art === 1 && <g fill="currentColor"><circle cx="52" cy="46" r="27" /><path d="M74 18h55v55H74zM30 100l32-42 33 42z" /><circle cx="116" cy="95" r="15" /></g>}
          {design.art === 2 && <g stroke="currentColor"><circle cx="79" cy="62" r="41" /><circle cx="79" cy="62" r="54" strokeDasharray="2 6" /><circle cx="33" cy="34" r="14" fill="currentColor" /><circle cx="112" cy="91" r="22" fill="currentColor" /><circle cx="110" cy="20" r="8" /></g>}
          {design.art === 3 && <g stroke="currentColor" strokeWidth="9">{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${25 + i * 25} 100V${62 - i * 11}`} />)}<path d="M18 47L138 14" strokeWidth="2" /></g>}
          {design.art === 4 && <g stroke="currentColor" strokeWidth="3">{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M10 ${22 + i * 16}Q45 ${i * 16 - 4} 80 ${22 + i * 16}T150 ${22 + i * 16}`} />)}</g>}
        </svg>
        <span className="br-jacket-foot">{book.shelf}</span>
      </div>
    </div>
  );
}
