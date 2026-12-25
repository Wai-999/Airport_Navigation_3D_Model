import React, { useEffect, useRef, useState } from 'react'

const navy = 0x0c2448,
  rubber = 0x18233b,
  chrome = 0xbccfe3,
  aluminum = 0x7489a5
const blue = 0x1658d5,
  darkBlue = 0x0c3c95,
  ice = 0xe6f5ff,
  teal = 0x4ad9eb
const sizeDefaults = [
  [40, 30, 15],
  [55, 40, 20],
  [70, 47, 27],
]

function sizeOf(dims, kind) {
  const values = sizeDefaults[kind]
    .map((fallback, i) => {
      const value = Number(dims?.[i])
      return Number.isFinite(value) && value > 0 ? Math.min(1000, value) : fallback
    })
    .sort((a, b) => b - a)
  return { height: values[0], width: values[1], depth: values[2] }
}

// All hardware lives in the same local coordinate space as its bag. The enclosing
// group is fitted to the entered outside dimensions, including wheels and handles.
function makeBag(T, RoundedBox, kind) {
  const group = new T.Group()
  const materials = new Map()
  function part(geometry, color, x = 0, y = 0, z = 0) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: color === chrome ? 0.28 : kind === 0 ? 0.87 : 0.43,
          metalness: color === chrome ? 0.47 : 0.07,
        }),
      )
    const mesh = new T.Mesh(geometry, materials.get(color))
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  function box(x, y, z, w, h, d, r, color, segments = 2) {
    return part(r ? new RoundedBox(w, h, d, segments, r) : new T.BoxGeometry(w, h, d), color, x, y, z)
  }
  function wheel(x, y, z, r, d, color) {
    const m = part(new T.CylinderGeometry(r, r, d, 24), color, x, y, z)
    m.rotation.z = Math.PI / 2
  }
  function tube(coords, r, color) {
    const curve = new T.CatmullRomCurve3(coords.map((p) => new T.Vector3(...p)))
    return part(new T.TubeGeometry(curve, 32, r, 6, false), color)
  }
  function zip(x, y, z, s = 1) {
    box(x, y, z, 1.18, 1.35, 0.81, 0.22, chrome)
    const pull = box(x + s * 0.4, y - 1.51, z + 0.21, 0.9, 2.65, 0.46, 0.19, chrome)
    pull.rotation.z = s * 0.27
    box(x + s * 0.54, y - 2.11, z + 0.45, 0.45, 0.54, 0.09, 0.04, navy).rotation.z = s * 0.27
  }
  function badge(x, y, z) {
    box(x, y, z, 6, 2.28, 0.52, 0.24, navy)
    for (let k = -1; k <= 1; k++) {
      box(x + 1.23 * k, y, z + 0.27, 0.79, 1.41, 0.1, 0.04, k === 1 ? teal : ice).rotation.z = -0.54
    }
  }

  if (kind === 0) {
    // Soft canvas top, padded shoulder straps, graduated front pockets and pulls.
    box(0, 20, 0, 30, 40, 14, 6.45, blue, 6)
    box(0, 20, -4.73, 29, 39, 7, 3.48, darkBlue, 4)
    box(0, 20, 3.78, 29.5, 38.6, 9, 4.49, 0x205fcf, 5)
    box(0, 5.07, 0.49, 30.11, 10.23, 15.1, 4.98, navy, 4)
    tube(
      [
        [-4, 38, -3],
        [-4, 41, -3],
        [-2, 42.2, -3],
        [2, 42.2, -3],
        [4, 41, -3],
        [4, 38, -3],
      ],
      1.12,
      navy,
    )
    for (const s of [-1, 1]) {
      tube(
        [
          [s * 4, 36, -6],
          [s * 6, 34, -11],
          [s * 9, 23, -14],
          [s * 10, 11, -11],
          [s * 13, 7, -5],
        ],
        2.32,
        navy,
      )
      box(12.7 * s, 11.5, -8, 2.2, 11.1, 1.1, 0.43, darkBlue).rotation.z = -s * 0.16
      box(11.7 * s, 15, -12.18, 3.3, 2.91, 1.38, 0.53, rubber)
      box(14.22 * s, 12, 0.21, 4.89, 13.45, 10.21, 2.33, darkBlue)
      box(14.22 * s, 17.49, 0.21, 5, 1.22, 10.35, 0.56, navy)
      tube(
        [
          [s * 14.84, 10, 1],
          [s * 14.84, 26, 1],
          [s * 14.13, 35.65, 1],
          [s * 10, 39.56, 1],
          [0, 40.08, 1],
        ],
        0.39,
        navy,
      )
    }
    box(0, 13.14, 7.47, 25.69, 20.64, 7.86, 3.89, 0x1850b5, 4)
    box(0, 13.14, 8, 25.31, 20.18, 7.96, 3.94, blue, 4)
    tube(
      [
        [-12.31, 10, 9.42],
        [-11.65, 20.15, 9.42],
        [-8.68, 22.47, 9.37],
        [0, 22.83, 9.31],
        [8.68, 22.47, 9.37],
        [11.65, 20.15, 9.42],
        [12.31, 10, 9.42],
      ],
      0.34,
      navy,
    )
    box(0, 14.45, 11.93, 22.4, 0.62, 0.41, 0.18, navy)
    box(0, 13.88, 11.94, 21.89, 0.42, 0.31, 0.13, 0x60acf0)
    zip(-8.17, 14.44, 12.29)
    zip(7.09, 22.38, 9.64, -1)
    badge(0, 30.15, 8.29)
  } else {
    const body = kind === 2 ? 0x114ab7 : blue
    const rib = kind === 2 ? 0x1958c4 : 0x2061db
    // Twin spinner casters, shrouds, axles and raised hubs.
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const x = s * 15.92,
          z = t * 7.53
        box(x, 6.03, z, 5.3, 5.81, 5.49, 1.76, navy)
        wheel(x, 2.31, z, 1.32, 5.57, navy)
        for (const side of [-1, 1]) {
          wheel(x + side * 1.77, 2.31, z, 2.31, 1.74, rubber)
          wheel(x + side * 2.67, 2.31, z, 1.32, 0.2, chrome)
          wheel(x + side * 2.79, 2.31, z, 0.71, 0.15, darkBlue)
        }
      }
    box(0, 29.51, 0, 39.51, 48.56, 21.9, 4.22, darkBlue, 4)
    box(0, 29.51, 0, 39.83, 48.93, 1.86, 0.56, navy)
    box(0, 29.51, 0, 39.91, 49.01, 0.22, 0.09, aluminum)
    for (const s of [-1, 1]) {
      box(0, 29.51, 6.08 * s, 39, 48.45, 10.64, 4.04, body, 5)
      for (let i = -4; i <= 4; i++) {
        const x = i * 3.89
        const h = (kind === 2 ? 39.64 : 40.63) - 1.28 * Math.abs(i)
        const r = box(x, 29.52, 11.18 * s, 2.56, h, 1.91, 0.94, rib, 3)
        if (kind === 2) r.rotation.z = i * 0.012
      }
      for (const t of [-1, 1]) {
        // Recessed glide feet and carry handle on the side of the shell.
        box(-19.51, 29.51 + t * 14.79, s * 6.32, 1.44, 5.74, 4.38, 0.71, navy)
        box(19.51, 29.51 + t * 5.46, s * 5.11, 1.53, 2.44, 2.7, 0.67, navy)
      }
      box(0, 53.59, s * 5.37, 16.38, 0.81, 4.62, 0.4, darkBlue)
      box(s * 5.84, 54.45, -5.45, 2, 2.21, 1.78, 0.39, chrome)
      box(s * 5.29, 54, 5.45, 2.31, 1.79, 2.63, 0.56, navy)
      box(20.48, 29.51, s * 5.11, 1.82, 11.24, 2.12, 0.83, navy)
    }
    box(0, 55.82, -5.45, 14.12, 1.98, 2.71, 0.88, navy)
    box(0, 56.81, -5.45, 5.28, 0.32, 1.47, 0.15, chrome)
    box(0, 54.99, 5.45, 11.89, 1.48, 2.65, 0.71, navy)
    box(19.87, 43.18, 0, 1.18, 9.27, 3.34, 0.59, navy)
    for (const y of [41.22, 42.47, 43.72]) box(20.48, y, 0, 0.48, 0.57, 1.61, 0.15, chrome)
    for (const s of [-1, 1]) {
      const pull = box(20.56, 46.69, s * 0.63, 0.51, 2.39, 0.86, 0.23, chrome)
      pull.rotation.x = s * 0.14
    }
    badge(0, 43.61, 12.14)
    if (kind === 2) {
      // A contrasting woven identification strap makes the checked case easy to spot.
      box(0, 19.46, 0, 40.39, 4.12, 24.95, 0.51, 0x079baa, 3)
      for (const s of [-1, 1]) {
        for (const y of [18.23, 20.69]) box(0, y, s * 12.453, 35.91, 0.19, 0.17, 0.06, teal)
      }
      box(2.42, 19.46, 12.48, 6.38, 4.31, 1.37, 0.56, rubber)
      box(2.42, 19.46, 13.29, 2.91, 2.62, 0.38, 0.17, navy)
      for (const s of [-1, 1]) box(2.42 + s * 2.27, 19.46, 13.16, 0.56, 2.65, 0.25, 0.1, aluminum)
    }
  }
  const bounds = new T.Box3().setFromObject(group)
  const size = bounds.getSize(new T.Vector3())
  const center = bounds.getCenter(new T.Vector3())
  group.position.set(-center.x, -bounds.min.y, -center.z)
  const model = new T.Group()
  model.add(group)
  return { model, size }
}
function mountBag(host, T, RoundedBox, kind) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  const canvas = renderer.domElement
  Object.assign(canvas.style, { width: '100%', height: '100%', display: 'block' })
  host.append(canvas)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2000)
  const { model, size } = makeBag(T, RoundedBox, kind)
  scene.add(model, new T.HemisphereLight(0xf1f8ff, 0xc6d9fa, 1.76))
  for (const [x, y, z, power, color] of [
    [-5, 8, 4, 2.57, 0xffffff],
    [4, 5, -5, 3.19, 0xe1f6ff],
    [3, 0, 3, 0.53, 0xd2ebff],
  ]) {
    const light = new T.DirectionalLight(color, power)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const texCanvas = document.createElement('canvas')
  texCanvas.width = texCanvas.height = 128
  const ctx = texCanvas.getContext('2d')
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(19,56,117,.47)')
  gradient.addColorStop(0.48, 'rgba(25,59,109,.26)')
  gradient.addColorStop(1, 'rgba(25,59,109,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  const shadowMap = new T.CanvasTexture(texCanvas)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)

  let yaw = -0.53
  let frame = 0
  let dims
  function draw() {
    frame = 0
    if (!dims) return
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    const { width, height, depth } = dims
    model.scale.set(width / size.x, height / size.y, depth / size.z)
    model.rotation.y = yaw
    shadow.scale.set(width * 1.66, depth * 1.86, 1)
    shadow.rotation.z = yaw
    const aspect = w / h
    const span = Math.hypot(width, depth)
    const fitScale = Math.min(1, Math.max(0.66, (height / 70) ** 0.37))
    const half = Math.max((height * 0.98 + span * 0.29) / fitScale, span / aspect) * 0.567
    camera.top = half
    camera.bottom = -half
    camera.left = -half * aspect
    camera.right = half * aspect
    camera.position.set(0, height * 0.49 + height * 0.66, height * 2.5)
    camera.lookAt(0, height * 0.49, 0)
    camera.far = height * 6 + 2
    camera.updateProjectionMatrix()
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    ) {
      renderer.setSize(w, h, false)
    }
    renderer.render(scene, camera)
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(request)
  observer.observe(host)
  return {
    update(values) {
      dims = sizeOf(values, kind)
      request()
    },
    rotate(delta) {
      yaw += delta
      request()
    },
    destroy() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      const materials = new Set()
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose()
          materials.add(o.material)
        }
      })
      materials.forEach((m) => m.dispose())
      shadowMap.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

