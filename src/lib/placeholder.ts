import placeholderSvg from "@/assets/placeholder.svg";

export const PLACEHOLDER_IMAGE = placeholderSvg;

export function resolveImageUrl(url?: string | null): string {
  return url?.trim() ? url : PLACEHOLDER_IMAGE;
}
