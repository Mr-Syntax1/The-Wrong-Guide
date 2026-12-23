"use client";

import { forwardRef, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface ResponsiveImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height"> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
  aspectRatio?: string;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
}

export const ResponsiveImage = forwardRef<HTMLImageElement, ResponsiveImageProps>(
  (
    {
      src,
      alt,
      fill = false,
      priority = false,
      sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
      className,
      aspectRatio = "16/9",
      objectFit = "cover",
      style,
      ...props
    },
    ref
  ) => {
    if (fill) {
      return (
        <div className={cn("relative h-full w-full overflow-hidden", className)}>
          <Image
            ref={ref}
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover transition-opacity duration-500"
            style={{ objectFit, ...style }}
            {...props}
          />
        </div>
      );
    }

    return (
      <Image
        ref={ref}
        src={src}
        alt={alt}
        priority={priority}
        sizes={sizes}
        className={cn("transition-opacity duration-500", className)}
        style={{ aspectRatio, objectFit, ...style }}
        {...props}
      />
    );
  }
);

ResponsiveImage.displayName = "ResponsiveImage";
