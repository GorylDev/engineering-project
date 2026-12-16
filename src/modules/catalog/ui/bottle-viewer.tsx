"use client";

import { RotateCcw } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { PerfumePreview } from "../preview-types";
import "./bottle.css";

function Box({ part, label }: { part: string; label?: string }) {
  return (
    <div className={`bottle-box ${part}`}>
      <div className="face front">
        {label && (
          <div className="bottle-label">
            <b>o.</b>
            <span>{label}</span>
          </div>
        )}
      </div>
      <div className="face back">{label && <span>olfunara</span>}</div>
      <div className="face left" />
      <div className="face right" />
      <div className="face top" />
      <div className="face bottom" />
    </div>
  );
}

const initialAngle = 333;

export default function BottleViewer({ name, family }: Pick<PerfumePreview, "name" | "family">) {
  const [angle, setAngle] = useState(initialAngle);
  const drag = useRef<{ x: number; angle: number } | null>(null);
  const control = useId();
  return (
    <div className="bottle-viewer" data-family={family}>
      <div
        className="bottle-stage"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, angle };
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const movement =
            (360 * (event.clientX - drag.current.x)) / event.currentTarget.clientWidth;
          setAngle(((Math.round(drag.current.angle + movement) % 360) + 360) % 360);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div className="bottle-model" style={{ transform: `rotateX(-10deg) rotateY(${angle}deg)` }}>
          <Box part="glass-body" label={name} />
          <Box part="collar" />
          <Box part="cap" />
        </div>
      </div>
      <div className="viewer-controls">
        <label htmlFor={control}>Obróć flakon</label>
        <input
          id={control}
          type="range"
          min="0"
          max="360"
          value={angle}
          aria-valuetext={`${angle}°`}
          onChange={(event) => setAngle(event.target.valueAsNumber)}
        />
        <button
          type="button"
          onClick={() => setAngle(initialAngle)}
          aria-label="Przywróć ustawienie flakonu"
        >
          <RotateCcw aria-hidden="true" size={18} />
        </button>
      </div>
    </div>
  );
}
