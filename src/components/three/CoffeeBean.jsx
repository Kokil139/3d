import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

/**
 * Builds a coffee-bean mesh from a sphere.
 *
 * Three deformations, in order:
 *  1. squash the sphere into an ellipsoid (long on X, flat on Z),
 *  2. press a gaussian valley into both flat faces along the X axis —
 *     this is the bean's signature crease,
 *  3. wave the crease slightly so it isn't a dead-straight line.
 *
 * Built once and cached: the geometry never changes, only its transform.
 */
function createBeanGeometry(segments = 96) {
  const geometry = new THREE.SphereGeometry(1, segments, segments)
  const position = geometry.attributes.position
  const vertex = new THREE.Vector3()

  const LENGTH = 1.0
  const HEIGHT = 0.66
  const DEPTH = 0.5
  const CREASE_DEPTH = 0.3
  const CREASE_WIDTH = 0.2

  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i)

    // 1. Ellipsoid.
    vertex.x *= LENGTH
    vertex.y *= HEIGHT
    vertex.z *= DEPTH

    // 3. A gentle S-curve so the crease meanders like a real bean.
    const creaseCenter = 0.07 * Math.sin(vertex.x * 2.1)

    // 2. Gaussian valley centred on the crease line, tapering out towards
    //    the tips so the ends stay rounded rather than pinched.
    const distance = (vertex.y - creaseCenter) / CREASE_WIDTH
    const falloff = Math.exp(-distance * distance)
    const taper = 1 - Math.min(1, Math.abs(vertex.x) / LENGTH) ** 3

    vertex.z -= Math.sign(vertex.z) * CREASE_DEPTH * falloff * taper

    position.setXYZ(i, vertex.x, vertex.y, vertex.z)
  }

  position.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()

  return geometry
}

export function useBeanGeometry(segments) {
  return useMemo(() => createBeanGeometry(segments), [segments])
}

/**
 * The hero bean. `scrollProgress` is a Motion value read inside useFrame —
 * never during render — so scroll drives rotation without re-rendering React.
 */
export function CoffeeBean({
  scrollProgress,
  position = [0, 0, 0],
  scale = 1,
  rotationSpeed = 0.18,
  segments = 96,
  roughness = 0.44,
  color = "#3a2318",
}) {
  const meshRef = useRef(null)
  const geometry = useBeanGeometry(segments)

  useFrame((state, delta) => {
    const mesh = meshRef.current
    if (!mesh) return

    const progress = scrollProgress ? scrollProgress.get() : 0

    // Idle spin, plus a scroll-driven quarter turn on top of it.
    mesh.rotation.y += delta * rotationSpeed
    mesh.rotation.x = -0.28 + progress * 1.5
    mesh.rotation.z = 0.35 - progress * 0.6

    // Breathe very slightly so it never reads as a static render.
    const breathe = 1 + Math.sin(state.clock.elapsedTime * 0.6) * 0.012
    mesh.scale.setScalar(scale * breathe)
  })

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={position}
      scale={scale}
    >
      {/* Standard, not physical. Clearcoat/sheen add a visible sheen on a
          glossy subject, but this bean is dark and matte, and those terms
          balloon the compiled shader — enough to stall first paint on
          Windows/ANGLE. A little metalness reads as the same oily surface. */}
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={0.18}
      />
    </mesh>
  )
}

/**
 * A slow drift of background beans. Each gets its own phase so the field
 * never pulses in unison. All motion happens on the GPU-bound transform,
 * and the geometry is shared across every instance.
 */
export function BeanField({ count = 7, scrollProgress }) {
  const groupRef = useRef(null)
  const geometry = useBeanGeometry(32)

  const beans = useMemo(() => {
    // Deterministic pseudo-random so the layout is stable between reloads.
    let seed = 20240822
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }

    return Array.from({ length: count }, () => ({
      position: [
        (random() - 0.5) * 11,
        (random() - 0.5) * 6.5,
        -2.5 - random() * 4,
      ],
      rotation: [random() * Math.PI, random() * Math.PI, random() * Math.PI],
      scale: 0.16 + random() * 0.22,
      phase: random() * Math.PI * 2,
      speed: 0.1 + random() * 0.18,
    }))
  }, [count])

  useFrame((state) => {
    const group = groupRef.current
    if (!group) return

    const time = state.clock.elapsedTime
    const progress = scrollProgress ? scrollProgress.get() : 0

    // Parallax: the field drifts up faster than the hero bean on scroll.
    group.position.y = progress * 3.2

    const children = group.children
    for (let i = 0; i < children.length; i++) {
      const bean = beans[i]
      const child = children[i]
      child.rotation.y = bean.rotation[1] + time * bean.speed
      child.rotation.x = bean.rotation[0] + Math.sin(time * 0.4 + bean.phase) * 0.3
      child.position.y =
        bean.position[1] + Math.sin(time * 0.5 + bean.phase) * 0.22
    }
  })

  return (
    <group ref={groupRef}>
      {beans.map((bean, index) => (
        <mesh
          key={index}
          geometry={geometry}
          position={bean.position}
          rotation={bean.rotation}
          scale={bean.scale}
        >
          {/* Background beans are small, dark and out of focus — a standard
              material is indistinguishable here and far cheaper to shade. */}
          <meshStandardMaterial
            color="#2b1a11"
            roughness={0.6}
            metalness={0.03}
          />
        </mesh>
      ))}
    </group>
  )
}
