"use client";

import React, { useEffect, useRef, useState } from "react";
import { ZoomIn, Check, X, Move } from "lucide-react";

interface Props {
  imageSrc: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

const FRAME_SIZE = 280;
const OUTPUT_SIZE = 512;

export function PortraitCropModal({ imageSrc, onCancel, onConfirm }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [naturalSize, setNaturalSize] = useState({ w: 1, h: 1 });
  const [zoom, setZoom] = useState(1.2);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      imgRef.current = img;
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
      setZoom(1.2);
      setOffset({ x: 0, y: 0 });
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const baseScale = Math.max(
    FRAME_SIZE / naturalSize.w,
    FRAME_SIZE / naturalSize.h
  );
  const displayScale = baseScale * zoom;
  const renderedW = naturalSize.w * displayScale;
  const renderedH = naturalSize.h * displayScale;

  function clampOffset(nx: number, ny: number) {
    const maxX = Math.max(0, (renderedW - FRAME_SIZE) / 2);
    const maxY = Math.max(0, (renderedH - FRAME_SIZE) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }

  function handlePointerDown(e: React.PointerEvent) {
    setDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setOffset(clampOffset(dragStart.current.ox + dx, dragStart.current.oy + dy));
  }

  function handlePointerUp() {
    setDragging(false);
  }

  function handleConfirm() {
    const img = imgRef.current;
    if (!img) return;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = OUTPUT_SIZE / FRAME_SIZE;
    const drawW = renderedW * ratio;
    const drawH = renderedH * ratio;
    const drawX = (OUTPUT_SIZE - drawW) / 2 + offset.x * ratio;
    const drawY = (OUTPUT_SIZE - drawH) / 2 + offset.y * ratio;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `portrait-maire-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        onConfirm(file);
      },
      "image/jpeg",
      0.92
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Recadrer la photo du Maire
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <Move className="h-3.5 w-3.5 text-[#2F6F1E]" />
              Glissez l&apos;image et ajustez le zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{ width: FRAME_SIZE, height: FRAME_SIZE }}
            className="relative cursor-grab active:cursor-grabbing overflow-hidden rounded-2xl border-2 border-[#2F6F1E] bg-slate-100 touch-none select-none shadow-inner"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt="Aperçu recadrage"
              draggable={false}
              style={{
                width: renderedW,
                height: renderedH,
                transform: `translate(${(FRAME_SIZE - renderedW) / 2 + offset.x}px, ${
                  (FRAME_SIZE - renderedH) / 2 + offset.y
                }px)`,
              }}
              className="pointer-events-none max-w-none select-none"
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/40" />
          </div>
        </div>

        <div className="flex items-center gap-3 px-2">
          <ZoomIn className="h-4 w-4 shrink-0 text-[#2F6F1E]" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => {
              const nextZoom = Number(e.target.value);
              setZoom(nextZoom);
              const nextW = naturalSize.w * baseScale * nextZoom;
              const nextH = naturalSize.h * baseScale * nextZoom;
              const maxX = Math.max(0, (nextW - FRAME_SIZE) / 2);
              const maxY = Math.max(0, (nextH - FRAME_SIZE) / 2);
              setOffset((prev) => ({
                x: Math.max(-maxX, Math.min(maxX, prev.x)),
                y: Math.max(-maxY, Math.min(maxY, prev.y)),
              }));
            }}
            className="w-full accent-[#2F6F1E]"
          />
          <span className="w-10 text-right text-xs font-bold text-slate-600">
            {zoom.toFixed(1)}x
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6F1E] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E4D12]"
          >
            <Check className="h-4 w-4" />
            Valider & Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}
