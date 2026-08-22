import { motion, useScroll, useSpring } from "motion/react"

import { SiteHeader } from "./components/SiteHeader"
import { Hero } from "./components/Hero"
import { Manifesto } from "./components/Manifesto"
import { Harvest } from "./components/Harvest"
import { Menu } from "./components/Menu"
import { Origins } from "./components/Origins"
import { Stats } from "./components/Stats"
import { Testimonials } from "./components/Testimonials"
import { Cafes, SiteFooter } from "./components/Cafes"
import { useSmoothScroll } from "./hooks/useSmoothScroll"

/**
 * Page-wide read progress. Spring-smoothed so it trails the scroll slightly
 * instead of snapping — the same trick that makes the bar feel physical.
 */
function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-crema-400"
      aria-hidden="true"
    />
  )
}

export default function App() {
  useSmoothScroll()

  return (
    <>
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-paper-100 focus:px-5 focus:py-2 focus:text-sm focus:font-semibold focus:text-roast-950"
      >
        Skip to content
      </a>

      <ScrollProgress />
      <SiteHeader />

      <main>
        <Hero />
        <Manifesto />
        <Harvest />
        <Menu />
        <Origins />
        <Stats />
        <Testimonials />
        <Cafes />
      </main>

      <SiteFooter />
    </>
  )
}
