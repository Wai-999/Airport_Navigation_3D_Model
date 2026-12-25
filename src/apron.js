import * as THREE from 'three'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const PI = Math.PI
const heading = 0.76
const apronY = -1.5
const mid = V(12, 1.46, -24)
const white = 0xf7fbff,
  gray = 0xb2c3d1,
  aluminum = 0x8298aa,
  dark = 0x294059
const glass = 0x324e6b,
  rubber = 0x1e2936,
  blue = 0x1551bf,
  aqua = 0x22c4cf
const caution = 0xffb424,
  orange = 0xfb5b22

function paint(width, height, render) {
  const canvas = document.createElement('canvas')
  const scale = globalThis.matchMedia?.('(pointer: coarse)').matches ? 0.5 : 1
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  render(ctx)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function polygon(ctx, fill, points) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

// The same swept feathers are painted on the fin and next to the cabin logotype.
function wingMark(ctx, main, accent) {
  polygon(ctx, main, [
    [0, 0],
    [1, -0.72],
    [0.48, 0],
  ])
  polygon(ctx, accent, [
    [0.17, 0.19],
    [0.75, -0.21],
    [0.45, 0.19],
  ])
}

function finPaint() {
  return paint(512, 512, (c) => {
    const g = c.createLinearGradient(120, 0, 380, 512)
    g.addColorStop(0, '#1363e2')
    g.addColorStop(1, '#052477')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    polygon(c, '#1bd2de', [
      [0, 368],
      [512, 530],
      [512, 620],
      [0, 435],
    ])
    polygon(c, '#0e4599', [
      [0, 427],
      [512, 600],
      [0, 600],
    ])
    c.translate(40, 297)
    c.scale(392, 254)
    wingMark(c, '#ffffff', '#7bf1f4')
  })
}

// Cylindrical UVs are unwrapped separately for the two sides to keep lettering legible.
function skinPaint() {
  return paint(2048, 1024, (c) => {
    for (const side of [1, -1]) {
      c.save()
      c.translate(1024, side === 1 ? 256 : 768)
      c.scale(2048 / 27, 512 / (PI * 1.5))
      c.fillStyle = '#f9fcff'
      c.fillRect(-14, -2.5, 28, 5)
      c.fillStyle = '#e1e9f1'
      c.fillRect(-14, 1.08, 28, 1.5)
      // A shallow curve climbs from the cargo hold to meet the vertical stabilizer.
      c.beginPath()
      c.moveTo(-13, 1.55)
      c.bezierCurveTo(4, 1.35, 7, 0.86, 10, -2.5)
      c.lineTo(14, -2.5)
      c.lineTo(14, 2.5)
      c.lineTo(-13, 2.5)
      c.fillStyle = '#0a3694'
      c.fill()
      c.beginPath()
      c.moveTo(-10, 1.21)
      c.bezierCurveTo(4, 1.21, 7, 0.47, 9.6, -2.45)
      c.bezierCurveTo(7.6, 0.75, 5.6, 1.32, -10, 1.25)
      c.fillStyle = '#18c5dc'
      c.fill()
      c.lineWidth = 0.012
      for (const x of [-12, -10.8, -7.2, -4.4, -1.05, 1, 4.7, 7.9, 10.4]) {
        c.fillStyle = 'rgba(52,75,103,.11)'
        c.fillRect(x, -2.4, 0.014, 4.8)
      }
      // Cockpit windshield and side lights. The longitudinal UVs pinch towards the nose.
      const windscreen = [
        [
          [-12.63, -2.4],
          [-12.18, -2.4],
          [-11.96, -1.18],
          [-12.57, -1.02],
        ],
        [
          [-12.54, -0.96],
          [-11.93, -1.13],
          [-11.66, -0.72],
          [-12.18, -0.44],
        ],
        [
          [-12.1, -0.41],
          [-11.61, -0.68],
          [-11.28, -0.64],
          [-11.36, -0.3],
          [-11.76, -0.29],
        ],
      ]
      for (const p of windscreen) {
        polygon(c, '#152d49', p)
        c.strokeStyle = '#a2b7c9'
        c.lineWidth = 0.028
        c.stroke()
      }
      // Framed cabin windows and two small over-wing exits.
      for (let i = 0; i < 40; i++) {
        const x = -9.35 + i * 0.455
        c.beginPath()
        c.ellipse(x, -0.208, 0.109, 0.153, 0, 0, 2 * PI)
        c.fillStyle = '#142e4c'
        c.fill()
        c.strokeStyle = '#abbcd1'
        c.lineWidth = 0.023
        c.stroke()
        c.fillStyle = i % 7 === 0 ? '#8eb0c5' : '#4c7f98'
        c.fillRect(x - 0.062, -0.314, 0.124, 0.045)
        if (i === 19 || i === 20) {
          c.strokeStyle = '#8295a8'
          c.lineWidth = 0.017
          c.strokeRect(x - 0.192, -0.48, 0.384, 0.89)
        }
      }
      for (const x of [-10.2, 9.12]) {
        c.fillStyle = x < 0 ? '#f5f9fa' : '#0e48a0'
        c.fillRect(x - 0.33, -0.83, 0.66, 1.47)
        c.strokeStyle = x < 0 ? '#8091a7' : '#d6ebff'
        c.lineWidth = 0.026
        c.strokeRect(x - 0.33, -0.83, 0.66, 1.47)
        c.fillStyle = '#142640'
        c.fillRect(x - 0.076, -0.347, 0.152, 0.16)
        c.fillStyle = '#e84432'
        c.fillRect(x - 0.1, -0.07, 0.2, 0.042)
      }
      c.save()
      c.translate(-6.51, -0.489)
      c.scale(side, 1)
      c.font = '900 92px Arial, sans-serif'
      c.fillStyle = '#0b3c95'
      c.scale(0.0125, 0.013)
      c.fillText('Airpath', -149, 0)
      c.restore()
      c.save()
      c.translate(-6.51, -0.749)
      c.scale(side, 1)
      c.translate(-3.04, 0)
      c.scale(1.04, 1.02)
      wingMark(c, '#155bd8', '#1dbbc6')
      c.restore()
      c.restore()
    }
  })
}

function apronPaint(airport) {
  return paint(2048, 1536, (c) => {
    const sx = 2048 / 35,
      sz = 1536 / 26
    c.scale(sx, sz)
    c.translate(6, 38)
    c.fillStyle = '#c2ccd6'
    c.fillRect(-6, -38, 35, 26)
    function line(points, color, size, dash = []) {
      c.beginPath()
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.setLineDash(dash)
      c.strokeStyle = color
      c.lineWidth = size
      c.stroke()
    }
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 8; j++) {
        const x = -6 + 3.5 * i,
          z = -38 + 3.5 * j
        const value = Math.sin(i * 12.8 + j * 7.21)
        c.fillStyle = value > 0 ? 'rgba(255,255,255,.081)' : 'rgba(29,60,95,.025)'
        c.fillRect(x, z, 3.5, 3.5)
        c.strokeStyle = '#99aab9'
        c.lineWidth = 0.017
        c.strokeRect(x, z, 3.5, 3.5)
      }
    // Apron road, white and red clearance stripes, stand lead-in paint.
    c.fillStyle = '#aab8c7'
    c.fillRect(-6, -38, 4.55, 26)
    for (const x of [-5.77, -1.75])
      line(
        [
          [x, -38],
          [x, -12],
        ],
        '#f6f9fb',
        0.085,
      )
    line(
      [
        [-3.78, -38],
        [-3.78, -12],
      ],
      '#f5f8fc',
      0.083,
      [0.86, 0.81],
    )
    const clearance = [
      [-1.1, -12],
      [-1.1, -35.5],
      [0.9, -37.5],
      [27.5, -37.5],
      [27.5, -13.18],
      [15, -13.18],
    ]
    line(clearance, '#f5f9fc', 0.23)
    line(clearance, '#c76550', 0.121)
    line(
      [
        [15, -13.6],
        [26.93, -13.6],
        [26.93, -17.64],
        [15, -17.64],
        [15, -13.6],
      ],
      '#f8fbff',
      0.092,
    )
    for (let i = 0; i < 9; i++)
      line(
        [
          [14.9 + i * 0.71, -17.69],
          [14.2 + i * 0.71, -18.39],
        ],
        '#fafafa',
        0.1,
      )
    c.fillStyle = '#f8fafd'
    for (let i = 0; i < 7; i++) c.fillRect(-5.46 + i * 0.54, -17.1, 0.25, 1.52)
    c.save()
    c.translate(mid.x, mid.z)
    c.rotate(-heading)
    line(
      [
        [-14.5, 0],
        [21, 0],
      ],
      '#485764',
      0.202,
    )
    line(
      [
        [-14.5, 0],
        [21, 0],
      ],
      '#ffca25',
      0.129,
    )
    for (const d of [-12.7, -11.7, -10.7, -9.7])
      line(
        [
          [d, -0.58],
          [d, 0.58],
        ],
        '#fffced',
        0.107,
      )
    for (const s of [-1, 1])
      line(
        [
          [-7, 5.9 * s],
          [-7, 1.95 * s],
          [4.9, 1.95 * s],
          [4.9, 6.8 * s],
        ],
        '#f6f9fc',
        0.087,
        [0.55, 0.27],
      )
    c.fillStyle = '#516170'
    c.fillRect(6.5, -1.7, 2.58, 1.24)
    c.fillStyle = '#ffcf32'
    c.font = 'bold 46px Arial'
    c.save()
    c.translate(6.92, -0.76)
    c.scale(0.019, 0.019)
    c.fillText(airport, 0, 0)
    c.restore()

    // Soft contact under the belly, wing roots and ground equipment.
    function shade(x, z, w, h, alpha) {
      c.save()
      c.translate(x, z)
      c.scale(w, h)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, 'rgba(23,44,66,' + alpha + ')')
      g.addColorStop(0.61, 'rgba(26,46,63,' + alpha * 0.63 + ')')
      g.addColorStop(1, 'rgba(45,63,80,0)')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    shade(0, 0, 14.7, 3.52, 0.34)
    for (const s of [-1, 1]) {
      for (let k = 1; k <= 9; k++) shade(0.56 * k - 0.84, k * s, 4.45 - k * 0.226, 2.31, 0.127)
      shade(-1.62, 4 * s, 2.42, 1.52, 0.41)
      shade(1.8, 1.8 * s, 1.14, 0.67, 0.68)
      shade(10.38, 2.08 * s, 2.7, 3.28, 0.17)
    }
    shade(-9.82, 0, 1.02, 0.48, 0.69)
    c.restore()
    shade(-2.85, -23, 1.45, 4.99, 0.42)
    shade(21.22, -15.87, 1.69, 1.01, 0.44)
    shade(8.6, -13.51, 3.69, 1.48, 0.46)
  })
}

