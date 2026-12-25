import * as T from 'three'
import { makeTerminal } from './terminal.js'
import { makeApron } from './apron.js'
import { coords, depths } from './trip.js'

const clamp = T.MathUtils.clamp
const vec = (...args) => new T.Vector3(...args)
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function floorShadow(w, d, x, z) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.shadowColor = 'rgba(24,52,88,.33)'
  ctx.shadowBlur = 65
  ctx.shadowOffsetX = 1152
  ctx.fillStyle = '#183458'
  ctx.fillRect(-1052, 92, 824, 328)
  const map = new T.CanvasTexture(canvas)
  const m = new T.Mesh(
    new T.PlaneGeometry(w * 1.26, d * 1.62),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.set(x, -2.24, z + 1.3)
  return m
}
function disposeGroup(group) {
  const seen = new Set()
  const release = (o) => {
    if (o?.dispose && !seen.has(o)) {
      seen.add(o)
      o.dispose()
    }
  }
  group.traverse((obj) => {
    release(obj.geometry)
    for (const mat of [obj.material].flat())
      if (mat) {
        for (const v of Object.values(mat)) if (v?.isTexture) release(v)
        release(mat)
      }
    if (obj.isInstancedMesh) release(obj)
    release(obj.shadow)
  })
}
export function createView(host, airport, arrival, onError) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const canvas = renderer.domElement
  host.prepend(canvas)
  canvas.tabIndex = 0
  canvas.setAttribute(
    'aria-label',
    'Terminal model. Drag to turn, scroll to zoom. In walk mode use arrow keys to move.',
  )
  canvas.addEventListener('webglcontextlost', onError)
  const scene = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 400),
    walk = new T.PerspectiveCamera(63, 1, 0.035, 280)
  const model = makeTerminal(airport, arrival)
  scene.add(model.group, makeApron(airport), floorShadow(64, 24, 0, 0), floorShadow(35, 24, 11.5, -24))
  const path = new T.Group()
  scene.add(path)
  const pt = (x, z) => vec(x, 0.088, z)
  const curve = new T.CatmullRomCurve3(
    [
      pt(-26, 3.45),
      pt(-16, 3.45),
      pt(-13, 3.45),
      pt(-8, 4.8),
      pt(-5, 4.8),
      pt(6, 4.8),
      pt(8, 4.8),
      pt(13, 3.45),
      pt(16, 3.45),
      pt(26, 3.45),
    ],
    false,
    'catmullrom',
    0.23,
  )
  const surface = (geo, c) => new T.Mesh(geo, new T.MeshBasicMaterial({ color: c }))
  function ribbon(width, height, color) {
    const g = new T.BufferGeometry(),
      v = [],
      tri = []
    for (let i = 0; i <= 200; i++) {
      const p = curve.getPointAt(i / 200),
        t = curve.getTangentAt(i / 200)
      for (const k of [-width / 2, width / 2]) v.push(p.x - t.z * k, height, p.z + t.x * k)
      const j = i * 2
      if (i > 0) tri.push(j - 2, j - 1, j, j, j - 1, j + 1)
    }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setIndex(tri)
    const m = surface(g, color)
    m.material.side = T.DoubleSide
    path.add(m)
  }
  ribbon(0.73, 0.065, 0xffffff)
  ribbon(0.45, 0.08, 0x1463ff)
  const rings = coords.map((x, i) => {
    const g = new T.Group()
    g.position.set(x, 0.091, depths[i])
    for (const [r, y, c] of [
      [0.78, 0, 0xffffff],
      [0.59, 0.01, 0x124fe7],
      [0.28, 0.02, 0xffffff],
    ]) {
      const o = surface(new T.CircleGeometry(r, 40), c)
      o.rotation.x = -Math.PI / 2
      o.position.y = y
      g.add(o)
    }
    path.add(g)
    return g
  })
  const pulse = surface(new T.RingGeometry(0.83, 1.02, 48), 0x1455ff)
  pulse.rotation.x = -Math.PI / 2
  pulse.material.transparent = true
  path.add(pulse)
  const chev = new T.Shape()
  chev.moveTo(-0.26, -0.16)
  chev.lineTo(0.04, -0.16)
  chev.lineTo(0.3, 0)
  chev.lineTo(0.04, 0.16)
  chev.lineTo(-0.26, 0.16)
  chev.lineTo(-0.02, 0)
  const arrows = Array.from({ length: 14 }, () => {
    const a = surface(new T.ShapeGeometry(chev), 0xffffff)
    a.rotation.x = -Math.PI / 2
    path.add(a)
    return a
  })
  const target = vec(0, 0, -5.4)
  let compact = false,
    width = 0,
    height = 0,
    zoom = 1,
    angle = 0.37,
    tilt = 0.66,
    step = 0,
    mode = 'model',
    wX = -26,
    wZ = 3.45,
    yaw = 0,
    pitch = 0.075,
    walking,
    playing = false
  let frame,
    previous = 0,
    dirty = true,
    slow = 0,
    eye = 1.65,
    keys = {},
    fpsCap = 32
  const labels = Array.from(host.querySelectorAll('[data-pin]'))
  function resize() {
    width = Math.max(1, host.clientWidth)
    height = Math.max(1, host.clientHeight)
    if (compact !== width / height < 0.94) {
      compact = !compact
      reset()
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, width < 600 ? 1.65 : 1.8))
    renderer.setSize(width, height, false)
    walk.aspect = width / height
    walk.updateProjectionMatrix()
    dirty = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  function reset() {
    angle = compact ? -1.095 : 0.37
    tilt = compact ? 0.91 : 0.66
    zoom = 1
    target.set(0, 0, compact ? -5 : -5.4)
    wX = coords[step]
    wZ = depths[step]
    yaw = 0
    pitch = 0.075
    walking = null
    dirty = true
  }
  function center() {
    reset()
    if (mode === 'model') {
      target.set(coords[step], 0, -0.3)
      zoom = 2.4
    }
  }
  function move(amt) {
    walking = null
    wX = clamp(wX + Math.sin(yaw) * amt, -28, 28)
    wZ = clamp(wZ - Math.cos(yaw) * amt, 1.65, 5.5)
    dirty = true
  }
  function slide(dir) {
    walking = null
    wX = clamp(wX + Math.cos(yaw) * dir, -28, 28)
    wZ = clamp(wZ + Math.sin(yaw) * dir, 1.65, 5.5)
    dirty = true
  }
  function turn(dx, dy, pan = false) {
    if (mode === 'walk') {
      walking = null
      yaw -= dx * 0.005
      pitch = clamp(pitch + dy * 0.004, -0.64, 0.92)
    } else if (pan) {
      const f = (ortho.right - ortho.left) / width
      target.x -= f * (dx * Math.cos(angle) + dy * Math.sin(angle))
      target.z -= f * (-dx * Math.sin(angle) + dy * Math.cos(angle))
      target.x = clamp(target.x, -32, 32)
      target.z = clamp(target.z, -32, 12)
    } else {
      angle -= dx * 0.006
      tilt = clamp(tilt + dy * 0.005, 0.22, 1.54)
    }
    dirty = true
  }
  function magnify(f) {
    zoom = clamp(zoom * f, 0.6, 5)
    dirty = true
  }
  function key(e) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'a', 'd', 'w', 's'].includes(e.key)) return
    e.preventDefault()
    keys[e.key] = e.type === 'keydown'
    dirty = true
  }
  const pointers = new Map()
  const spread = () => {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  canvas.onkeydown = canvas.onkeyup = key
  canvas.onblur = () => {
    keys = {}
  }
  canvas.onpointerdown = (e) => {
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
  }
  canvas.onpointermove = (e) => {
    const old = pointers.get(e.pointerId)
    if (!old) return
    const d = pointers.size === 2 ? spread() : 0
    pointers.set(e.pointerId, e)
    if (d && mode === 'model') {
      magnify(spread() / d)
      turn((e.x - old.x) * 0.5, (e.y - old.y) * 0.5, true)
    } else turn(e.x - old.x, e.y - old.y, e.shiftKey || e.buttons === 2)
  }
  canvas.onlostpointercapture =
    canvas.onpointerup =
    canvas.onpointercancel =
      (e) => pointers.delete(e.pointerId)
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onwheel = (e) => {
    e.preventDefault()
    if (mode === 'walk') move(-e.deltaY * 0.012)
    else magnify(Math.exp(-e.deltaY * 0.0016))
  }
  function setState(opts) {
    const changing = step !== opts.step,
      switching = mode !== opts.mode
    step = opts.step
    mode = opts.mode
    model.interior.visible = mode === 'walk'
    model.setNight(opts.night)
    renderer.shadowMap.needsUpdate = true
    path.visible = opts.routeShown
    eye = opts.seated ? 1.2 : 1.65
    playing = opts.playing
    pulse.position.copy(rings[step].position)
    pulse.position.y += 0.03
    if (switching) reset()
    if (changing && mode === 'walk') {
      if (reduced()) reset()
      else
        walking = {
          x: wX,
          z: wZ,
          yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)),
          start: performance.now(),
          duration: Math.min(4300, Math.max(1000, Math.abs(wX - coords[step]) * 225)),
        }
    }
    if (changing && mode === 'model' && zoom > 1.4) center()
    dirty = true
  }
  function animate(t) {
    frame = requestAnimationFrame(animate)
    if ((!dirty && t - previous < (reduced() && !playing ? 180 : 1000 / fpsCap)) || document.hidden) return
    const delta = Math.min(0.1, (t - previous) / 1000)
    previous = t
    dirty = false
    if (!reduced()) model.tick?.(t * 0.001)
    let camera = ortho
    const dx = Number(!!(keys.ArrowRight || keys.d)) - Number(!!(keys.ArrowLeft || keys.a))
    const dz = Number(!!(keys.ArrowUp || keys.w)) - Number(!!(keys.ArrowDown || keys.s))
    if (mode === 'model') {
      if (dx || dz) turn(-dx * delta * 200, dz * delta * 130)
      const span = Math.max(compact ? 65 : 80, height ? (width / height) * 44 : 80) / zoom,
        h = (span * height) / width
      ortho.left = -span / 2
      ortho.right = span / 2
      ortho.top = h * 0.5
      ortho.bottom = -h * 0.5
      ortho.position
        .set(Math.sin(angle) * Math.cos(tilt), Math.sin(tilt), Math.cos(angle) * Math.cos(tilt))
        .multiplyScalar(118)
        .add(target)
      ortho.lookAt(target)
      ortho.updateProjectionMatrix()
      ortho.updateMatrixWorld()
      labels.forEach((el, i) => {
        const p = vec(coords[i], 0.1, depths[i]).project(ortho)
        el.style.left = ((p.x + 1) * width * 0.5).toFixed(1) + 'px'
        el.style.top = ((1 - p.y) * height * 0.5).toFixed(1) + 'px'
        el.style.visibility = Math.abs(p.y) > 0.96 || Math.abs(p.x) > 0.97 ? 'hidden' : 'visible'
      })
    } else {
      camera = walk
      if (dx) turn(-dx * delta * 355, 0)
      if (dz) move(dz * delta * 3.5)
      if (walking) {
        const f = clamp((t - walking.start) / walking.duration, 0, 1),
          u = T.MathUtils.smoothstep(f, 0.1, 0.85)
        const face = Math.sign(coords[step] - walking.x) * Math.PI * 0.5
        const fade = T.MathUtils.smoothstep(f, 0, 0.21)
        yaw = (walking.yaw * (1 - fade) + face * fade) * (1 - T.MathUtils.smoothstep(f, 0.75, 1))
        pitch = 0.095
        wX = T.MathUtils.lerp(walking.x, coords[step], u)
        wZ = T.MathUtils.lerp(walking.z, depths[step], u)
        if (f >= 1) walking = null
      }
      walk.position.set(wX, eye, wZ)
      walk.rotation.order = 'YXZ'
      walk.rotation.set(pitch, -yaw, 0)
    }
    const u = reduced() ? 0 : (t / 1700) % 1
    pulse.scale.setScalar(1 + u * 0.85)
    pulse.material.opacity = 0.87 * (1 - u)
    arrows.forEach((a, i) => {
      const f = (i + (reduced() ? 0 : (t / 2250) % 1)) / arrows.length,
        p = curve.getPointAt(f)
      a.position.copy(p)
      a.position.y = 0.098
      a.visible = !coords.some((x) => Math.abs(x - p.x) < 1)
    })
    renderer.render(scene, camera)
    if (delta > 0.057 && ++slow === 32) {
      renderer.setPixelRatio(1)
      renderer.setSize(width, height, false)
      fpsCap = 24
    }
  }
  animate(performance.now())
  return {
    setState,
    reset,
    center,
    move,
    slide,
    magnify,
    turn,
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', onError)
      disposeGroup(scene)
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
