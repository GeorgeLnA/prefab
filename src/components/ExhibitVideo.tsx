import React, { useRef, useState } from 'react';

// The five-minute exhibition film. Nothing is downloaded until the visitor presses play;
// after that the browser's own controls take over (keyboard, captions, fullscreen).
const ExhibitVideo: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    setStarted(true);
    videoRef.current?.play().catch(() => {});
  };

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-950">
      <video
        ref={videoRef}
        src="/Prefab Homes Exhibit Video.webm"
        poster="/hero/exhibit-poster.jpg"
        preload="none"
        playsInline
        controls={started}
        className="h-full w-full object-cover"
      />
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label="Відтворити фільм Prefab Homes з виставки, 5 хвилин"
          className="group absolute inset-0 flex items-center justify-center bg-gray-950/30 transition-colors duration-300 hover:bg-gray-950/10"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-primary text-gray-900 transition-transform duration-300 ease-out-quint group-hover:scale-105">
            <svg className="ml-1 h-8 w-8" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="absolute right-4 top-4 rounded-full bg-gray-950/70 px-3 py-1.5 text-sm font-medium text-white">Дивитися фільм · 5 хв</span>
        </button>
      )}
    </div>
  );
};

export default ExhibitVideo;
