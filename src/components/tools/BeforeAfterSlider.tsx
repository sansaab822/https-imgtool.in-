"use client";

import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel?: string;
  afterLabel?: string;
  checkerboard?: boolean;
  backdropStyle?: React.CSSProperties;
}

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel = "Original",
  afterLabel = "Processed",
  checkerboard = false,
  backdropStyle,
}: BeforeAfterSliderProps) {
  const [splitPct, setSplitPct] = useState(50);
  const dragging = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateFromClientX = (clientX: number) => {
      if (!boxRef.current) return;
      const rect = boxRef.current.getBoundingClientRect();
      const pct = Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100));
      setSplitPct(pct);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      updateFromClientX(e.clientX);
    };

    const onUp = () => {
      dragging.current = false;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div
      ref={boxRef}
      onPointerDown={(e) => {
        dragging.current = true;
        const rect = e.currentTarget.getBoundingClientRect();
        const pct = Math.max(2, Math.min(98, ((e.clientX - rect.left) / rect.width) * 100));
        setSplitPct(pct);
      }}
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 select-none touch-none cursor-ew-resize ${
        checkerboard ? "checkerboard-bg" : "bg-slate-100 dark:bg-slate-950"
      }`}
      style={backdropStyle}
    >
      {/* After Image (Full Background) */}
      <img
        src={afterUrl}
        alt={afterLabel}
        className="w-full max-h-[480px] object-contain block pointer-events-none mx-auto"
      />

      {/* Before Image (Clipped on Left) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt={beforeLabel}
          className="w-full h-full max-h-[480px] object-contain block mx-auto bg-white dark:bg-slate-950"
        />
      </div>

      {/* Labels */}
      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#171614]/85 text-white text-[11px] font-semibold backdrop-blur-sm pointer-events-none">
        {beforeLabel}
      </span>
      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0f6b56]/90 text-white text-[11px] font-semibold backdrop-blur-sm pointer-events-none">
        {afterLabel}
      </span>

      {/* Divider Line & Grab Handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)] pointer-events-none"
        style={{ left: `${splitPct}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-slate-900 shadow-lg border border-slate-200 flex items-center justify-center">
          <MoveHorizontal className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
