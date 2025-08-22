import { useState } from 'react';

export default function ProductGallery({ media_gallery = [], mainImage }) {
  // Filtra y ordena por posición
  const gallery = [
    ...(mainImage ? [{ url: mainImage.url, label: mainImage.label || '', position: 0 }] : []),
    ...media_gallery.filter(img => !img.disabled)
  ]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  const [current, setCurrent] = useState(0);

  if (!gallery.length) return null;

  const currentItem = gallery[current];

  return (
    <div className="w-full flex flex-col items-center">
      <div className="relative w-full flex justify-center items-center mb-2">
        {currentItem.video_content ? (
          <video
            controls
            className="rounded max-w-xs w-full aspect-square object-cover"
            poster={currentItem.url}
          >
            <source src={currentItem.video_content.video_url} type="video/mp4" />
            Tu navegador no soporta video.
          </video>
        ) : (
          <img
            src={currentItem.url}
            alt={currentItem.label || ''}
            className="rounded max-w-xs w-full aspect-square object-cover"
          />
        )}
        {/* Flechas */}
        {gallery.length > 1 && (
          <>
            <button
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-white/80 rounded-full px-2 py-1 shadow"
              onClick={() => setCurrent((current - 1 + gallery.length) % gallery.length)}
            >
              ‹
            </button>
            <button
              className="absolute right-0 top-1/2 -translate-y-1/2 bg-white/80 rounded-full px-2 py-1 shadow"
              onClick={() => setCurrent((current + 1) % gallery.length)}
            >
              ›
            </button>
          </>
        )}
      </div>
      {/* Miniaturas */}
      <div className="flex gap-2 mt-2">
        {gallery.map((item, idx) => (
          <button
            key={idx}
            className={`border rounded ${idx === current ? 'border-blue-600' : 'border-gray-300'}`}
            style={{ width: 48, height: 48, overflow: 'hidden' }}
            onClick={() => setCurrent(idx)}
            tabIndex={-1}
          >
            {item.video_content ? (
              <video
                src={item.video_content.video_url}
                poster={item.url}
                className="object-cover w-full h-full"
                muted
              />
            ) : (
              <img
                src={item.url}
                alt={item.label || ''}
                className="object-cover w-full h-full"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}