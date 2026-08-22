import { Suspense, useEffect, useRef, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { useReducedMotion } from "motion/react"

import { BeanField, CoffeeBean } from "./CoffeeBean"
import { cn } from "@/lib/utils"

/**
 * Picks a device pixel ratio from a fixed pixel budget rather than a fixed multiplier.
 * Keeps total framebuffer area capped at ~2.4M pixels so 4K monitors don't stall the GPU.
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
 * Pauses the render loop whenever the canvas is off-screen.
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
 * High-contrast studio lighting tuned for deep dark-roast materials.
 */
function StudioRig() {
  return (
      <>
        {/* Key: warm, high and to the right */}
        <directionalLight position={[4, 5, 4]} intensity={2.8} color="#fff1de" />
        {/* Fill: cool and low so shadow details remain subtle but legible */}
        <directionalLight position={[-6, -1, 3]} intensity={0.75} color="#b8ccff" />
        {/* Rim: amber specular rim light from behind for edge separation */}
        <directionalLight position={[-3, 2, -5]} intensity={2.2} color="#ffb347" />
        {/* Warm ambient bounce from below */}
        <hemisphereLight args={["#ffd9a8", "#23140d", 0.55]} position={[0, 1, 0]} />
        <ambientLight intensity={0.25} />
      </>
  )
}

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
            // Disable R3F's raycasting/event listener system entirely to save CPU frame cycles
            events={() => ({})}
            frameloop={inView && !shouldReduceMotion ? "always" : "demand"}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              stencil: false, // Saves GPU memory allocations
            }}
            camera={{ position: [0, 0, 7], fov: 38 }}
            onCreated={({ gl }) => {
              const handleContextLost = (event) => {
                event.preventDefault()
                setFailed(true)
              }
              gl.domElement.addEventListener("webglcontextlost", handleContextLost, {
                once: true,
              })
            }}
            fallback={null}
        >
          <Suspense fallback={null}>
            <StudioRig />

            <CoffeeBean
                scrollProgress={scrollProgress}
                position={[0.35, -1.5, 0]}
                scale={1.6}
                segments={64}
            />

            {/* Scaled from 5 to 24 background beans using the InstancedMesh optimization */}
            <BeanField scrollProgress={scrollProgress} count={24} />
          </Suspense>
        </Canvas>
      </div>
  )
}