import { useRef } from "react"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"
import { ArrowUpRight } from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "./ui/reveal"
import { cn } from "@/lib/utils"

const DRINKS = [
  {
    name: "Yirgacheffe Filter",
    origin: "Ethiopia · Washed",
    notes: ["Bergamot", "White peach", "Jasmine"],
    price: "£4.20",
    accent: "from-[#c9743a] to-[#7a3f1d]",
    featured: true,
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
 * A card that tilts toward the pointer and pops out a PNG drink image on hover.
 */
function TiltCard({ drink, className }) {
  const cardRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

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

    rotateY.set((percentX - 0.5) * 14)
    rotateX.set((0.5 - percentY) * 14)
    glareX.set(percentX * 100)
    glareY.set(percentY * 100)
  }

  const handlePointerLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    glareX.set(50)
    glareY.set(50)
  }

  return (
      <motion.article
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
            transformPerspective: 1000,
            willChange: "transform",
          }}
          className={cn(
              "group relative flex flex-col justify-between overflow-visible rounded-2xl border border-black/5 bg-card p-7 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_40px_-12px_rgba(60,35,20,0.18)]",
              className
          )}
      >
        {/* Accent wash — the drink's colour, kept to a corner. */}
        <div
            className={cn(
                "pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gradient-to-br opacity-15 blur-2xl transition-opacity duration-700 ease-[var(--ease-brand)] group-hover:opacity-30",
                drink.accent
            )}
        />

        {/* Specular highlight following the pointer. */}
        <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: glare }}
        />

        {/* Pop-up PNG Image */}
        {drink.image && (
            <div
                className="pointer-events-none absolute -right-2 -top-10 z-20 w-36 h-36 opacity-0 scale-75 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-100 group-hover:-translate-y-2 md:w-44 md:h-44"
                style={{ transform: "translateZ(55px)" }}
            >
              <img
                  src={drink.image}
                  alt={drink.name}
                  className="size-full object-contain filter drop-shadow-[0_20px_25px_rgba(0,0,0,0.35)]"
              />
            </div>
        )}

        {/* Card Header & Body */}
        <div style={{ transform: "translateZ(35px)" }} className="relative z-10">
          <div className="mb-5 flex items-start justify-between gap-4 pr-12">
            <div>
            <span className="text-eyebrow text-muted-foreground">
              {drink.origin}
            </span>
              <h3 className="mt-2 font-display text-2xl font-medium tracking-tight">
                {drink.name}
              </h3>
            </div>
            <span className="shrink-0 font-display text-xl text-muted-foreground">
            {drink.price}
          </span>
          </div>

          <p className="mb-6 max-w-[28ch] text-sm leading-relaxed text-muted-foreground">
            {drink.body}
          </p>
        </div>

        {/* Drink Notes Badges */}
        <div
            className="relative z-10 flex flex-wrap items-center gap-2"
            style={{ transform: "translateZ(20px)" }}
        >
          {drink.notes.map((note) => (
              <span
                  key={note}
                  className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
              >
            {note}
          </span>
          ))}
        </div>
      </motion.article>
  )
}

export function Menu() {
  return (
      <section id="menu" className="relative bg-background py-28 md:py-40">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <Reveal>
              <p className="text-eyebrow mb-5 text-muted-foreground">
                The menu
              </p>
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

          <RevealGroup
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              stagger={0.09}
          >
            {DRINKS.map((drink) => (
                <RevealItem
                    key={drink.name}
                    className={cn(drink.featured && "lg:col-span-2")}
                >
                  <TiltCard drink={drink} className="h-full" />
                </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>
  )
}