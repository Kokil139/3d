import { useEffect, useRef, useState } from "react"
import { animate, useInView, useReducedMotion } from "motion/react"

const STATS = [
  { value: 6, suffix: "", label: "Partner farms", detail: "Direct trade, no broker" },
  { value: 27, suffix: "s", label: "Espresso shot", detail: "Weighed, every time" },
  { value: 94, suffix: "°C", label: "Brew temperature", detail: "Held within 0.5°" },
  { value: 12, suffix: "k", label: "Cups a week", detail: "Across three cafés" },
]

function Counter({ value, suffix }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const shouldReduceMotion = useReducedMotion()
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return

    if (shouldReduceMotion) {
      setDisplay(value)
      return
    }

    // Ease-out so the number decelerates into its final value rather than
    // stopping dead.
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    })

    return () => controls.stop()
  }, [inView, value, shouldReduceMotion])

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  )
}

export function Stats() {
  return (
    <section className="border-y border-white/10 bg-roast-950 py-20 text-paper-100">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-12 px-6 md:px-10 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label}>
            <p className="font-display text-5xl font-medium tracking-tight text-crema-400 md:text-6xl">
              <Counter value={stat.value} suffix={stat.suffix} />
            </p>
            <p className="mt-4 text-sm font-semibold">{stat.label}</p>
            <p className="mt-1 text-sm text-paper-100/45">{stat.detail}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
