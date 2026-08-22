import { useId, useRef, useState } from "react"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"
import { ArrowUpRight, ChevronDown } from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "./ui/reveal"
import { cn } from "@/lib/utils"

const DRINKS = [
  {
    name: "Yirgacheffe Filter",
    origin: "Ethiopia · Washed",
    notes: ["Bergamot", "White peach", "Jasmine"],
    price: "£4.20",
    accent: "from-[#c9743a] to-[#7a3f1d]",
    body: "Our house filter. Brewed at 94°C over four minutes — long enough to pull the florals without touching the tannin.",
    image: `${import.meta.env.BASE_URL}menu/yirgacheffe.png`,
  },
  {
    name: "Cascara Tonic",
    origin: "Ethiopia · Cherry husk",
    notes: ["Hibiscus", "Rosehip", "Cane"],
    price: "£4.80",
    accent: "from-[#d4574a] to-[#7d2620]",
    body: "The dried fruit around the bean, steeped and poured long over tonic.",
    image: `${import.meta.env.BASE_URL}menu/cascara.png`,
  },
  {
    name: "Kepaso Espresso",
    origin: "Ethiopia / Brazil blend",
    notes: ["Dark cocoa", "Toffee", "Walnut"],
    price: "£3.10",
    accent: "from-[#8a5a34] to-[#3d2114]",
    body: "18g in, 40g out, 27 seconds. Weighed on every shot.",
    image: `${import.meta.env.BASE_URL}menu/espresso.png`,
  },
  {
    name: "Barrel-Aged Cold Brew",
    origin: "Aged 60 days · Oak",
    notes: ["Vanilla", "Char", "Fig"],
    price: "£5.40",
    accent: "from-[#6f4b2e] to-[#2b1810]",
    body: "Steeped eighteen hours, then rested in ex-whisky oak until it turns syrupy.",
    image: `${import.meta.env.BASE_URL}menu/coldbrew.png`,
  },
]

/**
 * A menu row that shows only the drink's name, origin and price until you
 * reach it.
 *
 * Opens on hover (pointer devices) or on click/Enter, which pins it open so
 * touch and keyboard users get the same content. `expanded` is the union of
 * those three sources, so moving the pointer away from a pinned row leaves it
 * open.
 *
 * The panel animates its own `height` rather than using Motion's `layout`
 * prop. `layout` animates size with `transform: scale()`, which visually
 * stretches this card's `border` and distorts the copy inside it, and it
 * would also need a `LayoutGroup` so siblings reflowed in step. Animating
 * height on an inner `overflow-hidden` wrapper keeps the text undistorted and
 * lets the list reflow naturally.
 */
