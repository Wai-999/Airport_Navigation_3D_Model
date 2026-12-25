import * as T from 'three'

// Single bevel edge per side. Sharing vertices cuts the per-seat mesh to 24
// vertices and 44 triangles while retaining smooth edge highlights.
function beveledBox(radius) {
  const g = new T.BufferGeometry()
  const vertices = [],
    normals = [],
    indices = []
  for (let i = 0; i < 8; i++) {
    const dir = [1, 2, 4].map((bit) => (i & bit ? 1 : -1))
    for (let axis = 0; axis < 3; axis++) {
      vertices.push(...dir.map((v, j) => v * (j === axis ? 0.5 : 0.5 - radius)))
      normals.push(...dir.map((v, j) => (j === axis ? v : 0)))
    }
  }
  const p = (n) => new T.Vector3().fromArray(vertices, n * 3)
  function tri(a, b, c) {
    const u = p(a)
    if (p(b).sub(u).cross(p(c).sub(u)).dot(u) > 0) indices.push(a, b, c)
    else indices.push(a, c, b)
  }
  function quad(a, b, c, d) {
    tri(a, b, c)
    tri(c, d, a)
  }
  for (let i = 0; i < 8; i++) {
    tri(i * 3, i * 3 + 1, i * 3 + 2)
    for (let a = 0; a < 3; a++) {
      const b = (a + 1) % 3,
        c = (a + 2) % 3
      if (!(i & (1 << a))) {
        const n = i | (1 << a)
        quad(i * 3 + b, n * 3 + b, n * 3 + c, i * 3 + c)
      }
      if (!(i & ((1 << b) | (1 << c)))) {
        const u = i | (1 << b),
          v = i | (1 << c)
        quad(i * 3 + a, u * 3 + a, (u | v) * 3 + a, v * 3 + a)
      }
    }
  }
  g.setIndex(indices)
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  return g
}

