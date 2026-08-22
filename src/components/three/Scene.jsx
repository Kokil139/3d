import { Suspense, useEffect, useRef, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { useReducedMotion } from "motion/react"

import { BeanField, CoffeeBean } from "./CoffeeBean"
import { cn } from "@/lib/utils"

/**
 * Picks a device pixel ratio from a fixed pixel *budget* rather than a fixed
 * multiplier.
 *
 * A hero canvas is as wide as the window, so on a large display "dpr 2" can
 * mean a 14-megapixel framebuffer redrawn 60 times a second. Budgeting total
 * pixels instead keeps the cost flat from a laptop to an ultrawide, and the
 * softness is invisible on an out-of-focus, matte subject.
 */
const PIXEL_BUDGET = 2_400_000

function useCappedDpr(ref) {
  const [dpr, setDpr] = useState(1)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const measure = () => {
      const { width, height } = element.getBoundingClientRect()
      const area = Math.max(1, width * height)
      const deviceDpr = Math.min(window.devicePixelRatio || 1, 2)
      setDpr(Math.max(0.75, Math.min(deviceDpr, Math.sqrt(PIXEL_BUDGET / area))))
    }

    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return dpr
}

/**
 * Pauses the render loop whenever the canvas is off-screen. A WebGL scene
 * that keeps drawing behind three screens of content is the single biggest
 * scroll-jank source on a page like this.
 */
function useInView(ref, rootMargin = "200px") {
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}

/**
 * Three-point studio lighting, built from plain lights.
 *
 * An earlier version used drei's <Environment> with <Lightformer> children.
 * That renders a cubemap through a portal scene and puts every material on
 * the envMap shader path, which is a real cost for a marginal gain on a
 * subject this dark and matte. Plain directional lights compile faster, add
 * no render targets, and keep the whole scene inside one draw path.
 */
function StudioRig() {
  return (
    <>
      {/* Key: warm, high and to the right. */}
      <directionalLight position={[4, 5, 4]} intensity={2.6} color="#fff1de" />
      {/* Fill: cool and low, so the shadow side does not go dead. */}
      <directionalLight position={[-6, -1, 3]} intensity={0.7} color="#b8ccff" />
      {/* Rim: amber, from behind, separating the bean from the background. */}
      <directionalLight position={[-3, 2, -5]} intensity={1.9} color="#ffb347" />
      {/* Warm ground bounce. */}
      <hemisphereLight args={["#ffd9a8", "#3a2114", 0.5]} position={[0, 1, 0]} />
      <ambientLight intensity={0.28} />
    </>
  )
}

/**
 * The hero's 3D layer. Sits behind the copy and reacts to page scroll.
 *
 * `scrollProgress` is a Motion value; it is only ever read inside useFrame,
 * so scrolling never triggers a React re-render of the scene.
 */
export function Scene({ scrollProgress, className }) {
  const containerRef = useRef(null)
  const inView = useInView(containerRef)
  const dpr = useCappedDpr(containerRef)
  const shouldReduceMotion = useReducedMotion()
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        ref={containerRef}
        className={cn(
          "pointer-events-none absolute inset-0",
          // Graceful degradation: a warm radial glow stands in for the scene
          // if WebGL is unavailable or the context is lost.
          "bg-[radial-gradient(circle_at_55%_45%,oklch(0.36_0.047_44),transparent_62%)]",
          className
        )}
        aria-hidden="true"
      />
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn("pointer-events-none absolute inset-0", className)}
      aria-hidden="true"
    >
      <Canvas
        dpr={dpr}
        frameloop={inView && !shouldReduceMotion ? "always" : "demand"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 7], fov: 38 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (event) => {
            event.preventDefault()
            setFailed(true)
          })
        }}
        fallback={null}
      >
        <Suspense fallback={null}>
          <StudioRig />

          {/* Sized and dropped so the headline sits in clear space above it:
              the bean anchors the lower half of the frame rather than
              competing with the type for the centre. */}
          <CoffeeBean
            scrollProgress={scrollProgress}
            position={[0.35, -1.5, 0]}
            scale={1.6}
            segments={64}
          />

          <BeanField scrollProgress={scrollProgress} count={5} />
        </Suspense>
      </Canvas>
    </div>
  )
}
