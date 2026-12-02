
import { useEffect, useState } from "react";
import {
  X, ChevronLeft, ChevronRight, Grid2X2
} from "lucide-react";
import { fallbackImage } from "../utils/format";

export default function PropertyGallery({ images, title }) {
  const photos = images?.length ? images : [fallbackImage];
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (active === null) return;

    const handleKey = (e) => {
      if (e.key === "Escape") setActive(null);

      if (e.key === "ArrowRight") {
        setActive(i => (i + 1) % photos.length);
      }

      if (e.key === "ArrowLeft") {
        setActive(i => (i - 1 + photos.length) % photos.length);
      }
    };

    document.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [active, photos.length]);

  const imageError = (e) => {
    if (e.currentTarget.src !== fallbackImage) {
      e.currentTarget.src = fallbackImage;
    }
  };

  return (
    <>
      <div className="relative rounded-2xl overflow-hidden">
        <div className={`grid gap-2 ${
          photos.length >= 5
            ? "md:grid-cols-2"
            : "grid-cols-1"
        }`}>
          <button onClick={() => setActive(0)}>
            <img
              src={photos[0]}
              alt={`${title} exterior`}
              onError={imageError}
              className="w-full h-[300px] md:h-[460px] object-cover"
            />
          </button>

          {photos.length >= 5 && (
            <div className="hidden md:grid grid-cols-2 gap-2">
              {photos.slice(1, 5).map((photo, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i + 1)}
                  className="overflow-hidden"
                >
                  <img
                    src={photo}
                    alt={`${title} interior ${i + 1}`}
                    onError={imageError}
                    className="w-full h-[226px] object-cover hover:brightness-90 transition"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setActive(0)}
          className="absolute bottom-4 right-4 bg-white border border-gray-300 rounded-lg px-4 py-2 flex items-center gap-2 font-semibold shadow"
        >
          <Grid2X2 size={17} />
          Show all {photos.length} photos
        </button>
      </div>

      {active !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property photo gallery"
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
        >
          <button
            autoFocus
            aria-label="Close gallery"
            onClick={() => setActive(null)}
            className="absolute top-6 right-6 text-white"
          >
            <X size={30} />
          </button>

          <span className="absolute top-7 text-white">
            {active + 1} / {photos.length}
          </span>

          <button
            aria-label="Previous photo"
            onClick={() =>
              setActive(i => (i - 1 + photos.length) % photos.length)
            }
            className="absolute left-4 text-white bg-white/10 rounded-full p-3"
          >
            <ChevronLeft size={30} />
          </button>

          <img
            src={photos[active]}
            alt={`${title} photo ${active + 1}`}
            onError={imageError}
            className="max-w-[80vw] max-h-[80vh] object-contain"
          />

          <button
            aria-label="Next photo"
            onClick={() =>
              setActive(i => (i + 1) % photos.length)
            }
            className="absolute right-4 text-white bg-white/10 rounded-full p-3"
          >
            <ChevronRight size={30} />
          </button>
        </div>
      )}
    </>
  );
}
