"use client";

import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ProductGalleryProps = { images: string[]; name: string };

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = images.length;
  const label = (i: number) => `${name}, image ${i + 1} of ${count}`;

  const go = (delta: number, focusThumb = false) => {
    const next = (index + delta + count) % count;
    setIndex(next);
    if (focusThumb) thumbRefs.current[next]?.focus();
  };

  // Arrow keys switch images anywhere in the gallery and inside the zoom dialog.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    event.stopPropagation();
    const onThumb = thumbRefs.current.some((el) => el === event.target);
    go(event.key === "ArrowRight" ? 1 : -1, onThumb);
  };

  return (
    <div
      role="region"
      aria-label={`${name} photos`}
      aria-roledescription="gallery"
      onKeyDown={onKeyDown}
      className="min-w-0"
    >
      <Dialog>
        <div className="relative">
          <DialogTrigger
            render={
              <button
                type="button"
                className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-lg bg-muted outline-offset-4"
              />
            }
            aria-label={`Open full-screen view of image ${index + 1} of ${count}`}
          >
            <Image
              key={images[index]}
              src={images[index]}
              alt={label(index)}
              fill
              preload
              loading="eager"
              sizes="(min-width: 1280px) 720px, (min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
            <span className="absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-transform group-hover:scale-105">
              <ZoomIn className="size-5" aria-hidden="true" />
            </span>
          </DialogTrigger>
          <GalleryArrows onPrev={() => go(-1)} onNext={() => go(1)} className="lg:hidden" />
        </div>

        <DialogContent
          showCloseButton
          onKeyDown={onKeyDown}
          className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-background p-0 ring-0 sm:max-w-none"
        >
          <DialogTitle className="sr-only">{label(index)}</DialogTitle>
          <div className="relative min-h-0 flex-1">
            <Image
              key={`zoom-${images[index]}`}
              src={images[index]}
              alt={label(index)}
              fill
              sizes="100vw"
              quality={90}
              className="object-contain"
            />
            <GalleryArrows onPrev={() => go(-1)} onNext={() => go(1)} />
          </div>
          <p className="py-3 text-center text-sm text-muted-foreground tabular-nums" aria-hidden="true">
            {index + 1} / {count}
          </p>
        </DialogContent>
      </Dialog>

      <ul className="mt-3 grid grid-cols-4 gap-2 md:gap-3">
        {images.map((src, i) => (
          <li key={src}>
            <button
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${count}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "relative block aspect-square w-full overflow-hidden rounded-md bg-muted ring-offset-2 ring-offset-background transition",
                i === index ? "ring-2 ring-foreground" : "opacity-75 hover:opacity-100",
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                loading="eager"
                sizes="(min-width: 1024px) 160px, 25vw"
                className="object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        Showing image {index + 1} of {count}
      </p>
      <p className="mt-2 hidden text-xs text-muted-foreground lg:block">
        Tip: use the left and right arrow keys to browse photos.
      </p>
    </div>
  );
}

function GalleryArrows({
  onPrev,
  onNext,
  className,
}: {
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}) {
  const arrow =
    "absolute top-1/2 -translate-y-1/2 rounded-full bg-background/90 text-foreground shadow-sm hover:bg-background";
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        onClick={onPrev}
        aria-label="Previous image"
        className={cn(arrow, "left-3", className)}
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        onClick={onNext}
        aria-label="Next image"
        className={cn(arrow, "right-3", className)}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
    </>
  );
}