function BagFallback({ kind, dims }) {
  const { height, width } = sizeOf(dims, kind)
  const w = Math.max(26, (135 * width) / height)
  return (
    <svg width="100%" height="100%" viewBox="-105 0 210 195" aria-hidden="true">
      <ellipse cx="0" cy="179" rx={w * 0.62} ry="6" fill="#164cc5" opacity=".09" />
      <rect x="-14" y="17" width="28" height="20" rx="6" fill="none" stroke="#143464" strokeWidth="6" />
      {kind !== 0 && [-1, 1].map((s) => <circle key={s} cx={s * w * 0.36} cy="171" r="7" fill="#133474" />)}
      <rect x={-w / 2} y="29" width={w} height="135" rx={kind === 0 ? 26 : 13} fill="#1252bd" />
      {kind === 0 ? (
        <rect x={-w * 0.44} y="96" width={w * 0.88} height="54" rx="12" fill="#2872ea" />
      ) : (
        [-2, -1, 0, 1, 2].map((i) => (
          <rect key={i} x={i * w * 0.155 - 3} y="40" width="6" height="112" rx="3" fill="#347dea" />
        ))
      )}
      <rect x="-12" y="50" width="24" height="9" rx="3" fill="#0c2453" />
      <path d="M-6 57l3-5m3 5l3-5m3 5l3-5" stroke="#fff" strokeWidth="2" />
    </svg>
  )
}

