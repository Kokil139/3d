import { cn } from "@/lib/utils"

/**
 * Infinite marquee.
 *
 * Deliberately a pure CSS animation rather than a JS/rAF loop: a `transform`
 * keyframe is promoted to the compositor automatically, so the strip keeps
 * moving at a steady rate even while the main thread is busy with the 3D
 * scene. Content is rendered twice so the loop point is seamless.
 */
export function Marquee({
  children,
  className,
  itemClassName,
  speed = 40,
  gap = "3rem",
  reverse = false,
  pauseOnHover = false,
  repeat = 2,
  vertical = false,
  style,
  ...props
}) {
  return (
    <div
      className={cn(
        "group flex overflow-hidden",
        vertical ? "flex-col" : "flex-row",
        className
      )}
      // Both custom properties go through `style`, not a `[--gap:…]` utility.
      // Two arbitrary-property classes have equal specificity, so an override
      // passed via className would win or lose on stylesheet order rather than
      // on call order — an inline style is unambiguous.
      style={{ "--marquee-duration": `${speed}s`, "--gap": gap, ...style }}
      {...props}
    >
      {Array.from({ length: repeat }).map((_, index) => (
        <div
          key={index}
          aria-hidden={index > 0 ? "true" : undefined}
          className={cn(
            "flex shrink-0 justify-around gap-[var(--gap)]",
            vertical
              ? "animate-marquee-vertical flex-col"
              : "animate-marquee flex-row",
            reverse && "[animation-direction:reverse]",
            pauseOnHover && "group-hover:[animation-play-state:paused]",
            itemClassName
          )}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
