import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface AspectOption {
  label: string;
  /** lebar / tinggi. 0 = ikuti bentuk asli gambar */
  ratio: number;
}

interface Props {
  file: File | null;
  title: string;
  aspects: AspectOption[];
  /** lebar hasil dalam piksel */
  outWidth: number;
  /** cover = gambar selalu memenuhi bingkai; contain = gambar boleh lebih kecil dari bingkai (untuk logo) */
  mode?: 'cover' | 'contain';
  format?: 'jpeg' | 'png';
  onCancel: () => void;
  onDone: (dataUrl: string) => void;
}

const MAX_ZOOM = 6;

/** Editor foto sederhana: geser, perbesar/perkecil, pilih bentuk bingkai, lalu simpan sesuai ukuran tampil. */
export function ImageCropperModal({ file, title, aspects, outWidth, mode = 'cover', format = 'jpeg', onCancel, onDone }: Props) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState('');
  const [aspectIdx, setAspectIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [boxW, setBoxW] = useState(480);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    if (!file) {
      setImg(null);
      return;
    }
    setError('');
    setZoom(1);
    setOff({ x: 0, y: 0 });
    setAspectIdx(0);
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => setImg(im);
    im.onerror = () => setError('Berkas ini tidak dapat dibaca sebagai gambar. Gunakan JPG, PNG, atau WebP.');
    im.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!file) return;
    const measure = () => {
      const w = wrapRef.current?.clientWidth ?? 480;
      setBoxW(Math.max(200, Math.min(560, w)));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [file, img]);

  const ratio = useMemo(() => {
    const a = aspects[aspectIdx] ?? aspects[0];
    if (a.ratio > 0) return a.ratio;
    return img ? img.naturalWidth / img.naturalHeight : 1;
  }, [aspects, aspectIdx, img]);

  // Batasi tinggi bingkai agar tetap muat di layar
  const maxH = typeof window !== 'undefined' ? Math.max(180, window.innerHeight * 0.5) : 360;
  const fw = Math.min(boxW, maxH * ratio);
  const fh = fw / ratio;

  const baseScale = img
    ? mode === 'cover'
      ? Math.max(fw / img.naturalWidth, fh / img.naturalHeight)
      : Math.min(fw / img.naturalWidth, fh / img.naturalHeight)
    : 1;
  const scale = baseScale * zoom;

  const clamp = useCallback(
    (o: { x: number; y: number }, z: number) => {
      if (!img) return o;
      const s = baseScale * z;
      const mx = Math.abs(img.naturalWidth * s - fw) / 2;
      const my = Math.abs(img.naturalHeight * s - fh) / 2;
      return { x: Math.max(-mx, Math.min(mx, o.x)), y: Math.max(-my, Math.min(my, o.y)) };
    },
    [img, baseScale, fw, fh]
  );

  // Saat bentuk bingkai/ukuran berubah, jaga posisi tetap valid
  useEffect(() => {
    setOff((o) => clamp(o, zoom));
  }, [clamp, zoom]);

  const setZoomSafe = (z: number) => {
    const nz = Math.max(1, Math.min(MAX_ZOOM, z));
    setZoom(nz);
    setOff((o) => clamp(o, nz));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      setZoomSafe(pinch.current.zoom * (d / pinch.current.dist));
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    setOff((o) => clamp({ x: o.x + dx, y: o.y + dy }, zoom));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };
  const onWheel = (e: React.WheelEvent) => {
    setZoomSafe(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
  };

  const reset = () => {
    setZoom(1);
    setOff({ x: 0, y: 0 });
  };

  const save = () => {
    if (!img) return;
    const ow = Math.round(outWidth);
    const oh = Math.round(outWidth / ratio);
    const canvas = document.createElement('canvas');
    canvas.width = ow;
    canvas.height = oh;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError('Peramban tidak mendukung pengolahan gambar.');
      return;
    }
    if (format === 'jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, ow, oh);
    }
    ctx.imageSmoothingQuality = 'high';
    const k = ow / fw; // skala bingkai layar -> hasil
    const dw = img.naturalWidth * scale * k;
    const dh = img.naturalHeight * scale * k;
    ctx.drawImage(img, ow / 2 + off.x * k - dw / 2, oh / 2 + off.y * k - dh / 2, dw, dh);
    try {
      onDone(format === 'png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.86));
    } catch {
      setError('Gagal menyimpan gambar. Coba gambar lain.');
    }
  };

  if (!file) return null;

  return (
    <div className="fixed inset-0 z-[95] bg-slate-900/70 flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label={title}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[96vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <div>
            <h3 className="font-extrabold text-sm text-blue-950 uppercase tracking-wide">{title}</h3>
            <p className="text-[11px] text-slate-500">Geser untuk memosisikan, geser slider atau scroll untuk memperbesar/memperkecil.</p>
          </div>
          <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700 cursor-pointer" aria-label="Batal">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div ref={wrapRef} className="p-4 overflow-auto flex-1">
          {error ? (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{error}</p>
          ) : !img ? (
            <p className="text-xs text-slate-500">Memuat gambar…</p>
          ) : (
            <>
              {aspects.length > 1 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {aspects.map((a, i) => (
                    <button
                      key={a.label}
                      type="button"
                      onClick={() => setAspectIdx(i)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                        i === aspectIdx ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              )}

              <div
                className="mx-auto relative overflow-hidden rounded-lg border-2 border-blue-900 touch-none select-none cursor-grab active:cursor-grabbing"
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  touchAction: 'none',
                  width: fw,
                  height: fh,
                  background: format === 'png' ? 'repeating-conic-gradient(#e2e8f0 0% 25%, #fff 0% 50%) 50% / 16px 16px' : '#0f172a',
                }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onWheel={onWheel}
              >
                <img
                  src={img.src}
                  alt="Pratinjau"
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: fw / 2 + off.x - (img.naturalWidth * scale) / 2,
                    top: fh / 2 + off.y - (img.naturalHeight * scale) / 2,
                    width: img.naturalWidth * scale,
                    height: img.naturalHeight * scale,
                    maxWidth: 'none',
                    pointerEvents: 'none',
                  }}
                />
              </div>

              <div className="flex items-center gap-2 mt-4 max-w-md mx-auto">
                <button type="button" onClick={() => setZoomSafe(zoom / 1.2)} className="p-1.5 rounded-md border border-slate-300 hover:bg-slate-50 cursor-pointer" aria-label="Perkecil">
                  <ZoomOut className="w-4 h-4" />
                </button>
                <input
                  type="range"
                  min={1}
                  max={MAX_ZOOM}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoomSafe(Number(e.target.value))}
                  className="flex-1"
                  aria-label="Perbesar atau perkecil"
                />
                <button type="button" onClick={() => setZoomSafe(zoom * 1.2)} className="p-1.5 rounded-md border border-slate-300 hover:bg-slate-50 cursor-pointer" aria-label="Perbesar">
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button type="button" onClick={reset} className="p-1.5 rounded-md border border-slate-300 hover:bg-slate-50 cursor-pointer" aria-label="Atur ulang" title="Atur ulang">
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 text-center mt-2">
                Hasil: {Math.round(outWidth)} × {Math.round(outWidth / ratio)} px · bagian di dalam bingkai biru yang akan tampil di website.
              </p>
            </>
          )}
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t border-slate-200 bg-slate-50">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold uppercase tracking-wider cursor-pointer">
            Batal
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!img}
            className="px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 disabled:opacity-40 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4 text-yellow-400" />
            Terapkan
          </button>
        </div>
      </div>
    </div>
  );
}
