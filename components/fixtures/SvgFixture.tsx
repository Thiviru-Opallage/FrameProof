"use client";

import { useRef, useState } from "react";
import { MousePointer2, Move } from "lucide-react";

export function SvgFixture({ flawed }: { flawed: boolean }) {
  const [selected, setSelected] = useState(false);
  const [position, setPosition] = useState({ x: 165, y: 135 });
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  return (
    <div className="fixture-shell canvas-demo">
      <header className="demo-header">
        <span className="brand-mark">F.</span>
        <span>Canvas study</span>
        <span className="demo-header-end">Untitled composition</span>
      </header>
      <div className="canvas-layout">
        <aside className="canvas-side">
          <p className="caption">Composition / 01</p>
          <h1>Move the shape</h1>
          <p>Select the blue object, then drag it or use the arrow keys to adjust its position.</p>
          <div className="canvas-hint">
            <MousePointer2 size={17} /> Select <span>then</span> <Move size={17} /> move
          </div>
          <div className="position-readout">
            Position{" "}
            <strong data-testid="position">
              {position.x}, {position.y}
            </strong>
          </div>
        </aside>
        <div className="canvas-stage">
          <svg viewBox="0 0 620 480" aria-label="Interactive composition" role="img">
            <defs>
              <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#deded8" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="620" height="480" fill="url(#grid)" />
            <circle cx="420" cy="285" r="74" fill="#e8d9c7" />
            <rect
              x="365"
              y="85"
              width="105"
              height="105"
              rx="4"
              fill="#c7d2c2"
              transform="rotate(15 417 137)"
            />
            <g
              data-testid="movable-shape"
              role="button"
              aria-label="Blue shape"
              aria-pressed={selected}
              tabIndex={0}
              style={{ cursor: "grab", outline: "none" }}
              onClick={() => setSelected(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(true);
                }
                if (
                  selected &&
                  !flawed &&
                  ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
                ) {
                  e.preventDefault();
                  setPosition((p) => ({
                    x: p.x + (e.key === "ArrowRight" ? 10 : e.key === "ArrowLeft" ? -10 : 0),
                    y: p.y + (e.key === "ArrowDown" ? 10 : e.key === "ArrowUp" ? -10 : 0),
                  }));
                }
              }}
              onPointerDown={(e) => {
                setSelected(true);
                if (!flawed) {
                  (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
                  drag.current = {
                    x: e.clientX,
                    y: e.clientY,
                    startX: position.x,
                    startY: position.y,
                  };
                }
              }}
              onPointerMove={(e) => {
                if (drag.current) {
                  const scale =
                    620 / e.currentTarget.ownerSVGElement!.getBoundingClientRect().width;
                  setPosition({
                    x: Math.round(drag.current.startX + (e.clientX - drag.current.x) * scale),
                    y: Math.round(drag.current.startY + (e.clientY - drag.current.y) * scale),
                  });
                }
              }}
              onPointerUp={() => {
                drag.current = null;
              }}
            >
              <rect x={position.x} y={position.y} width="132" height="132" rx="8" fill="#416d88" />
              {selected && (
                <rect
                  x={position.x - 7}
                  y={position.y - 7}
                  width="146"
                  height="146"
                  rx="11"
                  fill="none"
                  stroke="#244e6b"
                  strokeWidth="2"
                  strokeDasharray="7 5"
                />
              )}
            </g>
          </svg>
          <div className="canvas-stage-foot">
            <span>Artboard 01 / 620 × 480</span>
            <span>{selected ? "Shape selected" : "Select an object"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
