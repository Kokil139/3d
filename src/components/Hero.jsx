import { lazy, Suspense, useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { ArrowRight } from "lucide-react"

/**
 * three.js + drei is ~1MB of the bundle. Splitting it out lets the hero copy
 * paint on the first chunk and the 3D layer stream in behind it, rather than
 * holding the whole page hostage to the renderer.
 */
const Scene = lazy(() =>
  import("./three/Scene").then((module) => ({ default: module.Scene }))
)

// Debug kill switch: append ?no3d to the URL to render the hero without the
// WebGL layer. Handy for isolating renderer cost from layout/animation cost.
const SHOW_SCENE =
  typeof window === "undefined" ||
  !new URLSearchParams(window.location.search).has("no3d")

const HEADLINE = ["Coffee,", "measured", "in", "milliseconds."]

export function Hero() {
  const sectionRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })

  // Copy leaves faster than the scene behind it — the depth cue that makes
  // the hero feel like a camera move rather than a scrolling page.
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-42%"])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 1.18])
  const cueOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0])

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative isolate h-[180vh] bg-roast-950 text-paper-100"
    >
      <div className="sticky top-0 flex h-screen flex-col items-center justify-start overflow-hidden pt-[16vh]">
        {/* Warm floor glow, sitting under the 3D layer. */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_105%,oklch(0.42_0.09_52/0.55),transparent_65%)]" />

        <motion.div
          style={shouldReduceMotion ? undefined : { scale: sceneScale }}
          className="absolute inset-0"
        >
          {SHOW_SCENE && (
            <Suspense fallback={null}>
              <Scene scrollProgress={scrollYProgress} />
            </Suspense>
          )}
        </motion.div>

        {/* Vignette keeps the type legible over the brightest part of the bean. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,oklch(0.16_0.018_48/0.85)_0%,oklch(0.16_0.018_48/0.55)_28%,transparent_55%)]" />

        <motion.div
          style={
            shouldReduceMotion ? undefined : { y: copyY, opacity: copyOpacity }
          }
          className="relative z-10 mx-auto max-w-5xl px-6 text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-eyebrow mb-7 text-crema-400"
          >
            Est. 2016 · Single Origin Roasters
          </motion.p>

          <h1 className="text-display font-display font-medium">
            {HEADLINE.map((word, index) => (
              <span key={word} className="inline-block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    type: "spring",
                    bounce: 0,
                    visualDuration: 0.9,
                    delay: 0.1 + index * 0.09,
                  }}
                >
                  {word}
                  {index < HEADLINE.length - 1 ? " " : ""}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              bounce: 0,
              visualDuration: 0.8,
              delay: 0.55,
            }}
            className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-paper-100/65"
          >
            Twenty-five seconds of extraction. Nine grams of pressure. One
            bean, followed from a hillside in Yirgacheffe to the cup in
            your hand.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              bounce: 0,
              visualDuration: 0.8,
              delay: 0.68,
            }}
            className="mt-11 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <a
              href="#menu"
              className="group inline-flex items-center gap-2 rounded-full bg-paper-100 px-7 py-3.5 text-sm font-semibold text-roast-950 transition-transform duration-400 ease-[var(--ease-brand)] hover:scale-[1.04] active:scale-[0.98]"
            >
              Explore the menu
              <ArrowRight className="size-4 transition-transform duration-400 ease-[var(--ease-brand)] group-hover:translate-x-1" />
            </a>
            <a
              href="#craft"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold text-paper-100 transition-colors duration-300 hover:bg-white/5"
            >
              How we roast
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          style={shouldReduceMotion ? undefined : { opacity: cueOpacity }}
          className="absolute bottom-9 left-1/2 z-10 -translate-x-1/2"
        >
          <div className="flex flex-col items-center gap-3">
            <span className="text-eyebrow text-paper-100/35">Scroll</span>
            <span className="relative h-12 w-px overflow-hidden bg-white/15">
              <motion.span
                className="absolute inset-x-0 top-0 h-1/2 bg-crema-400"
                animate={{ y: ["-100%", "200%"] }}
                transition={{
                  duration: 1.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