// A single vertex-colored batch carries the static accessories. The only additional
// draw calls are the body, tail artwork and tarmac, which have their own textures.
class Batch {
  p = []
  n = []
  col = []
  ix = []
  cache = new Map()
  put(g, color, origin, spin, scale) {
    const base = this.p.length / 3,
      pt = V(0, 0, 0),
      norm = V(0, 0, 0)
    const { position, normal, color: colors } = g.attributes
    if (!this.cache.has(color)) this.cache.set(color, new THREE.Color(color))
    const rgb = colors ? new THREE.Color() : this.cache.get(color)
    for (let i = 0; i < position.count; i++) {
      pt.fromBufferAttribute(position, i)
      norm.fromBufferAttribute(normal, i)
      if (scale) {
        pt.multiply(scale)
        norm.divide(scale).normalize()
      }
      if (spin) {
        pt.applyQuaternion(spin)
        norm.applyQuaternion(spin)
      }
      if (origin) pt.add(origin)
      if (colors) rgb.fromBufferAttribute(colors, i)
      this.p.push(pt.x, pt.y, pt.z)
      this.n.push(norm.x, norm.y, norm.z)
      this.col.push(rgb.r, rgb.g, rgb.b)
    }
    const arr = g.index?.array
    for (let i = 0; i < (arr?.length || position.count); i++) this.ix.push(base + (arr ? arr[i] : i))
  }
  mesh() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3))
    g.setIndex(this.ix)
    return new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.6,
        metalness: 0.08,
        side: THREE.DoubleSide,
      }),
    )
  }
}

