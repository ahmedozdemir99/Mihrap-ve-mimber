import React, { useEffect, useRef, useState } from 'react';
import '@fontsource/aref-ruqaa/400.css';

/** Soluk örneğin üstünden parmakla geçerek rika yazma çalışması. */
export function RikaPad({ samples, arabic = false }: { samples: string[]; arabic?: boolean }) {
  const font = arabic ? "'Amiri', 'Noto Naskh Arabic', serif" : "'Aref Ruqaa', serif";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [sample, setSample] = useState(samples[0]);
  const [guide, setGuide] = useState(true);

  const clear = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  };
  useEffect(clear, [sample]);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * (canvas.width / rect.width), (event.clientY - rect.top) * (canvas.height / rect.height)] as const;
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] p-3">
      <div className="text-sm font-semibold text-[#064E3B]">{arabic ? 'Arapça yazma tahtası' : 'Rika yazma tahtası'}</div>
      <div className="flex flex-wrap gap-1.5" dir="rtl">
        {samples.map((item) => (
          <button key={item} type="button" aria-pressed={item === sample} onClick={() => setSample(item)}
            className="min-h-11 min-w-11 rounded-lg border border-[#D4CBB4] bg-white px-2 text-xl text-[#1F1C18] aria-pressed:border-[#064E3B] aria-pressed:bg-[#EEF7F3]"
            style={{ fontFamily: font }}>{item}</button>
        ))}
      </div>
      <div className="relative aspect-[2/1] w-full overflow-hidden rounded-lg border border-[#D4CBB4] bg-white">
        <div className="pointer-events-none absolute inset-x-0 top-[68%] border-t border-dashed border-[#C5B99E]" />
        {guide && (
          <div dir="rtl" className="pointer-events-none absolute inset-0 grid place-items-center text-7xl text-[#D4CBB4]"
            style={{ fontFamily: font }}>{sample}</div>
        )}
        <canvas ref={canvasRef} width={600} height={300} aria-label={`${sample} yazma alanı`}
          className="absolute inset-0 h-full w-full touch-none"
          onPointerDown={(event) => {
            const context = event.currentTarget.getContext('2d');
            if (!context) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drawing.current = true;
            context.lineWidth = 7; context.lineCap = 'round'; context.lineJoin = 'round'; context.strokeStyle = '#1B2420';
            context.beginPath(); context.moveTo(...point(event));
          }}
          onPointerMove={(event) => {
            if (!drawing.current) return;
            const context = event.currentTarget.getContext('2d');
            context?.lineTo(...point(event)); context?.stroke();
          }}
          onPointerUp={() => { drawing.current = false; }}
          onPointerCancel={() => { drawing.current = false; }} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={clear} className="min-h-11 rounded-lg border border-[#D4CBB4] bg-white px-3 text-xs font-semibold">Sil</button>
        <button type="button" onClick={() => setGuide((v) => !v)} className="min-h-11 rounded-lg border border-[#D4CBB4] bg-white px-3 text-xs font-semibold">
          {guide ? 'Örneği gizle, ezberden yaz' : 'Örneği göster'}
        </button>
      </div>
    </div>
  );
}