export default function BagModel({ dims, kind }) {
  const host = useRef(null),
    stage = useRef(null),
    drag = useRef(null)
  const latest = useRef(dims)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    latest.current = dims
    stage.current?.update(dims)
  }, [dims])
  useEffect(() => {
    let active = true
    setReady(false)
    Promise.all([import('three'), import('three/addons/geometries/RoundedBoxGeometry.js')])
      .then(([T, { RoundedBoxGeometry }]) => {
        if (!active) return
        stage.current = mountBag(host.current, T, RoundedBoxGeometry, kind)
        stage.current.update(latest.current)
        setReady(true)
      })
      .catch(() => {
        if (active) setReady(false)
      })
    return () => {
      active = false
      stage.current?.destroy()
      stage.current = null
    }
  }, [kind])
  return (
    <div
      role="img"
      tabIndex={ready ? 0 : undefined}
      aria-label={ready ? '3D bag preview. Drag or use left and right arrows to rotate.' : 'Bag preview'}
      style={{
        position: 'relative',
        height: '100%',
        width: '100%',
        touchAction: 'pan-y',
        cursor: ready ? 'grab' : 'default',
        background: 'radial-gradient(ellipse at 50% 80%,#dfeeff80,transparent 70%)',
      }}
      onPointerDown={(e) => {
        if (!ready || !e.isPrimary || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { id: e.pointerId, x: e.clientX }
      }}
      onPointerMove={(e) => {
        if (drag.current?.id !== e.pointerId) return
        stage.current?.rotate((e.clientX - drag.current.x) * 0.021)
        drag.current.x = e.clientX
      }}
      onLostPointerCapture={() => {
        drag.current = null
      }}
      onKeyDown={(e) => {
        if (ready && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault()
          stage.current?.rotate(((e.key === 'ArrowRight' ? 1 : -1) * Math.PI) / 8)
        }
      }}
    >
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {!ready && <BagFallback kind={kind} dims={dims} />}
    </div>
  )
}