function grid(rows, cols, vertex, reverse = false) {
  const p = [],
    uv = [],
    idx = []
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const [x, y, z, u = 0, v = 0] = vertex(i, j)
      p.push(x, y, z)
      uv.push(u, v)
      if (i > 0 && j > 0) {
        const a = i * (cols + 1) + j,
          b = a - 1,
          d = a - (cols + 1),
          e = d - 1
        if (reverse) idx.push(e, a, b, e, d, a)
        else idx.push(e, b, a, e, a, d)
      }
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function textured(group, geometry, map, roughness, name) {
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ map, roughness, side: THREE.DoubleSide }),
  )
  mesh.name = name
  mesh.receiveShadow = true
  mesh.castShadow = true
  group.add(mesh)
  return mesh
}

function tools(batch) {
  const cube = new THREE.BoxGeometry(1, 1, 1),
    sphere = new THREE.SphereGeometry(1, 16, 10)
  const up = V(0, 1, 0)
  const box = (p, sz, col, angle = 0) =>
    batch.put(
      cube,
      col,
      V(...p),
      angle ? new THREE.Quaternion().setFromAxisAngle(up, angle) : null,
      V(...sz),
    )
  const ell = (p, sz, col) => batch.put(sphere, col, V(...p), null, V(...sz))
  function tube(a, b, r, col, r2 = r, N = 12) {
    const start = V(...a),
      end = V(...b),
      dir = end.clone().sub(start)
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize())
    batch.put(new THREE.CylinderGeometry(r2, r, dir.length(), N), col, start.lerp(end, 0.5), q)
  }
  function wheel(x, y, z, r, w) {
    tube([x, y, z - w / 2], [x, y, z + w / 2], r, rubber, r, 16)
    tube([x, y, z - w / 2 - 0.011], [x, y, z + w / 2 + 0.011], r * 0.62, gray)
    tube([x, y, z - w / 2 - 0.02], [x, y, z + w / 2 + 0.02], r * 0.32, aluminum)
  }
  return { box, ell, tube, wheel }
}

