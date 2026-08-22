import { Fragment, useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"

import { clamp01, cn } from "@/lib/utils"

/**
 * Scroll-triggered entrance. Non-negotiable defaults: transform + opacity
 * only, so the browser can run it on the compositor.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  once = true,
  as = "div",
  ...props
}) {
  const shouldReduceMotion = useReducedMotion()
  const MotionTag = motion[as] ?? motion.div

  return (
    <MotionTag
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.35 }}
      transition={{
        type: "spring",
        bounce: 0,
        visualDuration: 0.7,
        delay,
      }}
      {...props}
    >
      {children}
    </MotionTag>
  )
}

/**
 * Reveals children one after another. Children must be `RevealItem`s (or any
 * motion element declaring the `hidden`/`visible` variants).
 */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  once = true,
  ...props
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.25 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function RevealItem({ children, className, y = 24, ...props }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      variants={{
        hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { type: "spring", bounce: 0, visualDuration: 0.6 },
        },
      }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

const WORD_START_OPACITY = 0.12
const WORD_SPREAD = 0.8
const WORD_DURATION = 0.22

function getWordRange(index, count) {
  const start = count <= 1 ? 0 : (index / (count - 1)) * WORD_SPREAD
  return { start, end: Math.min(1, start + WORD_DURATION) }
}

function Word({ children, progress, index, count, reducedMotion }) {
  const { start, end } = getWordRange(index, count)

  // Range syntax rather than a callback: it is the non-deprecated form, and
  // it lets Motion hand the fade to the compositor via ScrollTimeline.
  const opacity = useTransform(
    progress,
    [clamp01(start), clamp01(end)],
    [WORD_START_OPACITY, 1]
  )

  return (
    <motion.span
      aria-hidden="true"
      style={reducedMotion ? undefined : { opacity }}
    >
      {children}
    </motion.span>
  )
}

/**
 * A statement whose words brighten in sequence as the section is scrolled.
 * Follows Motion's scroll word-reveal pattern: the sticky stage is pinned
 * while the parent's extra height supplies the scroll range.
 */
export function ScrollWordReveal({ text, className, stageClassName, children }) {
  const sectionRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  const words = text.split(" ")

  return (
    <section ref={sectionRef} className={cn("relative min-h-[220vh]", className)}>
      <div
        className={cn(
          "sticky top-0 flex min-h-screen items-center overflow-hidden",
          stageClassName
        )}
      >
        <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
          {children}
          <p
            className="font-display text-headline max-w-[24ch]"
            aria-label={text}
          >
            {words.map((word, index) => (
              <Fragment key={`${word}-${index}`}>
                <Word
                  progress={scrollYProgress}
                  index={index}
                  count={words.length}
                  reducedMotion={Boolean(reducedMotion)}
                >
                  {word}
                </Word>
                {index < words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}