// Passenger-height, illustrative cutaway. Coordinates are local to this rehearsal,
// never used as measured airport coordinates, walking times or flight assignments.
export function makeTerminal(airport = 'ICN', arrival = false) {
  const bkk = airport === 'BKK'
  const group = new T.Group()
  const interior = new T.Group()
  interior.name = 'Walkthrough enclosure'
  interior.visible = false
  group.add(interior)
  group.name = airport + (arrival ? ' arrivals' : ' departures')
  const navy = 0x182f4b,
    steel = 0x8596a3,
    silver = 0xc6d2da,
    dark = 0x34475b
  const white = 0xf6f7f4,
    cobalt = bkk ? 0x1c808b : 0x235cba
  const accent = bkk ? 0xb88650 : 0x23a4b7,
    gold = 0xffc037
  let seed = 314159
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pick = (list) => list[Math.floor(random() * list.length)]
  const M = T.Matrix4,
    V = T.Vector3,
    Q = T.Quaternion,
    tau = Math.PI * 2
  const mat = (opts) => new T.MeshStandardMaterial({ roughness: 0.58, ...opts })
  const basic = (opts) => new T.MeshBasicMaterial(opts)
  const diffuse = mat({}),
    metal = mat({ roughness: 0.32, metalness: 0.16 })
  const glass = mat({
    color: 0x79b8d2,
    side: T.DoubleSide,
    opacity: 0.19,
    transparent: true,
    depthWrite: false,
    roughness: 0.18,
  })
  const light = new T.HemisphereLight(0xf4faff, 0xe6e4e0, 1.82)
  const sun = new T.DirectionalLight(0xfff8e8, 2.03)
  sun.position.set(-22, 32, -19)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -33, right: 33, top: 31, bottom: -31, near: 1, far: 93 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 0.023
  const fill = new T.DirectionalLight(0xf1f8ff, 0.61)
  fill.position.set(15, 14, 25)
  group.add(light, sun, fill)

  // Repeated geometry is batched by shape and finish. Moving people and bags
  // update only their own small instance buffers.
  const cube = new T.BoxGeometry()
  const soft = beveledBox(0.075)
  const circle = new T.CylinderGeometry(0.5, 0.5, 1, 10)
  const tube = new T.CylinderGeometry(0.5, 0.5, 1, 7, 1, true)
  const round = new T.SphereGeometry(0.5, 8, 5)
  const leaf = new T.SphereGeometry(0.5, 4, 3)
  const sheet = new T.PlaneGeometry(1, 1)
  const batches = new Map(),
    moving = []
  let parent = new M(),
    anim = null,
    walkOnly = false
  function local(x, y, z, yaw, draw, size = 1) {
    const saved = parent
    parent = saved
      .clone()
      .multiply(new M().makeTranslation(x, y, z))
      .multiply(new M().makeRotationY(yaw))
      .scale(new V(size, size, size))
    draw()
    parent = saved
  }
  function shape(geometry, x, y, z, w, h, d, color, material = diffuse, q = null, cast = true) {
    const key = [walkOnly, geometry.id, material.id, cast, !!anim].join('-')
    if (!batches.has(key)) batches.set(key, { geometry, material, cast, walkOnly, items: [] })
    const batch = batches.get(key)
    const m = new M().compose(new V(x, y, z), q || new Q(), new V(w, h, d)).premultiply(parent)
    if (anim) anim.push({ batch, i: batch.items.length, m })
    batch.items.push([m, color])
  }
  const rot = (x, y = 0, z = 0) => new Q().setFromEuler(new T.Euler(x, y, z))
  const box = (...args) => shape(cube, ...args)
  const pad = (...args) => shape(soft, ...args)
  const ball = (...args) => shape(round, ...args)
  const cyl = (x, y, z, radius, height, c, m = diffuse) =>
    shape(circle, x, y, z, 2 * radius, height, 2 * radius, c, m)
  function pipe(x, y, z, X, Y, Z, r, c = silver, m = metal) {
    const v = new V(X - x, Y - y, Z - z)
    const len = v.length()
    if (len < 0.0001) return
    shape(
      tube,
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      2 * r,
      len,
      2 * r,
      c,
      m,
      new Q().setFromUnitVectors(new V(0, 1, 0), v.normalize()),
    )
  }
  function texture(w, h, draw) {
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    draw(cv.getContext('2d'), w, h)
    const tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }
  const ao = basic({
    transparent: true,
    depthWrite: false,
    map: texture(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, 'rgba(18,39,61,.42)')
      g.addColorStop(0.46, 'rgba(29,53,76,.20)')
      g.addColorStop(1, 'rgba(29,53,76,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 128, 128)
    }),
  })
  const flat = rot(-Math.PI / 2)
  function shade(x, z, w, d, y = 0.024) {
    shape(sheet, x, y, z, w, d, 1, 0xffffff, ao, flat, false)
  }

  // Speckled stone and joint grid, with a continuous course through the route.
  const stone = texture(1024, 1024, (ctx) => {
    ctx.fillStyle = '#a8b5c0'
    ctx.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const f = 225 + Math.floor(random() * 11)
        ctx.fillStyle = bkk
          ? 'rgb(' + (f + 4) + ',' + (f + 1) + ',' + (f - 4) + ')'
          : 'rgb(' + (f - 3) + ',' + (f + 1) + ',' + (f + 3) + ')'
        ctx.fillRect(i * 128 + 1, j * 128 + 1, 127, 127)
        ctx.fillStyle = 'rgba(255,255,255,.78)'
        ctx.fillRect(i * 128 + 1, j * 128 + 1, 127, 1)
      }
    for (let i = 0; i < 42000; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(40,55,61,.056)' : 'rgba(255,255,255,.4)'
      ctx.fillRect(random() * 1024, random() * 1024, random() * 2.7, random() * 2)
    }
  })
  stone.wrapS = stone.wrapT = T.RepeatWrapping
  stone.repeat.set(8, 3)
  box(0, -0.53, 0, 63.6, 0.66, 23.65, 0x879eb1, metal, null, false)
  box(0, -0.23, 0, 64, 0.445, 24, 0xd0dce4, metal, null, false)
  box(0, -0.34, 12.002, 63.9, 0.065, 0.022, 0x74899a, metal, null, false)
  for (let x = -31; x < 32; x += 2) box(x, -0.153, 12.002, 0.016, 0.25, 0.02, 0x96a7b6)
  shape(sheet, 0, 0, 0, 64, 24, 1, 0xffffff, mat({ map: stone, roughness: 0.33 }), flat, false)
  for (const z of [-9.5, 0.72, 6.55, 11.78]) {
    box(0, 0.004, z, 63.95, 0.007, 0.15, 0x8598a4, metal, null, false)
    box(0, 0.004, z - 0.14, 63.95, 0.009, 0.025, 0x506778, metal, null, false)
  }
  for (const x of [-31.75, -21, -10.5, 0.5, 11, 21, 31.75]) {
    box(x, 0.006, -4.3, 0.055, 0.006, 9.95, 0x9baeb8, metal, null, false)
  }
  // Curtain wall with transoms, seals, tension rods and a cut-away roof segment.
  const glazing = basic({
    map: texture(32, 256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256)
      g.addColorStop(0, 'rgba(81,156,202,.36)')
      g.addColorStop(0.52, 'rgba(167,218,240,.11)')
      g.addColorStop(0.54, 'rgba(255,255,255,.20)')
      g.addColorStop(1, 'rgba(70,156,192,.31)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 32, 256)
    }),
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const crown = (x) => (bkk ? 7.8 : 7.4 + 1.27 * Math.cos(x * 0.129))
  for (let i = 0; i <= 24; i++) {
    const x = ((i - 12) * 8) / 3,
      h = crown(x)
    box(x, h * 0.5, -11.76, 0.095, h, 0.15, silver, metal)
    box(x, h * 0.5, -11.65, 0.044, h, 0.04, steel, metal)
    if (i === 24) break
    const X = x + 8 / 3,
      H = crown(X)
    shape(sheet, (x + X) / 2, (h + H) / 4, -11.81, 8 / 3, (h + H) / 2, 1, 0xffffff, glazing, null, false)
    for (const k of [0.34, 0.68, 0.975]) pipe(x, h * k, -11.75, X, H * k, -11.75, 0.046, silver)
    if (i % 3 === 0 || i % 3 === 2) {
      pipe(x, i % 3 === 0 ? 0.13 : h, -11.54, X, i % 3 === 0 ? H : 0.13, -11.54, 0.029, steel)
    }
    const angle = Math.atan2(H - h, X - x)
    for (const [z, d] of [
      [-11.68, 1.28],
      [-10.18, 0.42],
    ]) {
      box(
        (x + X) / 2,
        (h + H) / 2 + 0.12,
        z,
        Math.hypot(X - x, H - h) + 0.022,
        0.19,
        d,
        white,
        metal,
        rot(0, 0, angle),
      )
    }
    pipe(x, h - 0.49, -10.4, X, H - 0.49, -10.4, 0.089, white)
    pipe(x, h, -10.4, (x + X) / 2, (h + H) / 2 - 0.49, -10.4, 0.042, silver)
    pipe((x + X) / 2, (h + H) / 2 - 0.49, -10.4, X, H, -10.4, 0.042, silver)
    box(x, h, -10.87, 0.11, 0.23, 2.18, silver, metal)
  }
  box(0, 0.32, -11.68, 64, 0.64, 0.31, 0xafbfcd, metal)
  box(0, 0.68, -11.68, 64, 0.065, 0.43, white, metal)
  for (let x = -32; x <= 32; x += 8) {
    const h = crown(x)
    cyl(x, 0.28, -10.68, 0.34, 0.56, steel, metal)
    cyl(x, h * 0.5, -10.68, 0.185, h, white, metal)
    shade(x, -10.68, 2, 2)
    if (bkk) {
      for (let j = 0; j < 8; j++) {
        const arc = (a) => [x, 1.8 + 6.7 * Math.sin(a), -11 + 5.5 * (1 - Math.cos(a))]
        const a = arc((j * Math.PI) / 17),
          b = arc(((j + 1) * Math.PI) / 17)
        const inside = (t) => [t[0], t[1] - 0.46, t[2] + 0.44]
        pipe(...a, ...b, 0.122, 0xb8c6cf)
        pipe(...inside(a), ...inside(b), 0.07, white)
        pipe(...a, ...inside(b), 0.049, steel)
        pipe(...b, ...inside(b), 0.04, silver)
      }
    } else {
      for (const dir of [-1, 1])
        if (Math.abs(x + dir * 2.667) < 32) {
          pipe(x, h * 0.51, -10.68, x + dir * 2.667, crown(x + dir * 2.667) - 0.43, -10.39, 0.086, white)
        }
      pipe(x, h * 0.57, -10.68, x, h, -8.82, 0.124, white)
      pipe(x, h, -11.7, x, h, -8.55, 0.095, white)
      pipe(x, h + 1, -11.3, x, h, -8.55, 0.026, dark)
      pipe(x, h, -11.3, x, h + 1.13, -11.3, 0.075, white)
    }
  }
  // Sign faces are rendered from text in the scene, separate from the screen UI.
  const icons = {
    lift: 'M2 8h20v14H2z M4 10v10h16V10z M5 5l4-4 4 4-1 1-3-3-3 3z M13 3l3 3 3-3 1 1-4 4-4-4z M7 12h3v7H7z M14 12h3v7h-3z',
    entry: 'M13 3h8v18h-8v-2h6V5h-6z M2 11h10L8 7l1.5-1.5L16 12l-6.5 6.5L8 17l4-4H2z',
    board:
      'M2 3h20v15H2z M10 18h4v2h5v2H5v-2h5z M5 6v2h3V6z M10 6v2h9V6z M5 10v2h3v-2z M10 10v2h9v-2z M5 14v1h3v-1z M10 14v1h9v-1z',
    bag: 'M4 7h4V4c0-2 8-2 8 0v3h4v13H4z M10 5v2h4V5z M7 9v9h1V9z M16 9v9h1V9z M6 20h3v2H6z M15 20h3v2h-3z',
    shield: 'M12 2L21 5V11Q20 18 12 22Q4 18 3 11V5Z M6 11l5 5 7-8-1.6-1.5-5.5 6L7.6 9z',
    passport:
      'M4 2h16v20H4z M8 17v2h8v-2z M8 10a4 4 0 1 1 8 0a4 4 0 1 1-8 0z M9.4 10a2.6 2.6 0 1 1 5.2 0a2.6 2.6 0 1 1-5.2 0z',
    plane: 'M10.5 3Q12 -.5 13.5 3L14 9l8 5v2l-8-2-1 5 3 2v1l-4-.8-4 .8v-1l3-2-1-5-8 2v-2l8-5z',
    bus: 'M4 4Q4 2 12 2Q20 2 20 4V20h-2v2h-3v-2H9v2H6v-2H4z M6 6v7h12V6z M7 15v2h3v-2z M14 15v2h3v-2z',
  }
  const signMap = new Map()
  function face(x, y, z, w, h, map) {
    shape(sheet, x, y, z, w, h, 1, 0xffffff, map, null, false)
  }
  function sign(x, y, z, w, label, ko, th, picture, h = 0.98, small = false) {
    const key = label + ':' + w
    if (!signMap.has(key)) {
      const sw = Math.round((192 * w) / h)
      signMap.set(
        key,
        basic({
          map: texture(sw, 192, (ctx, s) => {
            ctx.fillStyle = bkk ? '#142b36' : '#102944'
            ctx.fillRect(0, 0, s, 192)
            ctx.fillStyle = '#ffcb3c'
            ctx.fillRect(0, 0, 12, 192)
            ctx.save()
            ctx.translate(28, 30)
            ctx.scale(5.45, 5.45)
            ctx.fill(new Path2D(icons[picture]), 'evenodd')
            ctx.restore()
            ctx.fillStyle = '#fff'
            ctx.font = 'bold 77px Arial, sans-serif'
            ctx.fillText(label, 180, 96, s - 201)
            ctx.fillStyle = '#ffdc73'
            ctx.font = 'bold 53px sans-serif'
            ctx.fillText(bkk ? th : ko, 182, 160, s - 201)
          }),
        }),
      )
    }
    box(x, y, z, w + 0.075, h + 0.07, 0.18, navy)
    face(x, y, z + 0.092, w, h, signMap.get(key))
    if (!small)
      for (const side of [-1, 1]) {
        const xx = x + side * (w * 0.5 - 0.2)
        cyl(xx, y * 0.5, z - 0.15, 0.056, y, steel, metal)
        cyl(xx, 0.05, z - 0.15, 0.18, 0.095, dark, metal)
        shade(xx, z - 0.15, 0.85, 0.5)
      }
  }

  // Props retain a readable silhouette at overview distance. Handles, feet,
  // stitching, wheels and belt clips are rendered at passenger height.
  function planter(x, z, r = 0.51, tall = 1) {
    local(x, 0, z, random() * tau, () => {
      shade(0, 0, 3.4 * r, 3.4 * r)
      cyl(0, 0.1, 0, r * 0.83, 0.2, dark)
      cyl(0, 0.39, 0, r, 0.64, white)
      cyl(0, 0.66, 0, r + 0.013, 0.045, steel, metal)
      cyl(0, 0.716, 0, r * 0.95, 0.023, 0x534d46)
      if (tall > 1.25) {
        pipe(0, 0.71, 0, 0.05, 1.72, 0, 0.061, 0x795e49)
        for (let j = 0; j < 7; j++) {
          const a = (tau * j) / 7
          const dx = Math.sin(a) * r * 0.9,
            dz = Math.cos(a) * r * 0.9
          pipe(0, 1.07, 0, dx, 1.82 + random() * 0.5, dz, 0.032, 0x735641)
          shape(
            leaf,
            dx,
            1.91 + random() * 0.41,
            dz,
            0.76,
            0.84,
            0.77,
            pick([0x589445, 0x44864e, 0x569557, 0x78a24b]),
            diffuse,
            rot(0, a),
          )
        }
      }
      for (let i = 0; i < (tall > 1.25 ? 16 : 32); i++) {
        const a = i * 2.399,
          curve = 0.3 + random() * 0.83,
          length = (0.49 + random() * 0.51) * (tall > 1.25 ? 0.44 : tall)
        const rad = r * 0.51 + Math.sin(curve) * length * 0.28
        shape(
          leaf,
          Math.sin(a) * rad,
          0.72 + length * Math.cos(curve) * 0.45,
          Math.cos(a) * rad,
          0.18,
          length,
          0.09,
          pick([0x2f7659, 0x418542, 0x70a83f, 0x3f925b, 0x7cac52]),
          diffuse,
          new Q().setFromEuler(new T.Euler(curve, a, 0, 'YXZ')),
        )
      }
    })
  }
  function seatRow(x, z, n, yaw = 0, color = cobalt) {
    local(x, 0, z, yaw, () => {
      shade(0, 0, n * 0.88, 1.62)
      const span = n * 0.675
      box(0, 0.33, -0.04, span, 0.09, 0.11, dark, metal)
      for (const s of [-1, 1]) {
        const a = s * (span * 0.5 - 0.32)
        pipe(a, 0.06, -0.29, a, 0.34, -0.04, 0.052, steel)
        pipe(a, 0.06, 0.27, a, 0.34, -0.04, 0.052, steel)
        box(a, 0.039, 0, 0.128, 0.066, 0.67, steel, metal)
      }
      for (let i = 0; i < n; i++) {
        const a = 0.675 * (i - (n - 1) / 2)
        pad(a, 0.429, 0, 0.625, 0.099, 0.53, color)
        pad(a, 0.726, -0.3, 0.625, 0.59, 0.097, color, diffuse, rot(-0.19))
        pad(a, 0.726, -0.34, 0.637, 0.6, 0.054, silver, metal, rot(-0.19))
        if (i === 0) pipe(a - 0.333, 0.47, -0.22, a - 0.333, 0.658, -0.125, 0.031, steel)
        pipe(a + 0.333, 0.405, -0.1, a + 0.333, 0.651, -0.12, 0.031, steel)
        pad(a + 0.333, 0.66, 0.021, 0.069, 0.051, 0.363, silver, metal)
        if (i === 0) pad(a - 0.333, 0.66, 0.021, 0.069, 0.051, 0.363, silver, metal)
      }
    })
  }
  const luggagePalette = [0x317cbf, 0x324255, 0xe29047, 0x418f8d, 0xd2644d, 0x70869e, 0x785986]
  function bag(x, y, z, c = pick(luggagePalette), open = true, size = 1) {
    local(
      x,
      y,
      z,
      0,
      () => {
        if (y < 0.1) shade(0, 0, 0.85, 0.59)
        pad(0, 0.364, 0, 0.426, 0.58, 0.276, c)
        box(0, 0.363, -0.037, 0.434, 0.562, 0.017, dark)
        for (let k = -2; k < 3; k++) pad(k * 0.064, 0.36, 0.139, 0.018, 0.375, 0.01, c)
        for (const s of [-1, 1]) {
          for (const b of [-1, 1]) ball(s * 0.152, 0.05, b * 0.087, 0.085, 0.107, 0.074, dark)
          if (open) cyl(0.075 * s, 0.86, -0.045, 0.01, 0.43, silver, metal)
        }
        pad(0, open ? 1.078 : 0.673, -0.045, 0.19, 0.039, 0.046, dark)
        if (!open) box(0.123, 0.54, 0.141, 0.109, 0.172, 0.012, white, diffuse, rot(0, 0, 0.11))
      },
      size,
    )
  }
  function carts(x, z, yaw, n = 3) {
    local(x, 0, z, yaw, () => {
      shade(0, -0.16, 1.23, 1.93)
      for (let i = 0; i < n; i++) {
        const zz = -i * 0.37
        box(0, 0.23, zz, 0.665, 0.06, 0.89, silver, metal)
        for (const s of [-1, 1]) {
          pipe(0.31 * s, 0.19, zz - 0.32, 0.31 * s, 1.09, zz - 0.46, 0.024, steel)
          pipe(0.31 * s, 0.85, zz - 0.43, 0.31 * s, 0.85, zz - 0.05, 0.014, steel)
          for (const f of [-1, 1])
            shape(
              circle,
              0.26 * s,
              0.106,
              zz + f * 0.29,
              0.218,
              0.077,
              0.218,
              dark,
              diffuse,
              rot(0, 0, Math.PI / 2),
            )
        }
        box(0, 0.7, zz - 0.25, 0.62, 0.028, 0.437, steel, metal)
        for (const k of [-1, 0, 1]) box(0, 0.728 + k * 0.058, zz - 0.035, 0.622, 0.02, 0.02, steel, metal)
        pipe(-0.37, 1.08, zz - 0.46, 0.37, 1.08, zz - 0.46, 0.037, navy)
        pad(0, 0.91, zz - 0.46, 0.49, 0.204, 0.04, cobalt)
      }
    })
  }
  const movingJobs = []
  function animated(draw, step) {
    const items = [],
      prev = anim
    anim = items
    draw()
    anim = prev
    const transform = new M(),
      tmp = new M()
    movingJobs.push((t) => {
      transform.identity()
      step(t, transform)
      for (const { batch, i, m } of items) batch.mesh.setMatrixAt(i, tmp.multiplyMatrices(transform, m))
    })
  }
  const clothes = [0x2e5f98, 0x203752, 0x8e8583, 0xc48a4f, 0x487b82, 0xa65451, 0xe3e7e6, 0x315980, 0x9daabe]
  function traveler(x, z, yaw, seated = false, suitcase = false, scale = 1, walk = null, staff = false) {
    const skin = pick([0xc78c64, 0xeac19f, 0x9b6245, 0xd6a887, 0xf1c49d])
    const fabric = pick(clothes)
    const shirt = staff ? navy : fabric,
      pants = pick([0x253348, 0x536f8f, 0x434950, 0x283543, 0x726c5d])
    const hair = pick([0x2f2d2a, 0x573e31, 0x2b2523, 0x2a2931, 0x70523e])
    const hip = seated ? 0.525 : 0.856
    function part(draw, axisY = 0, phase = 0) {
      if (!walk) {
        local(x, 0, z, yaw, draw, scale)
        return
      }
      const swing = new M()
      animated(draw, (t, m) => {
        const k = (t * walk.pace + walk.start) % 1,
          distance = walk.length * k,
          angle = t * 6.14
        const rise = phase === 0 ? 0 : Math.abs(Math.cos(angle)) * 0.021
        const s = Math.min(1, k * 20, (1 - k) * 20) * scale
        m.makeTranslation(x + distance * Math.sin(yaw), rise, z + distance * Math.cos(yaw))
          .multiply(swing.makeRotationY(yaw))
          .scale(new V(s, s, s))
        if (phase !== 0) {
          m.multiply(swing.makeTranslation(0, axisY, 0))
          m.multiply(swing.makeRotationX(phase * Math.sin(angle)))
          m.multiply(swing.makeTranslation(0, -axisY, 0))
        }
      })
    }
    part(() => {
      shade(0, 0.044, 0.84, seated ? 1.27 : 0.69)
      pad(0, hip + 0.05, 0, 0.339, 0.164, 0.219, pants)
      pad(0, hip + 0.268, 0, 0.365, 0.472, 0.233, shirt)
      ball(0, hip + 0.468, 0, 0.409, 0.154, 0.23, shirt)
      cyl(0, hip + 0.568, 0, 0.068, 0.154, skin)
      ball(0, hip + 0.704, 0.023, 0.226, 0.294, 0.235, skin)
      ball(0, hip + 0.767, -0.006, 0.245, 0.207, 0.255, hair)
      ball(0, hip + 0.7, -0.066, 0.222, 0.192, 0.139, hair)
      for (const s of [-1, 1]) {
        box(s * 0.041, hip + 0.704, 0.132, 0.015, 0.019, 0.009, 0x423638)
        box(s * 0.041, hip + 0.727, 0.132, 0.029, 0.006, 0.009, hair)
        box(s * 0.109, hip + 0.695, 0.016, 0.019, 0.056, 0.036, skin)
      }
      box(0, hip + 0.643, 0.129, 0.034, 0.006, 0.008, 0x974f4d)
      if (staff) {
        box(0, hip + 0.414, 0.119, 0.055, 0.163, 0.014, white)
        box(0, hip + 0.423, 0.129, 0.027, 0.148, 0.011, accent)
        box(0.108, hip + 0.414, 0.119, 0.075, 0.039, 0.015, gold)
      }
      if (random() < 0.36) ball(0, hip + 0.632, -0.137, 0.124, 0.218, 0.137, hair)
      if (!seated && random() < 0.52 && !staff) {
        pad(0, hip + 0.285, -0.165, 0.325, 0.413, 0.152, dark)
        pad(0, hip + 0.237, -0.247, 0.274, 0.172, 0.067, steel)
        for (const s of [-1, 1])
          pipe(s * 0.144, hip + 0.522, -0.04, s * 0.144, hip + 0.46, 0.122, 0.023, dark)
      }
      if (suitcase) bag(0.351, 0, -0.074, undefined, true, 0.91)
    })
    for (const s of [-1, 1]) {
      part(
        () => {
          const knee = seated ? 0.359 : 0.036,
            ankle = seated ? 0.36 : 0.04
          pipe(s * 0.088, hip, 0, s * 0.094, seated ? 0.515 : 0.452, knee, 0.077, pants, diffuse)
          pipe(s * 0.094, seated ? 0.52 : 0.5, knee, s * 0.1, 0.096, ankle, 0.062, pants, diffuse)
          pad(s * 0.1, 0.064, ankle + 0.048, 0.133, 0.124, 0.244, dark)
          pad(s * 0.1, 0.022, ankle + 0.048, 0.133, 0.028, 0.247, 0xcad5d8)
        },
        hip,
        0.335 * s,
      )
      part(
        () => {
          const elbow = seated ? 0.122 : 0
          const hand = suitcase && s === 1 ? 0.348 : 0.228
          const reach = seated ? 0.326 : suitcase && s === 1 ? -0.074 : 0.053
          const h = seated ? 0.66 : suitcase && s === 1 ? 1.005 : 0.83
          pipe(s * 0.16, hip + 0.46, 0, s * 0.222, hip + 0.205, elbow, 0.063, shirt, diffuse)
          pipe(s * 0.222, hip + 0.215, elbow, s * hand, h, reach, 0.048, shirt, diffuse)
          ball(s * hand, h, reach, 0.088, 0.128, 0.1, skin)
        },
        hip + 0.44,
        suitcase && s === 1 ? 0 : -0.24 * s,
      )
    }
  }
  function postRow(x1, z1, x2, z2, n, strap = cobalt) {
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n,
        z = z1 + ((z2 - z1) * i) / n
      cyl(x, 0.034, z, 0.167, 0.068, dark, metal)
      cyl(x, 0.495, z, 0.031, 0.913, silver, metal)
      cyl(x, 0.933, z, 0.059, 0.135, navy)
      shade(x, z, 0.77, 0.62)
      if (i === 0) continue
      const dx = (x2 - x1) / n,
        dz = (z2 - z1) / n
      box(
        x - dx / 2,
        0.917,
        z - dz / 2,
        Math.hypot(dx, dz),
        0.084,
        0.02,
        strap,
        diffuse,
        rot(0, -Math.atan2(dz, dx)),
      )
    }
  }

  function doorway(x, z, exiting = false) {
    const opening = 2.17
    for (const s of [-1, 1]) {
      const xx = x + s * 2.44
      box(xx, 1.57, z, 2.7, 3.14, 0.08, 0xffffff, glass, null, false)
      box(xx, 1.06, z, 2.72, 0.15, 0.096, 0x99c6d7)
      box(xx, 1.26, z, 2.72, 0.037, 0.096, 0xb1d8e7)
      box(xx, 2.84, z, 2.72, 0.11, 0.096, cobalt)
      for (const d of [opening / 2, 2.42, 3.84]) box(x + s * d, 1.56, z, 0.082, 3.12, 0.128, steel, metal)
      box(x + s * 3.91, 1.6, z, 0.23, 3.2, 0.46, silver, metal)
      shade(xx, z, 4, 0.93)
      box(xx, 0.12, z, 2.8, 0.23, 0.12, steel, metal)
    }
    box(x, 3.16, z, 8.14, 0.34, 0.61, white)
    box(x, 3.005, z, 8, 0.07, 0.633, dark)
    box(x, 0.012, z + 0.29, 7.83, 0.02, 1.92, 0x697c8a)
    for (let i = 0; i < 15; i++) box(x, 0.026, z - 0.57 + i * 0.118, 7.73, 0.008, 0.027, 0x87969d)
    for (const s of [-1, 1]) {
      cyl(x + s * 2.46, 3.61, z, 0.031, 1, steel, metal)
      const bx = x + s * 3.26
      cyl(bx, 0.444, z + 1.2, 0.095, 0.888, steel, metal)
      cyl(bx, 0.839, z + 1.2, 0.099, 0.113, gold)
    }
    if (exiting)
      sign(x, 3.78, z + 0.18, 5.98, 'Ground transport', '교통편', 'ขนส่งสาธารณะ', 'bus', 0.99, true)
    else sign(x, 3.78, z + 0.18, 5.98, 'Departures', '출발', 'ผู้โดยสารขาออก', 'plane', 0.99, true)
  }
  const display = basic({
    map: texture(1280, 800, (ctx, w, h) => {
      ctx.fillStyle = '#0c213b'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#1758a6'
      ctx.fillRect(0, 0, w, 116)
      ctx.fillStyle = '#fff'
      ctx.font = 'bold 58px Arial'
      ctx.fillText(arrival ? 'Arrivals' : 'Departures', 33, 77)
      ctx.font = 'bold 31px Arial'
      ctx.fillStyle = '#cfebff'
      ctx.fillText('PRACTICE BOARD', w - 318, 71)
      ctx.fillStyle = '#fbc751'
      ctx.font = 'bold 28px Arial'
      ctx.fillText('TIME', 35, 166)
      ctx.fillText('FLIGHT', 240, 166)
      ctx.fillText(arrival ? 'FROM' : 'TO', 520, 166)
      ctx.fillText(arrival ? 'BELT' : 'CHECK-IN', 885, 166)
      ctx.fillText('STATUS', 1080, 166)
      const dest = [
        'SINGAPORE',
        'HONG KONG',
        'TAIPEI',
        'TOKYO',
        'SYDNEY',
        'HANOI',
        'PARIS',
        'MANILA',
        'OSAKA',
        'BEIJING',
        'DELHI',
      ]
      const rows = [
        '11:30',
        '11:35',
        '11:50',
        '12:00',
        '12:15',
        '12:20',
        '12:30',
        '12:35',
        '12:40',
        '12:55',
        '13:10',
      ]
      if (!arrival) {
        dest[0] = bkk ? 'INCHEON' : 'BANGKOK'
        for (let k = 0; k < rows.length; k++) {
          const m = (bkk ? 1200 : 1140) + [0, 5, 15, 22, 30, 35, 48, 52, 59, 65, 74][k]
          rows[k] = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0')
        }
      }
      ctx.font = 'bold 30px monospace'
      for (let j = 0; j < 11; j++) {
        const y = 190 + 54 * j
        ctx.fillStyle = j % 2 ? '#102c4c' : '#1c3b5d'
        ctx.fillRect(22, y, 1236, 51)
        ctx.fillStyle = '#edf7ff'
        ctx.fillText(rows[j], 36, y + 37)
        ctx.fillStyle = '#65c3f0'
        ctx.fillText('DEMO ' + (j + (!arrival && bkk ? 2 : 1)), 240, y + 37)
        ctx.fillStyle = '#ffffff'
        ctx.fillText(dest[j], 520, y + 37)
        ctx.fillStyle = [2, 5, 6].includes(j) ? '#ffce56' : '#71e9d4'
        ctx.fillText(
          [2, 5, 6].includes(j)
            ? '—'
            : arrival
              ? String(j + 1)
              : String.fromCharCode(65 + j + (bkk ? 1 : 0)),
          925,
          y + 37,
        )
        ctx.fillText([2, 5, 6].includes(j) ? 'WAIT' : arrival ? 'LANDED' : 'ON TIME', 1080, y + 37)
      }
    }),
  })
  function fids(x, z, small = false) {
    const w = small ? 2.05 : 4.65,
      h = w * 0.625,
      y = small ? 1.95 : 2.17
    shade(x, z, w * 1.48, 2.37)
    for (const d of [-0.39, 0.39]) {
      box(x + d * w, 0.45, z, 0.14, 0.9, 0.21, steel, metal)
      box(x + d * w, 0.043, z, 0.31, 0.086, 0.9, dark)
    }
    pad(x, y, z, w + 0.13, h + 0.145, 0.218, navy)
    face(x, y, z + 0.111, w, h, display)
    box(x, y - 0.5 * h - 0.126, z, w + 0.235, 0.128, 0.39, steel, metal)
  }
  function kiosk(x, z, yaw = 0) {
    local(x, 0, z, yaw, () => {
      shade(0, 0, 1.42, 1.14)
      pad(0, 0.09, 0, 0.706, 0.17, 0.598, steel, metal)
      pad(0, 0.76, -0.045, 0.548, 1.42, 0.411, white)
      box(0, 0.474, 0.166, 0.454, 0.542, 0.014, cobalt)
      pad(0, 0.998, 0.142, 0.683, 0.197, 0.515, white)
      box(0, 0.987, 0.398, 0.282, 0.052, 0.012, dark)
      pad(0, 1.35, 0.102, 0.626, 0.507, 0.155, navy, diffuse, rot(-0.286))
      box(0, 1.362, 0.188, 0.55, 0.426, 0.014, 0x3f91c6, diffuse, rot(-0.286))
      for (let j = 0; j < 3; j++)
        box(
          0,
          1.289 + j * 0.072,
          0.218 - j * 0.021,
          0.418 - j * 0.028,
          0.031,
          0.015,
          white,
          diffuse,
          rot(-0.286),
        )
      pad(0.146, 1.102, 0.293, 0.197, 0.035, 0.17, dark)
    })
  }
  function desk(x, z, agent = true, screen = true) {
    shade(x, z, 2.03, 1.79)
    pad(x, 0.5, z, 0.997, 0.945, 0.822, white)
    box(x, 0.118, z, 1, 0.166, 0.836, dark)
    box(x, 0.51, z + 0.413, 0.914, 0.55, 0.018, cobalt)
    box(x, 0.78, z + 0.427, 0.921, 0.045, 0.034, accent)
    pad(x, 1.012, z, 1.104, 0.107, 0.974, 0xb4c2cd, metal)
    box(x - 0.175, 1.176, z - 0.109, 0.071, 0.258, 0.087, steel)
    pad(x - 0.175, 1.336, z - 0.09, 0.502, 0.304, 0.059, dark)
    if (screen) pad(x + 0.282, 1.164, z + 0.204, 0.27, 0.167, 0.068, navy, diffuse, rot(-0.18))
    if (agent) traveler(x + 0.062, z - 0.835, 0.066, false, false, 1.032, null, true)
  }
  function counters(x, z) {
    const label = basic({
      map: texture(512, 215, (ctx, w, h) => {
        ctx.fillStyle = bkk ? '#0f6b80' : '#114fab'
        ctx.fillRect(0, 0, w, h)
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 65px Arial'
        ctx.fillText('Economy', 24, 117)
        ctx.fillStyle = '#7fe7ff'
        ctx.fillRect(25, 150, w - 54, 8)
      }),
    })
    box(x, 2.932, z - 0.414, 8.66, 0.253, 1.49, white)
    box(x, 2.913, z + 0.335, 8.64, 0.098, 0.02, cobalt)
    for (let i = 0; i < 4; i++) {
      const xx = x + 2.11 * (i - 1.5)
      desk(xx - 0.468, z, i !== 1)
      const a = xx + 0.516
      shade(a, z, 1.41, 3.74)
      box(a, 0.167, z - 0.444, 0.885, 0.334, 1.986, steel, metal)
      box(a, 0.318, z - 0.441, 0.718, 0.086, 1.986, dark)
      for (const s of [-1, 1]) box(a + s * 0.41, 0.362, z - 0.459, 0.071, 0.185, 2.022, silver, metal)
      for (let k = 0; k < 14; k++) box(a, 0.374, z + 0.41 - k * 0.134, 0.72, 0.031, 0.05, 0x495869)
      if (i === 2 || i === 0) bag(a, 0.377, z + 0.011, i === 0 ? 0xdc7238 : 0x3e6b82, false)
      box(xx, 1.416, z - 0.99, 0.108, 2.837, 0.143, steel, metal)
      box(xx, 2.705, z - 0.233, 0.115, 0.388, 0.075, steel, metal)
      pad(xx, 2.412, z - 0.137, 1.45, 0.665, 0.124, navy)
      face(xx, 2.417, z - 0.071, 1.338, 0.559, label)
    }
    sign(x, 3.574, z - 0.111, 5.57, 'Check-in', '체크인', 'เช็กอิน', 'bag', 0.988, true)
    for (const s of [-1, 1]) cyl(x + s * 2.428, 3.155, z - 0.197, 0.041, 0.389, steel)
    for (const dx of [-4.02, -1.984, 0.196, 2.223, 4.141]) postRow(x + dx, z + 1.095, x + dx, 0.19, 2)
    traveler(x - 3.55, z + 1.257, Math.PI, false, true)
    traveler(x - 2.798, z + 2.04, Math.PI + 0.14, false, false, 0.877)
    traveler(x + 0.185 + 1.063, z + 1.707, Math.PI - 0.22, false, true)
    traveler(x + 2.697, z + 1.601, Math.PI + 0.067, false, true)
  }
  function portal(x, title, ko, th, pic) {
    const z = -4.444
    // This threshold marks a change in passenger processing stage only.
    shade(x, z, 9.27, 3.218)
    box(x, 3.153, z, 7.87, 0.346, 1.742, white)
    box(x, 3.043, z + 0.878, 7.805, 0.148, 0.025, accent)
    for (const s of [-1, 1]) {
      box(x + s * 3.62, 1.523, z, 0.584, 3.044, 1.69, silver, metal)
      box(x + s * 3.62, 1.487, z + 0.859, 0.41, 2.856, 0.06, steel)
      for (let j = 0; j < 4; j++) box(x + s * 3.62, 0.445 + j * 0.688, z + 0.893, 0.388, 0.022, 0.01, dark)
      box(x + s * 2.704, 1.478, z, 1.294, 2.956, 0.081, 0xffffff, glass, null, false)
      cyl(x + s * 2.016, 1.535, z, 0.044, 3.07, steel, metal)
      cyl(x + s * 2.421, 3.367, z + 0.425, 0.043, 0.615, steel, metal)
    }
    sign(x, 3.834, z + 0.429, 6.393, title, ko, th, pic, 1.058, true)
    for (const dx of [-2.03, 0, 2.03]) postRow(x + dx, z + 0.633, x + dx, 0.06, 2)
    traveler(x + 0.72, z + 1.347, Math.PI - 0.18, false, false, 0.96)
    traveler(x + 0.992, z + 2.366, Math.PI, false, true)
    traveler(x - 1.031, z + 2.492, Math.PI + 0.121, false, false, 1.066)
    planter(x + 3.54, z + 1.6, 0.412, 0.792)
  }
  function gate(x, arriving) {
    const z = -5.912
    box(x, 1.841, z, 4.9, 3.682, 1.1, silver, metal)
    box(x, 1.603, z + 0.562, 4.159, 3.206, 0.072, navy)
    box(x, 1.55, z + 0.607, 3.886, 3.1, 0.053, 0x49728c)
    for (const s of [-1, 0, 1]) box(x + s * 1.923, 1.561, z + 0.65, 0.067, 3.11, 0.041, silver, metal)
    for (const y of [0.5, 1.36, 2.58]) box(x, y, z + 0.688, 3.863, 0.077, 0.044, silver, metal)
    sign(
      x,
      3.753,
      z + 0.699,
      5.588,
      arriving ? 'Arrivals' : 'Boarding',
      arriving ? '도착' : '탑승구',
      arriving ? 'ผู้โดยสารขาเข้า' : 'ประตูขึ้นเครื่อง',
      'plane',
      1.053,
      true,
    )
    if (!arriving) {
      desk(x - 1.896, -2.721)
      postRow(x - 0.93, -2.995, x - 0.93, 0.102, 2)
      postRow(x + 1, -2.995, x + 1, 0.102, 2)
      traveler(x + 0.09, -1.48, Math.PI, false, true)
      seatRow(x + 2.829, -2.303, 4, -Math.PI / 2)
      traveler(x + 2.793, -2.653, -Math.PI / 2, true)
    } else {
      carts(x - 3.24, -2.714, 0.233)
      traveler(x - 1.094, -2.111, 0.169, false, true, 1.018)
      traveler(x + 0.48, -3.919, 0.222, false, false, 0.964)
      traveler(x + 1.204, -3.352, 0.061, false, true, 0.938)
      planter(x + 3.282, -3.74, 0.637, 1.49)
    }
  }

  function baggage(x, z) {
    const len = 4.6,
      r = 1.18,
      total = 2 * len + tau * r
    const along = (s) => {
      s = ((s % total) + total) % total
      if (s < len) return [x - len * 0.5 + s, z + r, 0]
      s -= len
      if (s < Math.PI * r) return [x + len * 0.5 + Math.sin(s / r) * r, z + Math.cos(s / r) * r, s / r]
      s -= Math.PI * r
      if (s < len) return [x + len * 0.5 - s, z - r, Math.PI]
      s = (s - len) / r
      return [x - len * 0.5 - Math.sin(s) * r, z - Math.cos(s) * r, Math.PI + s]
    }
    shade(x, z, 10.292, 5.64)
    box(x, 0.334, z, len, 0.66, 3.35, silver, metal)
    box(x, 0.805, z, len, 0.351, 1.388, steel, metal)
    for (const s of [-1, 1]) {
      box(x, 0.085, z + s * 1.683, len, 0.147, 0.032, dark)
      box(x, 0.579, z + s * 1.683, len, 0.041, 0.028, steel, metal)
      for (let j = -2; j < 3; j++)
        box(x + j * 0.917, 0.358, z + s * 1.681, 0.013, 0.419, 0.023, steel, metal)
    }
    for (const s of [-1, 1]) {
      cyl(x + s * len * 0.5, 0.334, z, 1.676, 0.66, silver, metal)
      cyl(x + s * len * 0.5, 0.085, z, 1.685, 0.147, dark)
      cyl(x + s * len * 0.5, 0.579, z, 1.684, 0.041, steel, metal)
      cyl(x + s * len * 0.5, 0.805, z, 0.694, 0.351, steel, metal)
    }
    for (let j = 0; j < 112; j++) {
      const [xx, zz, a] = along((j * total) / 112)
      box(xx, 0.692, zz, 0.198, 0.058, 0.912, j % 2 ? 0x445464 : 0x354451, diffuse, rot(0, a))
    }
    for (let j = 0; j < 8; j++) {
      const size = 0.85 + random() * 0.22
      animated(
        () => {
          shade(0, 0, 0.844, 1.11, 0.731)
          const prior = parent
          parent = new M()
            .makeTranslation(0, 0.725 + 0.14 * size, 0.36 * size)
            .multiply(new M().makeRotationX(-Math.PI / 2))
          bag(0, 0, 0, undefined, false, size)
          parent = prior
        },
        (t, m) => {
          const [xx, zz, a] = along((j * total) / 8 + t * 0.433)
          m.makeRotationY(a + Math.sin(2 * j) * 0.69).setPosition(xx, 0, zz)
        },
      )
    }
    sign(x, 3.189, z, 5.927, 'Baggage claim', '수하물 찾는 곳', 'รับกระเป๋า', 'bag')
    traveler(x - 2.559, z + 2.316, Math.PI + 0.344, false, true)
    traveler(x + 1.779, z + 2.198, Math.PI - 0.187)
    traveler(x - 4.18, z + 0.54, 1.166, false, false, 1.065)
  }
  if (arrival) {
    gate(-26, true)
    sign(-16, 3.361, -3.914, 6.337, 'Passport control', '입국 심사', 'ตรวจคนเข้าเมือง', 'passport')
    postRow(-18.144, -5.726, -18.144, -0.35, 3)
    postRow(-13.856, -5.726, -13.856, -0.35, 3)
    carts(-19.958, -1.58, 0.27)
    traveler(-17.119, -2.54, Math.PI - 0.341, false, true)
    planter(-12.111, -3.487, 0.482, 1.511)
    portal(-5, 'Immigration', '입국 심사', 'ตรวจคนเข้าเมือง', 'passport')
    baggage(6, -3.039)
    portal(16, 'Customs', '세관', 'ศุลกากร', 'bag')
    doorway(26, -4.37, true)
    carts(29.893, -0.84, 0.383, 4)
    traveler(26.76, -2.074, Math.PI + 0.247, false, true)
    traveler(24.596, -2.853, Math.PI - 0.032)
    traveler(22.29, -2.459, -0.284, false, true)
  } else {
    doorway(-26, -4.398)
    carts(-30.365, -1.287, 0.319)
    traveler(-26.71, -2.112, 0.136, false, true)
    traveler(-25.549, -3.096, 0.281, false, false, 0.986)
    planter(-22.075, -1.363, 0.44, 1.469)
    fids(-16, -4.051)
    sign(-16, 4.284, -4.093, 5.882, 'Flight information', '운항 정보', 'ข้อมูลเที่ยวบิน', 'board', 1.012)
    traveler(-17.219, -1.834, Math.PI - 0.143, false, true)
    traveler(-15.278, -1.694, Math.PI + 0.117, false, false, 0.912)
    for (let i = 0; i < 3; i++) kiosk(-13.036, -3.216 + i * 1.364, -0.423)
    planter(-19.862, -3.116, 0.478, 1.109)
    counters(-5, -3.851)
    portal(6, 'Security', '보안 검색', 'จุดตรวจค้น', 'shield')
    portal(16, 'Immigration', '출국 심사', 'ตรวจคนเข้าเมือง', 'passport')
    gate(26, false)
  }

  // Secondary furniture follows the window bays. A low row in the foreground
  // frames the clear central promenade without obscuring the desk entrances.
  for (const x of [-28, -21, -14, -7, 0, 7, 14, 21, 28]) {
    seatRow(x, -8.939, 6, 0, bkk ? 0x43908f : 0x4075a6)
    if (random() < 0.78) traveler(x + 0.33, -8.94, 0.033, true, false, 0.99)
    if (random() < 0.55) bag(x + 0.999, 0, -8.491, undefined, false, 0.816)
  }
  for (let x = -31.48; x < 32; x += 7) planter(x, -8.749, 0.465, x > -30 && x < 30 ? 1.355 : 0.88)
  for (const x of [-26.4, -18.6, -9.2, -1.96, 5.441, 12.742, 20.1, 27.63]) {
    const tone = bkk ? 0x33848f : 0x3264a4
    seatRow(x, 9.178, 6, 0, tone)
    seatRow(x, 8.366, 6, Math.PI, 0x62798e)
    if (random() < 0.72) traveler(x + 0.341, 8.36, Math.PI, true, false, 0.964)
    if (random() < 0.69) traveler(x - 1.025, 9.181, 0.038, true)
    if (random() < 0.5) traveler(x + 0.342, 9.174, -0.031, true, false, 0.915)
    bag(x - 1.528, 0, 9.783, undefined, false, 0.804)
    planter(x + 2.751, 8.854, 0.446, 0.796)
  }
  carts(-30.273, 9.135, Math.PI * 0.51)
  carts(-14.331, 9.376, -Math.PI * 0.5)
  carts(16.9, 9.82, Math.PI * 0.5)
  for (const x of [-29.38, -23.32, -15.33, -5.76, 1.198, 9.23, 23.516]) {
    traveler(x, 10.896, random() * 0.9 + 2.48, false, random() < 0.72, 0.964)
  }
  traveler(-29.55, 6.582, Math.PI * 0.5, false, true, 0.984, { pace: 1 / 64, start: 0.237, length: 59.1 })
  traveler(-29.55, 6.54, Math.PI * 0.5, false, false, 1.01, { pace: 1 / 64, start: 0.756, length: 59.1 })
  traveler(29.55, 11.34, -Math.PI * 0.5, false, true, 0.963, { pace: 1 / 68, start: 0.348, length: 59.1 })

  // Interior only. Match the rear wall heights exactly, then arch across the
  // promenade. The walk camera sees the ceiling and facing glass walls. The
  // overview remains a cutaway with the original unobstructed sight lines.
  walkOnly = true
  const luminous = basic({ color: 0xfff9e3 })
  const soffit = basic({
    side: T.DoubleSide,
    map: texture(384, 384, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      if (bkk) {
        g.addColorStop(0, '#c9c8bf')
        g.addColorStop(0.53, '#eee9db')
        g.addColorStop(1, '#c3c7c8')
      } else {
        g.addColorStop(0, '#b8c4ca')
        g.addColorStop(0.82, '#d6dde0')
        g.addColorStop(1, '#c4d2dc')
      }
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = bkk ? 'rgba(105,89,72,.26)' : '#8196a1'
      ctx.fillRect(0, 0, 2, h)
      ctx.fillRect(0, 0, w, 2)
      if (!bkk) {
        ctx.fillRect(w * 0.5, 0, 2, h)
        ctx.fillStyle = 'rgba(34,48,72,.27)'
        for (let i = 6; i < w; i += 8) for (let j = 6; j < h; j += 8) ctx.fillRect(i, j, 2.8, 2.8)
      }
    }),
  })
  const translucent = basic({ color: bkk ? 0xedfaff : 0xf6fbff, side: T.DoubleSide })
  const roofY = (x, z) => crown(x) + 0.25 + (bkk ? 3.63 : 1.79) * (1 - (z * z) / 144)
  function roof(sky) {
    const points = [],
      uv = [],
      idx = []
    for (let i = 0; i < 24; i++)
      for (let k = 0; k < 12; k++) {
        if (sky !== (bkk ? i % 3 === 1 : k === 2 || k === 7)) continue
        const x = -32 + i * (8 / 3),
          z = -12 + k * 2,
          n = points.length / 3
        for (const x1 of [x, x + 8 / 3]) for (const z1 of [z, z + 2]) points.push(x1, roofY(x1, z1), z1)
        uv.push(0, 0, 0, 1, 1, 0, 1, 1)
        idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
      }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geometry.setIndex(idx)
    interior.add(new T.Mesh(geometry, sky ? translucent : soffit))
  }
  roof(false)
  roof(true)
  for (let i = 0; i <= 24; i++) {
    const x = -32 + (i * 8) / 3,
      major = i % 3 === 0
    const frame = bkk ? 0x788792 : 0xe6edf0
    for (let k = 0; k < 12; k++) {
      const z = -12 + k * 2,
        h = roofY(x, z) - 0.134,
        H = roofY(x, z + 2) - 0.134
      pipe(x, h, z, x, H, z + 2, major ? 0.134 : 0.047, major ? frame : silver)
      if (major) {
        const dip = bkk ? 0.86 : 0.594
        pipe(x, h - dip, z, x, H - dip, z + 2, 0.09, frame)
        pipe(x, h, z, x, (h + H) / 2 - dip, z + 1, 0.044, frame)
        pipe(x, (h + H) / 2 - dip, z + 1, x, H, z + 2, 0.044, frame)
      }
      if (i < 24 && k % 3 === 1) {
        const end = x + 8 / 3,
          a = roofY(x, z) - 0.174,
          b = roofY(end, z) - 0.174
        pipe(x, a, z, end, b, z, 0.068, bkk ? 0x986535 : steel)
        pipe(x + 0.096, a - 0.103, z, end - 0.096, b - 0.103, z, 0.058, 0xffffff, luminous)
      }
    }
    const h = crown(x)
    box(x, h * 0.5, 11.941, major ? 0.217 : 0.084, h, 0.142, major ? white : steel, metal)
    if (major) {
      pipe(x, h * 0.42, 11.852, x, roofY(x, 10) - 0.832, 10, 0.095, silver)
      pipe(x, 0.19, 11.86, x, h, 11.86, 0.138, white)
      if (bkk) {
        pipe(x, 8.47, -6, x, roofY(x, -6) - 0.99, -6, 0.071, frame)
        pipe(x, 8.47, -6, x, roofY(x, -4) - 0.99, -4, 0.061, frame)
      }
    }
    if (i === 24) continue
    const X = x + 8 / 3,
      H = crown(X)
    shape(
      sheet,
      (x + X) / 2,
      (h + H) / 4,
      12.012,
      8 / 3,
      (h + H) / 2 + 0.648,
      1,
      0xffffff,
      glazing,
      null,
      false,
    )
    for (const y of [2.6, 4.8]) box((x + X) / 2, y, 11.922, 8 / 3, 0.076, 0.122, silver, metal)
    pipe(x, h, 11.962, X, H, 11.962, 0.145, white)
    box((x + X) / 2, 1.18, 11.946, 8 / 3, 0.139, 0.06, 0xa2bbca)
  }
  // The enclosure gives the eye a horizon through the curtain glazing even
  // when the rest of the app uses a transparent WebGL canvas.
  const horizon = basic({
    side: T.DoubleSide,
    map: texture(256, 384, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#76b4e0')
      g.addColorStop(0.581, '#e3f5ff')
      g.addColorStop(0.596, '#e9f3f6')
      g.addColorStop(0.604, '#adbdc6')
      g.addColorStop(1, '#b9c5cb')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 60; i++) {
        const height = 2 + random() * 8
        ctx.fillStyle = pick(['#b6c8d1', '#d9e5e9', '#c1d2da'])
        ctx.fillRect(random() * w, 0.604 * h - height, 2 + random() * 6, height)
      }
    }),
  })
  horizon.map.repeat.y = 5
  for (const s of [-1, 1]) {
    shape(sheet, 0, 78, s * 58, 156, 180, 1, 0xffffff, horizon, null, false)
    shape(sheet, s * 65, 78, 0, 126, 180, 1, 0xffffff, horizon, rot(0, Math.PI / 2), false)
  }
  box(0, -1.42, 0, 129, 0.055, 114, 0xc3cdd2)
  box(0, 0.24, 11.954, 64, 0.48, 0.244, silver, metal)
  for (let x = -29; x <= 30; x += 6) {
    box(x, 2.05, 17.8, 0.311, 4.1, 0.3, white)
    pipe(x, 2.4, 17.8, x + 2.5, 4.1, 17.8, 0.095, silver)
    pipe(x, 2.4, 17.8, x - 2.5, 4.1, 17.8, 0.095, silver)
  }
  box(0, 4.17, 17.8, 66, 0.174, 4.0, white)
  for (const s of [-1, 1])
    local(s * 32, 0, 0, (-s * Math.PI) / 2, () => {
      for (let i = -6; i <= 6; i++) {
        const x = i * 2,
          h = roofY(32, x)
        box(x, h / 2, 0, 0.113, h, 0.15, silver, metal)
        if (i === 6) continue
        shape(sheet, x + 1, h / 2, -0.13, 2, h + 0.655, 1, 0xffffff, glazing, null, false)
        pipe(x, h, 0, x + 2, roofY(32, x + 2), 0, 0.136, white)
      }
      for (const y of [1.046, 2.52, 4.843]) box(0, y, 0, 24, 0.09, 0.128, steel, metal)
      box(0, 0.167, 0, 24, 0.334, 0.256, silver, metal)
      local(s * 3.47, 0, 0, 0, () => {
        shade(0, 0.39, 5.226, 2.12)
        box(0, 2.147, 0.172, 4.573, 4.294, 0.488, bkk ? 0xab8a66 : 0x91a7b2, metal)
        for (const d of [-1, 1]) {
          pad(d * 0.938, 1.321, 0.45, 1.734, 2.642, 0.189, dark)
          for (const j of [-1, 1])
            box(d * 0.938 + j * 0.399, 1.274, 0.538, 0.771, 2.548, 0.049, silver, metal)
          for (const j of [-1, 1])
            box(d * 0.938 + j * 0.769, 1.274, 0.573, 0.015, 2.548, 0.021, steel, metal)
          box(d * 0.938, 0.04, 0.577, 1.564, 0.08, 0.064, steel, metal)
          box(d * 0.938, 2.516, 0.574, 1.562, 0.042, 0.036, 0xffffff, luminous)
          box(d * 0.938, 2.771, 0.447, 0.409, 0.179, 0.092, navy)
          box(d * 0.938, 2.771, 0.505, 0.145, 0.031, 0.015, 0x9addcb)
          pad(d * 1.976, 1.183, 0.464, 0.176, 0.412, 0.063, steel, metal)
          for (const j of [-1, 1]) ball(d * 1.976, 1.183 + j * 0.068, 0.501, 0.073, 0.073, 0.023, white)
        }
        sign(0, 3.416, 0.45, 3.667, 'Elevator', '엘리베이터', 'ลิฟต์', 'lift', 0.765, true)
      })
    })

  // Rehearsal lighting only. The horizon and distant lights are illustrative.
  // Keep the shared scene geometry and the same sign luminance in both modes.
  const nightLights = new T.Group()
  nightLights.visible = false
  group.add(nightLights)
  const nightSky = basic({
    side: T.DoubleSide,
    map: texture(1024, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#071025')
      g.addColorStop(0.49, '#132649')
      g.addColorStop(0.598, '#344870')
      g.addColorStop(0.604, '#192942')
      g.addColorStop(1, '#344657')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 124; i++) {
        const height = 3 + random() * 12,
          x = random() * w,
          width = 4 + random() * 12
        ctx.fillStyle = pick(['#111b2e', '#18233a', '#1d3151'])
        ctx.fillRect(x, 0.604 * h - height, width, height)
        for (let k = 2; k < width; k += 3)
          for (let j = 3; j < height; j += 3)
            if (random() < 0.28) {
              ctx.fillStyle = pick(['#d9f1ff', '#f3c88b', '#97adbf'])
              ctx.fillRect(x + k, 0.604 * h - j, 1.3, 1.6)
            }
      }
      for (let i = 0; i < 40; i++) {
        const x = (i * w) / 40,
          y = 0.607 * h + random() * 2
        ctx.fillStyle = i % 3 === 0 ? '#ffb969' : '#a0d0fc'
        ctx.fillRect(x, y, 2, 1.6)
      }
    }),
  })
  nightSky.map.repeat.y = 5
  const glow = basic({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    map: texture(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, 'rgba(250,248,215,.225)')
      g.addColorStop(0.54, 'rgba(247,234,208,.096)')
      g.addColorStop(1, 'rgba(234,232,209,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 128, 128)
    }),
  })
  for (let x = -30; x <= 30; x += 4) {
    for (const z of [-8, -1.8, 4, 9]) shape(sheet, x, 0.015, z, 4.21, 2.82, 1, 0xffffff, glow, flat, false)
    shape(sheet, x, 0.018, -9.623, 3.98, 0.312, 1, 0xffffff, glow, flat, false)
  }
  const nightGlass = basic({
    transparent: true,
    depthWrite: false,
    map: texture(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, 'rgba(27,50,78,.62)')
      g.addColorStop(0.75, 'rgba(41,72,103,.35)')
      g.addColorStop(1, 'rgba(25,54,80,.57)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(255,246,216,.29)'
      for (const y of [49, 85, 135]) ctx.fillRect(5, y, 246, 1.45)
      ctx.fillStyle = 'rgba(255,255,241,.13)'
      ctx.fillRect(5, 138, 246, 2.55)
    }),
    side: T.DoubleSide,
  })
  const windowObjects = [],
    skylineObjects = []
  for (const batch of batches.values()) {
    const { geometry, material, items, cast } = batch
    const mesh = new T.InstancedMesh(geometry, material, items.length)
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, new T.Color(c))
    })
    mesh.receiveShadow = !material.transparent
    mesh.castShadow = cast && !batch.walkOnly
    batch.mesh = mesh
    if (material === glow) nightLights.add(mesh)
    else if (batch.walkOnly) interior.add(mesh)
    else group.add(mesh)
    if (material === horizon) skylineObjects.push(mesh)
    if (material === glazing) windowObjects.push(mesh)
  }
  // Both alternate maps must remain reachable by the app's disposal traversal.
  const palettes = new T.Mesh(new T.BufferGeometry(), [horizon, nightSky, glazing, nightGlass])
  palettes.visible = false
  group.add(palettes)
  function setNight(active) {
    nightLights.visible = !!active
    for (const mesh of windowObjects) mesh.material = active ? nightGlass : glazing
    for (const mesh of skylineObjects) mesh.material = active ? nightSky : horizon
    light.color.setHex(active ? 0xdbe5ff : 0xf4faff)
    light.groundColor.setHex(active ? 0xd8ccbd : 0xe6e4e0)
    light.intensity = active ? 1.92 : 1.82
    sun.color.setHex(active ? 0xaccaff : 0xfff8e8)
    sun.intensity = active ? 0.61 : 2.03
    fill.color.setHex(active ? 0xffefc9 : 0xf1f8ff)
    fill.intensity = active ? 1.11 : 0.61
    soffit.color.setHex(active ? 0x7f8a97 : 0xffffff)
    translucent.color.setHex(active ? 0x203859 : bkk ? 0xedfaff : 0xf6fbff)
  }
  // Animated material batches roam outside their initial bounding spheres.
  // Assign dynamic usage only to these small buffers.
  for (const [key, batch] of batches)
    if (key.endsWith('-true')) {
      const mesh = batch.mesh
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.frustumCulled = false
      // The renderer bakes the static sun shadow only on scene load.
      mesh.castShadow = false
      moving.push(mesh)
    }
  function tick(t) {
    for (const apply of movingJobs) apply(t)
    for (const mesh of moving) mesh.instanceMatrix.needsUpdate = true
  }
  tick(0)
  return { group, tick, interior, setNight }
}