function airframe(plane) {
  const batch = new Batch()
  const { ell, box, tube, wheel } = tools(batch)
  const skin = skinPaint(),
    tail = finPaint()
  // x, vertical center and radius for each fuselage station.
  const stations = [
    [-13.5, -0.34, 0.011],
    [-13.48, -0.338, 0.14],
    [-13.38, -0.31, 0.33],
    [-13.16, -0.27, 0.55],
    [-12.81, -0.225, 0.75],
    [-12.48, -0.18, 0.89],
    [-12.09, -0.078, 1.082],
    [-11.6, 0.017, 1.274],
    [-11.14, 0.032, 1.393],
    [-10.6, 0.028, 1.462],
    [-10, 0.01, 1.496],
    [-9.16, 0, 1.5],
    [-5, 0, 1.5],
    [0, 0, 1.5],
    [5.6, 0, 1.5],
    [7.15, 0.017, 1.48],
    [8.39, 0.078, 1.397],
    [9.2, 0.195, 1.25],
    [10.6, 0.43, 0.905],
    [11.89, 0.625, 0.564],
    [13, 0.716, 0.271],
    [13.5, 0.722, 0.108],
  ]
  for (const s of [1, -1]) {
    const body = grid(
      stations.length - 1,
      28,
      (i, j) => {
        const [x, y, r] = stations[i],
          theta = PI * (j / 28 - 0.5)
        return [
          x,
          y + r * Math.sin(theta),
          s * r * Math.cos(theta),
          0.5 + x / 27,
          (s === 1 ? 0.5 : 0) + j / 56,
        ]
      },
      s === -1,
    )
    textured(plane, body, skin, 0.32, 'Airpath · cabin')
    // Vertical fin and rudder. Slight taper with a rounded leading edge.
    const fin = grid(
      3,
      12,
      (i, j) => {
        const [y, lead, trail, thickness] = [
          [0.95, 6.92, 12.5, 0.19],
          [1.52, 8, 12.46, 0.18],
          [5.82, 11.12, 13.13, 0.082],
          [5.92, 11.21, 13.08, 0.066],
        ][i]
        const f = j / 12
        return [
          lead + (trail - lead) * f,
          y,
          s * thickness * Math.sin(PI * Math.sqrt(f)),
          f,
          (y - 0.95) / 4.97,
        ]
      },
      s === 1,
    )
    textured(plane, fin, tail, 0.42, 'Airpath · fin')
    tube([11.2, 5.92, 0], [13.07, 5.92, 0], 0.043, blue)
    tube([11.15, 5.84, s * 0.075], [8.03, 1.55, s * 0.11], 0.031, gray)
    tube([12.43, 5.78, s * 0.082], [11.47, 1.48, s * 0.15], 0.012, 0x18458d)
    // Swept wings with a profiled airfoil, thin trailing edges and upturned tip fences.
    function surface(sections, col) {
      const geom = grid(
        sections.length - 1,
        22,
        (i, j) => {
          const [z, x1, x2, y, t] = sections[i],
            a = (j * PI) / 11
          const f = (1 - Math.cos(a)) / 2
          return [x1 + f * (x2 - x1), y + t * Math.sin(a) * (1 - f * 0.84) + 0.132 * t * (1 - f), s * z]
        },
        s === -1,
      )
      batch.put(geom, col)
    }
    const wing = [
      [0.84, -2.78, 4.82, -0.69, 0.5],
      [2.35, -1.93, 4.49, -0.59, 0.38],
      [5.32, -0.24, 4.23, -0.405, 0.26],
      [8.88, 1.99, 5.06, -0.19, 0.155],
      [11.36, 3.6, 5.67, 0.08, 0.105],
      [11.72, 3.93, 5.81, 0.21, 0.075],
    ]
    surface(wing, 0xe5eef6)
    surface(
      [
        [11.72, 3.93, 5.81, 0.21, 0.085],
        [11.92, 4.31, 5.9, 0.44, 0.065],
        [12.21, 5.04, 6.13, 1.52, 0.064],
        [12.22, 5.32, 6.06, 1.76, 0.045],
      ],
      blue,
    )
    surface(
      [
        [12.22, 5.32, 6.06, 1.76, 0.048],
        [12.25, 5.46, 6.07, 1.92, 0.014],
      ],
      aqua,
    )
    surface(
      [
        [0.05, 8.34, 12.87, 0.79, 0.24],
        [2.17, 9.62, 12.62, 0.99, 0.139],
        [4.78, 11.47, 12.77, 1.28, 0.074],
        [4.91, 11.58, 12.69, 1.29, 0.019],
      ],
      0xe9f2f8,
    )
    for (let i = 1; i < wing.length; i++) {
      function point([z, lead, trail, y, t], f) {
        const a = Math.acos(1 - 2 * f)
        return [lead + (trail - lead) * f, y + t * Math.sin(a) * (1 - f * 0.84) + 0.132 * t * (1 - f), s * z]
      }
      for (const f of [0, 0.091, 0.769, 0.96])
        tube(
          point(wing[i - 1], f),
          point(wing[i], f),
          f === 0 ? 0.044 : 0.013,
          f === 0.769 ? 0x91a3b9 : gray,
          undefined,
          6,
        )
      if (i < wing.length - 1)
        tube(point(wing[i], 0.769), point(wing[i], 0.99), 0.013, aluminum, undefined, 6)
    }
    for (const [x, y, z] of [
      [4.11, -0.59, 3.1],
      [4.2, -0.45, 5.22],
      [4.7, -0.29, 7.6],
      [5.09, -0.12, 9.15],
    ]) {
      ell([x - 0.02, y - 0.028, z * s], [0.8, 0.123, 0.117], gray)
    }
    ell([4.1, 0.24, 11.69 * s], [0.104, 0.07, 0.06], s === 1 ? 0xd4352e : 0x0da565)
    // Turbofan nacelles. Tailpipe and fan are independent of the blue outer cowl.
    const z = 4.08 * s,
      cy = -1.57
    const axial = (x1, x2, r1, r2, color, n = 32) => tube([x1, cy, z], [x2, cy, z], r1, color, r2, n)
    box([-0.93, -0.85, z], [2.98, 0.93, 0.29], aluminum)
    ell([-1.37, -0.77, z], [1.76, 0.4, 0.234], white)
    axial(-3.49, -3.3, 0.871, 0.958, gray)
    axial(-3.3, -2.81, 0.958, 0.994, blue)
    axial(-2.81, -1.17, 0.994, 0.921, blue)
    axial(-1.17, -1.11, 0.929, 0.926, aqua)
    axial(-1.11, -0.78, 0.926, 0.835, blue)
    axial(-0.78, -0.26, 0.73, 0.601, aluminum)
    axial(-0.26, -0.18, 0.603, 0.568, rubber)
    axial(-0.18, 0.34, 0.399, 0.17, gray)
    axial(-3.497, -3.495, 0.788, 0.788, rubber)
    for (let i = 0; i < 21; i++) {
      const a = (i * PI * 2) / 21
      tube(
        [-3.518, cy + 0.19 * Math.sin(a), z + 0.19 * Math.cos(a)],
        [-3.518, cy + 0.755 * Math.sin(a + 0.33), z + 0.755 * Math.cos(a + 0.33)],
        0.036,
        0x51667e,
        0.048,
        4,
      )
    }
    axial(-3.74, -3.519, 0.074, 0.22, aluminum, 16)
    // Oleo legs with paired wheels, forks and braces.
    tube([0.83, -0.92, s * 1.26], [1.81, -2.63, s * 1.9], 0.085, gray)
    tube([1.81, -0.71, s * 1.9], [1.81, -2.63, s * 1.9], 0.109, aluminum)
    tube([1.81, -1.41, s * 1.9], [1.81, -2.33, s * 1.9], 0.116, gray)
    for (const d of [-1, 1]) wheel(1.81, -2.565, s * 1.91 + 0.168 * d, 0.395, 0.293)
    wheel(-9.82, -2.667, s * 0.126, 0.293, 0.196)
  }
  tube([-9.82, -1.21, 0], [-9.82, -2.68, 0], 0.083, aluminum)
  tube([-8.95, -1.3, 0], [-9.82, -2.28, 0], 0.055, gray)
  ell([0.12, -1.08, 0], [4.28, 0.65, 1.72], 0xd7e2ec)
  ell([13.48, 0.72, 0], [0.054, 0.103, 0.103], dark)
  ell([-0.21, 1.5, 0], [0.098, 0.067, 0.083], 0xf04c38)
  ell([4.38, 1.5, 0], [0.73, 0.18, 0.355], white)
  const exterior = batch.mesh()
  exterior.castShadow = exterior.receiveShadow = true
  exterior.name = 'Wings, powerplants and landing gear'
  plane.add(exterior)
}

