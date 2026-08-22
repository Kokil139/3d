import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Clamps a scroll-progress offset into [0, 1].
 *
 * Motion can hand a scroll-linked `useTransform` straight to the browser's
 * ScrollTimeline, and WAAPI rejects keyframe offsets outside [0, 1]. Any
 * input range built by padding a slice (start - fade, end + fade) has to be
 * clamped or the animation throws on mount.
 */
export function clamp01(value) {
  return Math.min(1, Math.max(0, value))
}
