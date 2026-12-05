import { useState } from "react";
import Modal from "../Modal/Modal";

const VIEW = 280;
const OUTPUT = 256;

export default function AvatarCropper({ src, onCancel, onSave }) {
  const [natural, setNatural] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState(null);

  const base = natural ? VIEW / Math.min(natural.w, natural.h) : 1;
  const scale = base * zoom;

  const clamp = (value, size) => {
    const limit = Math.max(0, (size * scale - VIEW) / 2);
    return Math.min(limit, Math.max(-limit, value));
  };

  const place = (x, y, nextZoom = zoom) => {
    const nextScale = base * nextZoom;
    const fit = (value, size) => {
      const limit = Math.max(0, (size * nextScale - VIEW) / 2);
      return Math.min(limit, Math.max(-limit, value));
    };
    setOffset({ x: fit(x, natural.w), y: fit(y, natural.h) });
  };

  const changeZoom = (e) => {
    const next = Number(e.target.value);
    setZoom(next);
    place(offset.x, offset.y, next);
  };

  const startDrag = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const moveDrag = (e) => {
    if (drag) place(e.clientX - drag.x, e.clientY - drag.y);
  };

  const save = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT;
      canvas.height = OUTPUT;
      const side = VIEW / scale;
      const sx = natural.w / 2 - clamp(offset.x, natural.w) / scale - side / 2;
      const sy = natural.h / 2 - clamp(offset.y, natural.h) / scale - side / 2;
      canvas.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, OUTPUT, OUTPUT);
      onSave(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.src = src;
  };

  return (
    <Modal open={!!src} onClose={onCancel} title="قص الصورة الشخصية" maxWidth="max-w-md" labelledBy="avatar-crop-title">
      <div
        className="relative mx-auto touch-none select-none overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md"
        style={{ width: VIEW, height: VIEW, cursor: drag ? "grabbing" : "grab" }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          onLoad={(e) => setNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
          className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
          style={
            natural
              ? {
                  width: natural.w * scale,
                  height: natural.h * scale,
                  transform: `translate(calc(-50% + ${clamp(offset.x, natural.w)}px), calc(-50% + ${clamp(offset.y, natural.h)}px))`,
                }
              : { visibility: "hidden" }
          }
        />
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">اسحب الصورة لتحريكها، واستخدم الشريط للتكبير.</p>
      <input
        type="range"
        min="1"
        max="3"
        step="0.01"
        value={zoom}
        onChange={changeZoom}
        aria-label="تكبير الصورة"
        className="mt-4 w-full accent-[#1E40AF]"
      />
      <div className="mt-6 flex items-center justify-end gap-3">
        <button type="button" onClick={onCancel} className="rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">
          إلغاء
        </button>
        <button type="button" onClick={save} disabled={!natural} className="cursor-pointer rounded-2xl bg-[#1E40AF] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1D4ED8] disabled:opacity-50">
          حفظ الصورة
        </button>
      </div>
    </Modal>
  );
}
