import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"

import { clamp01 } from "@/lib/utils"

/**
 * Ten stages from the Yirgacheffe slopes all the way to the final cup.
 */
const STAGES = [
  {
    src: `${import.meta.env.BASE_URL}journey/journey-01.webp`,
    step: "01",
    title: "Ripening",
    body: "At 2,100 metres the cherry matures slowly. Cold nights stall the sugars, and that lag is where the fruit acidity comes from.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-02.webp`,
    step: "02",
    title: "Selection",
    body: "Only the deep crimson cherries leave the branch. A picker walks the same row four times across a season, taking a handful each pass.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-03.webp`,
    step: "03",
    title: "Picking",
    body: "Every cherry is taken by hand. Nothing is stripped, nothing green is taken early to make the day's weight.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-04.webp`,
    step: "04",
    title: "Collection",
    body: "Baskets are emptied into hessian within the hour. Cherry left in the sun begins to ferment, and the cup goes sour with it.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-05.webp`,
    step: "05",
    title: "The day's yield",
    body: "One picker fills roughly this basket a day. It becomes about six kilos of green bean — and, after the roast, forty bags of Kepaso.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-06.webp`,
    step: "06",
    title: "Drying",
    body: "Coffee berries are sun-dried on raised African beds, turned constantly to ensure even moisture loss before resting.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-07.webp`,
    step: "07",
    title: "Pulping",
    body: "The outer husk and sticky mucilage are removed, extracting the clean parchment bean ready for its final transformation.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-08.webp`,
    step: "08",
    title: "Roasting",
    body: "Heat unlocks hundreds of dormant aromatic compounds, turning dense green seeds into complex, dark brown coffee beans.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-09.webp`,
    step: "09",
    title: "Grinding",
    body: "The beans are precision-ground to maximize surface area, unlocking the ideal extraction profile for the brew method.",
  },
  {
    src: `${import.meta.env.BASE_URL}journey/journey-10.webp`,
    step: "10",
    title: "Brewing",
    body: "Different types of coffee are crafted—both hot and cold—bringing the entire journey from slope to cup to life.",
  },
]

function Stage({ stage, index, count, progress, reducedMotion }) {
  // Each stage owns a slice of the section's scroll range, with a short
  // overlap either side so one image cross-fades into the next.
  const span = 1 / count
  const start = index * span
  const end = start + span
  const fade = span * 0.32

  const opacity = useTransform(
      progress,
      [
        clamp01(start - fade),
        clamp01(start + fade * 0.5),
        clamp01(end - fade * 0.5),
        clamp01(end + fade),
      ],
      index === 0 ? [1, 1, 1, 0] : index === count - 1 ? [0, 1, 1, 1] : [0, 1, 1, 0]
  )

  // A slow push-in across the stage's own range — a Ken Burns move, not a
  // jump — so a held image never feels frozen.
  const scale = useTransform(
      progress,
      [clamp01(start - fade), clamp01(end + fade)],
      index % 2 === 0 ? [1.12, 1.0] : [1.0, 1.12]
  )

  return (
      <motion.div
          className="absolute inset-0"
          style={reducedMotion ? { opacity: index === 0 ? 1 : 0 } : { opacity }}
      >
        <motion.img
            src={stage.src}
            alt={stage.title}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            className="size-full object-cover"
            style={reducedMotion ? undefined : { scale }}
        />
      </motion.div>
  )
}

function Caption({ stage, index, count, progress, reducedMotion }) {
  const span = 1 / count
  const start = index * span
  const end = start + span
  const fade = span * 0.22

  const opacity = useTransform(
      progress,
      [
        clamp01(start - fade),
        clamp01(start + fade),
        clamp01(end - fade),
        clamp01(end + fade),
      ],
      [0, 1, 1, 0]
  )
  const y = useTransform(
      progress,
      [clamp01(start - fade), clamp01(end + fade)],
      [24, -24]
  )

  return (
      <motion.div
          className="col-start-1 row-start-1"
          style={reducedMotion ? { opacity: index === 0 ? 1 : 0 } : { opacity, y }}
      >
      <span className="text-eyebrow text-crema-400">
        Stage {stage.step} — {stage.title}
      </span>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-paper-100/80">
          {stage.body}
        </p>
      </motion.div>
  )
}

export function Harvest() {
  const sectionRef = useRef(null)
  const reducedMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  const railScaleY = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
      <section
          ref={sectionRef}
          id="craft"
          className="relative bg-roast-950 text-paper-100"
          style={{ height: `${STAGES.length * 90 + 60}vh` }}
      >
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="mx-auto grid h-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-24 md:px-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            {/* Copy column */}
            <div className="order-2 flex items-center gap-6 lg:order-1">
              <div
                  className="hidden h-40 w-px shrink-0 overflow-hidden bg-white/15 sm:block"
                  aria-hidden="true"
              >
                <motion.span
                    className="block size-full origin-top bg-crema-400"
                    style={{ scaleY: reducedMotion ? 1 : railScaleY }}
                />
              </div>

              <div>
                <h2 className="text-headline mb-10 font-display font-medium">
                  From slope to cup,
                  <br />
                  <span className="text-crema-400">every detail matters.</span>
                </h2>

                <div className="grid">
                  {STAGES.map((stage, index) => (
                      <Caption
                          key={stage.step}
                          stage={stage}
                          index={index}
                          count={STAGES.length}
                          progress={scrollYProgress}
                          reducedMotion={Boolean(reducedMotion)}
                      />
                  ))}
                </div>
              </div>
            </div>

            {/* Image column */}
            <div className="relative order-1 aspect-[4/5] w-full overflow-hidden rounded-2xl bg-roast-900 lg:order-2 lg:aspect-square lg:h-[68vh] lg:justify-self-end">
              {STAGES.map((stage, index) => (
                  <Stage
                      key={stage.step}
                      stage={stage}
                      index={index}
                      count={STAGES.length}
                      progress={scrollYProgress}
                      reducedMotion={Boolean(reducedMotion)}
                  />
              ))}

              {/* Grade the image down slightly so white copy stays readable */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-roast-950/50 via-transparent to-transparent" />
              <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
            </div>
          </div>
        </div>
      </section>
  )
}