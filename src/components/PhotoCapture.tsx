"use client";

import { useRef } from "react";

interface Props {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}

// Uses the tablet camera via a file input with `capture`. Downscales the image
// before storing so submissions stay small.
export default function PhotoCapture({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 600;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        onChange(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        onClick={() => inputRef.current?.click()}
        className="flex h-40 w-40 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 text-stone-400"
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="patient" className="h-full w-full object-cover" />
        ) : (
          <span className="text-center text-sm">Tap to take photo</span>
        )}
      </div>
      {value && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="text-sm text-stone-500 hover:underline"
        >
          Remove photo
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  );
}