function MenuItem({ drink }) {
  const cardRef = useRef(null)
  const panelId = useId()
  const shouldReduceMotion = useReducedMotion()

  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const expanded = pinned || hovered || focused

  const rotateX = useSpring(useMotionValue(0), {
    stiffness: 220,
    damping: 26,
    mass: 0.6,
  })
  const rotateY = useSpring(useMotionValue(0), {
    stiffness: 220,
    damping: 26,
    mass: 0.6,
  })

  // Position of the pointer, used to move the specular highlight.
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(50)
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.16), transparent 55%)`

  const handlePointerMove = (event) => {
    if (shouldReduceMotion) return
    const element = cardRef.current
    if (!element) return

    const rect = element.getBoundingClientRect()
    const percentX = (event.clientX - rect.left) / rect.width
    const percentY = (event.clientY - rect.top) / rect.height

    // Rows are wide and short, so the same 14° range that suited a square
    // card reads as a wobble here. Halved on the horizontal axis.
    rotateY.set((percentX - 0.5) * 7)
    rotateX.set((0.5 - percentY) * 10)
    glareX.set(percentX * 100)
    glareY.set(percentY * 100)
  }

  const handlePointerLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    glareX.set(50)
    glareY.set(50)
  }

  const openTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        height: { type: "spring", bounce: 0, visualDuration: 0.42 },
        opacity: { duration: expanded ? 0.32 : 0.16, ease: [0.22, 1, 0.36, 1] },
      }

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      // Motion's hover events ignore touch, so a tap only ever goes through
      // the button below — no double toggle on mobile.
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        transformPerspective: 1400,
        willChange: "transform",
      }}
      className="group relative flex flex-col overflow-visible rounded-2xl border border-black/5 bg-card p-7 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_40px_-12px_rgba(60,35,20,0.18)]"
    >
      {/* Accent wash — the drink's colour, kept to a corner. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gradient-to-br blur-2xl transition-opacity duration-700 ease-[var(--ease-brand)]",
          drink.accent,
          expanded ? "opacity-30" : "opacity-15"
        )}
      />

      {/* Specular highlight following the pointer. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: glare }}
      />

      {/* Product image, anchored to the bottom-right corner. It sits outside
          the height-animated panel so the panel can keep `overflow-hidden`
          without clipping it, and rides down with the corner as the row opens.

          Every transform lives in this one inline string on purpose: an inline
          `transform` beats Tailwind's translate/scale utilities, so mixing the
          two silently drops the class-based half of the animation. */}
      {drink.image && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 right-5 z-20 size-32 md:size-44"
          style={{
            transform: `translateZ(55px) translateY(${
              expanded ? "0rem" : "1rem"
            }) scale(${expanded ? 1 : 0.8})`,
            opacity: expanded ? 1 : 0,
            transition: shouldReduceMotion
              ? "none"
              : "transform 500ms var(--ease-brand), opacity 400ms var(--ease-brand)",
          }}
        >
          <img
            src={drink.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-contain drop-shadow-[0_20px_25px_rgba(0,0,0,0.35)]"
          />
        </div>
      )}

      {/* Collapsed state: origin and name on the left, price top-right. */}
      <h3 className="relative z-10" style={{ transform: "translateZ(35px)" }}>
        <button
          type="button"
          onClick={() => setPinned((value) => !value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="flex w-full items-start justify-between gap-6 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span>
            <span className="text-eyebrow block text-muted-foreground">
              {drink.origin}
            </span>
            <span className="mt-2 flex items-center gap-2">
              <span className="font-display text-2xl font-medium tracking-tight">
                {drink.name}
              </span>
              {/* Chevron sits with the name, not in the corner — the corner
                  belongs to the price. */}
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-500 ease-[var(--ease-brand)]",
                  expanded && "rotate-180"
                )}
              />
            </span>
          </span>

          <span className="shrink-0 font-display text-2xl text-muted-foreground">
            {drink.price}
          </span>
        </button>
      </h3>

      {/* Everything else, revealed on hover / click. */}
      <motion.div
        id={panelId}
        // initial={false} so a row never animates open on mount.
        initial={false}
        animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
        transition={openTransition}
        className="relative z-10 overflow-hidden"
        style={{ transform: "translateZ(20px)" }}
      >
        {/* min-h keeps every expanded row the same height despite the drinks
            having different description lengths; pr clears the corner image. */}
        <div className="min-h-[11rem] pt-6 pr-36 md:min-h-[13rem] md:pr-52">
          <p className="max-w-[46ch] text-sm leading-relaxed text-muted-foreground">
            {drink.body}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {drink.notes.map((note) => (
              <span
                key={note}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
              >
                {note}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.article>
  )
}

export function Menu() {
  return (
    <section id="menu" className="relative bg-background py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal>
            <p className="text-eyebrow mb-5 text-muted-foreground">The menu</p>
            <h2 className="text-headline max-w-[14ch] font-display font-medium">
              Four drinks. No compromises.
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <a
              href="#cafes"
              className="group inline-flex items-center gap-2 text-sm font-semibold"
            >
              See the full card
              <ArrowUpRight className="size-4 transition-transform duration-400 ease-[var(--ease-brand)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </Reveal>
        </div>

        {/* One row per line, every row the width the featured tile used to
            have: in a 3-column grid, two items spanning 2 columns cannot share
            a row, so each wraps onto its own while keeping that 2/3 width.
            items-start stops a row stretching to match an expanded neighbour. */}
        <RevealGroup
          className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3"
          stagger={0.09}
        >
          {DRINKS.map((drink) => (
            <RevealItem key={drink.name} className="lg:col-span-2">
              <MenuItem drink={drink} />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
