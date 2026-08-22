import { useEffect } from "react"
import Lenis from "lenis"

/**
 * Drives the page with Lenis so scroll-linked animation reads as one
 * continuous movement rather than the OS's stepped wheel deltas — this is
 * what gives Apple-style scroll pages their weight.
 *
 * Lenis still moves the real document scroll position, so Motion's
 * `useScroll` keeps working untouched.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    if (prefersReduced) return

    const lenis = new Lenis({
      // A long, low-friction glide. Higher `duration` = more inertia.
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.9,
      touchMultiplier: 1.6,
      // Touch devices already have native momentum; doubling it feels wrong.
      smoothWheel: true,
    })

    let frameId = 0

    const raf = (time) => {
      lenis.raf(time)
      frameId = requestAnimationFrame(raf)
    }

    frameId = requestAnimationFrame(raf)

    // Let `href="#id"` links ride the same easing as the wheel.
    const onAnchorClick = (event) => {
      const anchor = event.target.closest?.('a[href^="#"]')
      if (!anchor) return

      const id = anchor.getAttribute("href")
      if (!id || id === "#") return

      const target = document.querySelector(id)
      if (!target) return

      event.preventDefault()
      lenis.scrollTo(target, { offset: -80, duration: 1.4 })
    }

    document.addEventListener("click", onAnchorClick)

    return () => {
      document.removeEventListener("click", onAnchorClick)
      cancelAnimationFrame(frameId)
      lenis.destroy()
    }
  }, [])
}