function serviceEquipment(batch) {
  const { box, tube, wheel } = tools(batch)
  // The service road runs north/south. Group the tug and trailers before rotating.
  function train(withTrailers) {
    const vehicles = new Batch()
    const { box, tube, wheel } = tools(vehicles)
    box([0, 0.28, 0], [2.28, 0.26, 1.16], dark)
    box([-0.19, 0.54, 0], [1.96, 0.33, 1.12], white)
    box([-0.05, 0.98, 0], [1.11, 0.62, 1.05], glass)
    box([-0.05, 1.31, 0], [1.26, 0.098, 1.17], white)
    box([-0.7, 0.67, 0], [0.96, 0.16, 1.13], caution)
    box([0.76, 0.54, 0], [0.68, 0.31, 1.16], blue)
    tube([0.2, 1.371, 0], [0.2, 1.475, 0], 0.082, orange)
    for (const s of [-1, 1]) {
      for (const x of [-0.61, 0.21, 0.51]) box([x, 0.98, s * 0.526], [0.044, 0.61, 0.046], white)
      box([-1.21, 0.44, s * 0.377], [0.075, 0.123, 0.18], 0xfff1aa)
      for (const x of [-0.76, 0.74]) wheel(x, 0.218, s * 0.572, 0.218, 0.152)
    }
    if (withTrailers)
      for (let j = 0; j < 2; j++) {
        const x = 2.62 + j * 2.74
        tube([x - 1.57, 0.25, 0], [x - 0.85, 0.25, 0], 0.045, dark)
        box([x, 0.27, 0], [2.2, 0.13, 1.12], dark)
        box([x, 0.47, 0], [2.16, 0.26, 1.11], blue)
        for (const s of [-1, 1]) {
          for (const d of [-1, 1]) {
            wheel(x + d * 0.746, 0.164, s * 0.543, 0.164, 0.101)
            box([x + d * 1.038, 0.81, s * 0.515], [0.067, 0.86, 0.061], gray)
          }
          box([x, 0.658, s * 0.537], [2.09, 0.061, 0.054], gray)
          box([x, 0.462, s * 0.559], [1.98, 0.061, 0.018], caution)
        }
        for (let i = 0; i < 5; i++)
          box(
            [x - 0.796 + i * 0.399, 0.813, 0],
            [0.376, 0.59 + 0.105 * Math.sin(i + 2 * j), 0.974],
            [0x45637e, blue, 0xbf5e41, 0x465271, 0x4aa498][(i + j) % 5],
          )
        box([x, 1.266, 0], [2.26, 0.096, 1.18], white)
      }
    return vehicles.mesh().geometry
  }
  function placeTrain(load, x, z, a) {
    const g = train(load)
    batch.put(g, gray, V(x, apronY, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a))
    g.dispose()
  }
  placeTrain(true, -2.95, -25.32, -PI / 2)
  placeTrain(false, 21.22, -15.84, 0.028)
  // A wheel chock and several high-visibility cones give scale to the aircraft.
  for (const [x, z] of [
    [1.1, -14.6],
    [3.2, -19.6],
    [10.6, -17.3],
    [23.64, -17.33],
    [18.04, -33.76],
    [26.1, -20.1],
    [7.62, -35.01],
  ]) {
    const y = apronY
    box([x, y + 0.032, z], [0.41, 0.064, 0.41], rubber)
    tube([x, y + 0.064, z], [x, y + 0.358, z], 0.158, orange, 0.088)
    tube([x, y + 0.358, z], [x, y + 0.449, z], 0.088, white, 0.067)
    tube([x, y + 0.449, z], [x, y + 0.583, z], 0.067, orange, 0.035)
  }
  for (const s of [-1, 1]) {
    const x = -9.82 + s * 0.34
    box(
      [mid.x + x * Math.cos(heading), apronY + 0.075, mid.z - x * Math.sin(heading)],
      [0.165, 0.148, 0.622],
      caution,
      heading,
    )
  }
}

