import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Heart({ onTap }: { onTap: () => void }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = host.current
    if (!node) return
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    camera.position.set(0, 0, 7)
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(300, 300)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    node.appendChild(renderer.domElement)

    const shape = new THREE.Shape()
    shape.moveTo(0, -0.65)
    shape.bezierCurveTo(-0.15, -0.45, -1.35, 0.35, -1.2, 1.05)
    shape.bezierCurveTo(-1.05, 1.75, -0.2, 1.65, 0, 1.05)
    shape.bezierCurveTo(0.2, 1.65, 1.05, 1.75, 1.2, 1.05)
    shape.bezierCurveTo(1.35, 0.35, 0.15, -0.45, 0, -0.65)
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelSegments: 5, steps: 2, bevelSize: 0.12, bevelThickness: 0.12, curveSegments: 24 })
    geometry.center()
    const material = new THREE.MeshPhysicalMaterial({ color: '#ff5b91', metalness: 0.18, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 })
    const heart = new THREE.Mesh(geometry, material)
    heart.rotation.z = Math.PI
    scene.add(heart)
    scene.add(new THREE.AmbientLight('#ffd6e5', 2))
    const key = new THREE.PointLight('#ffffff', 45)
    key.position.set(-3, 4, 5)
    scene.add(key)
    const pink = new THREE.PointLight('#ff3d8c', 24)
    pink.position.set(3, -2, 3)
    scene.add(pink)

    let frame = 0
    let raf = 0
    const animate = () => {
      frame += 0.012
      heart.rotation.y = Math.sin(frame * 0.8) * 0.2
      heart.rotation.x = Math.cos(frame) * 0.08
      const pulse = 1 + Math.sin(frame * 2.4) * 0.045
      heart.scale.setScalar(pulse)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()
    const resize = () => renderer.setSize(Math.min(node.clientWidth, 300), Math.min(node.clientWidth, 300))
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      node.removeChild(renderer.domElement)
    }
  }, [])

  return <button className="heart-button" onClick={onTap} aria-label="Открыть подарок"><div className="heart-canvas" ref={host} /><span className="tap-hint">нажми на сердечко</span></button>
}