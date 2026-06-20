import { resolveImageUrl } from "@/lib/placeholder";

interface DataImageProps {
  src?: string | null;
  alt?: string;
  className?: string;
  rounded?: "full" | "md" | "none";
}

const roundedClass = {
  full: "rounded-full",
  md: "rounded-md",
  none: "",
};

export function DataImage({ src, alt = "", className = "h-9 w-9 object-cover", rounded = "full" }: DataImageProps) {
  return (
    <img
      src={resolveImageUrl(src)}
      alt={alt}
      className={`${roundedClass[rounded]} ${className}`}
    />
  );
}