// Telescoping passenger bridge with a slightly inclined floor and corner rotunda.
function bridge(batch) {
  const { box, tube, wheel } = tools(batch)
  const gate = V(11.82, 0.02, -11.89),
    link = V(11.82, 0.17, -13.1),
    bend = V(7.67, 0.52, -13.94)
  const door = V(-10.2, -0.6, 1.34)
    .applyAxisAngle(V(0, 1, 0), heading)
    .add(mid)
  const shoulder = door.clone().lerp(bend, 0.27)
  function segment(a, b, w, h, palette, bays) {
    const axis = b.clone().sub(a)
    const perp = V(-axis.z, 0, axis.x).normalize()
    const local = (t, y = 0, offset = 0) =>
      a
        .clone()
        .lerp(b, t)
        .addScaledVector(perp, offset)
        .add(V(0, y, 0))
        .toArray()
    const q = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(axis.clone().normalize(), perp.clone().cross(axis).normalize(), perp),
    )
    const unit = new THREE.BoxGeometry()
    function strip(t, y, z, l, dh, dw, col) {
      batch.put(unit, col, V(...local(t, y, z)), q, V(l * axis.length(), dh, dw))
    }
    strip(0.5, -0.052, 0, 1.014, 0.196, w + 0.14, aluminum)
    strip(0.5, h * 0.5, 0, 1.012, h, w, palette)
    strip(0.5, h, 0, 1.014, 0.162, w + 0.14, white)
    for (const s of [-1, 1]) {
      const z = s * (w / 2 + 0.023)
      for (let i = 0; i <= bays; i++) {
        strip(i / bays, h * 0.5, z, 0.061 / axis.length(), h, 0.074, palette === rubber ? dark : gray)
        if (i < bays && palette !== rubber)
          tube(
            local(i / bays, i % 2 === 0 ? 0.04 : h - 0.04, z),
            local((i + 1) / bays, i % 2 === 0 ? h - 0.04 : 0.04, z),
            0.032,
            gray,
            undefined,
            5,
          )
      }
      if (palette !== rubber) strip(0.5, 0.253, z, 1, 0.374, 0.06, blue)
    }
  }
  segment(gate, link, 1.74, 1.82, 0x608399, 2)
  segment(link, bend, 1.74, 1.82, 0x608399, 7)
  tube([link.x, link.y - 0.25, link.z], [link.x, link.y + 1.88, link.z], 1.03, 0x66859a, 1.03, 16)
  tube([link.x, link.y + 1.84, link.z], [link.x, link.y + 1.99, link.z], 1.05, white, 1.05, 16)
  tube([link.x, apronY, link.z], [link.x, link.y - 0.25, link.z], 0.47, aluminum)
  segment(bend, shoulder, 1.53, 1.74, 0x64839c, 4)
  segment(shoulder, door, 1.4, 1.66, rubber, 6)
  tube([bend.x, bend.y - 0.27, bend.z], [bend.x, bend.y + 1.829, bend.z], 1.06, 0xb8cbd9, 1.06, 20)
  tube([bend.x, bend.y + 1.81, bend.z], [bend.x, bend.y + 1.98, bend.z], 1.086, white, 1.086, 20)
  box([bend.x, bend.y + 2.109, bend.z], [0.88, 0.253, 0.653], gray)
  for (const x of [bend.x - 0.476, bend.x + 0.476]) {
    tube([x, apronY + 0.266, bend.z], [x, bend.y - 0.216, bend.z], 0.103, aluminum)
    tube([x, apronY + 0.241, bend.z], [x, apronY + 0.913, bend.z], 0.135, dark)
    wheel(x, apronY + 0.232, bend.z, 0.232, 0.39)
  }
  box([bend.x, apronY + 0.311, bend.z], [1.13, 0.192, 0.21], caution)
}

export function makeApron(airport) {
  const group = new THREE.Group()
  group.name = 'Airpath · illustrative aircraft stand'
  const batch = new Batch()
  const { box } = tools(batch)
  box([11.5, -1.831, -25], [35, 0.648, 26], 0x879eb1)
  box([11.5, -1.593, -25], [35.03, 0.176, 26.03], 0xbecdd9)
  const floor = textured(
    group,
    new THREE.PlaneGeometry(35, 26).rotateX(-PI / 2),
    apronPaint(airport),
    0.91,
    'Apron paving',
  )
  floor.position.set(11.5, apronY, -25)
  floor.castShadow = false
  serviceEquipment(batch)
  bridge(batch)
  const equipment = batch.mesh()
  equipment.name = 'Gate bridge and ground equipment'
  equipment.castShadow = equipment.receiveShadow = true
  group.add(equipment)
  const plane = new THREE.Group()
  plane.name = 'Airpath'
  plane.position.copy(mid)
  plane.rotation.y = heading
  airframe(plane)
  group.add(plane)
  return group
}
