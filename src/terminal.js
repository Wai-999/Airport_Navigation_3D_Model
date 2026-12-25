import * as T from 'three'

// Single bevel edge per side. Sharing vertices cuts the per-seat mesh to 24
// vertices and 44 triangles while retaining smooth edge highlights.
function beveledBox(radius) {
  const g = new T.BufferGeometry()
  const vertices = [], normals = [], indices = []
  for (let i=0;i<8;i++) {
    const dir = [1,2,4].map(bit=>i&bit ? 1 : -1)
    for(let axis=0;axis<3;axis++) {
      vertices.push(...dir.map((v,j)=>v*(j===axis?.5:.5-radius)))
      normals.push(...dir.map((v,j)=>j===axis ? v : 0))
    }
  }
  const p = n => new T.Vector3().fromArray(vertices,n*3)
  function tri(a,b,c) {
    const u = p(a)
    if(p(b).sub(u).cross(p(c).sub(u)).dot(u)>0) indices.push(a,b,c)
    else indices.push(a,c,b)
  }
  function quad(a,b,c,d) {tri(a,b,c);tri(c,d,a)}
  for(let i=0;i<8;i++) {
    tri(i*3,i*3+1,i*3+2)
    for(let a=0;a<3;a++) {
      const b=(a+1)%3,c=(a+2)%3
      if(!(i & (1<<a))) {
        const n=i|(1<<a)
        quad(i*3+b,n*3+b,n*3+c,i*3+c)
      }
      if(!(i&((1<<b)|(1<<c)))) {
        const u=i|(1<<b),v=i|(1<<c)
        quad(i*3+a,u*3+a,(u|v)*3+a,v*3+a)
      }
    }
  }
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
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
  const navy = 0x182f4b, steel = 0x8596a3, silver = 0xc6d2da, dark = 0x34475b
  const white = 0xf6f7f4, cobalt = bkk ? 0x1c808b : 0x235cba
  const accent = bkk ? 0xb88650 : 0x23a4b7, gold = 0xffc037
  let seed = 314159
  const random = () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296)
  const pick = list => list[Math.floor(random() * list.length)]
  const M = T.Matrix4, V = T.Vector3, Q = T.Quaternion, tau = Math.PI * 2
  const mat = opts => new T.MeshStandardMaterial({ roughness:.58, ...opts })
  const basic = opts => new T.MeshBasicMaterial(opts)
  const diffuse = mat({}), metal = mat({roughness:.32, metalness:.16})
  const glass = mat({ color:0x79b8d2, side:T.DoubleSide, opacity:.19, transparent:true, depthWrite:false, roughness:.18 })
  const light = new T.HemisphereLight(0xf4faff, 0xe6e4e0, 1.82)
  const sun = new T.DirectionalLight(0xfff8e8, 2.03)
  sun.position.set(-22,32,-19)
  sun.castShadow = true
  Object.assign(sun.shadow.camera,{left:-33,right:33,top:31,bottom:-31,near:1,far:93})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias = -.00018
  sun.shadow.normalBias = .023
  const fill = new T.DirectionalLight(0xf1f8ff,.61)
  fill.position.set(15,14,25)
  group.add(light,sun,fill)

  // Repeated geometry is batched by shape and finish. Moving people and bags
  // update only their own small instance buffers.
  const cube = new T.BoxGeometry()
  const soft = beveledBox(.075)
  const circle = new T.CylinderGeometry(.5,.5,1,10)
  const tube = new T.CylinderGeometry(.5,.5,1,7,1,true)
  const round = new T.SphereGeometry(.5,8,5)
  const leaf = new T.SphereGeometry(.5,4,3)
  const sheet = new T.PlaneGeometry(1,1)
  const batches = new Map(), moving = []
  let parent = new M(), anim = null, walkOnly = false
  function local(x,y,z,yaw,draw,size=1) {
    const saved = parent
    parent = saved.clone().multiply(new M().makeTranslation(x,y,z)).multiply(new M().makeRotationY(yaw)).scale(new V(size,size,size))
    draw()
    parent = saved
  }
  function shape(geometry,x,y,z,w,h,d,color,material=diffuse,q=null,cast=true) {
    const key = [walkOnly,geometry.id,material.id,cast,!!anim].join('-')
    if (!batches.has(key)) batches.set(key,{geometry,material,cast,walkOnly,items:[]})
    const batch = batches.get(key)
    const m = new M().compose(new V(x,y,z),q || new Q(),new V(w,h,d)).premultiply(parent)
    if (anim) anim.push({batch,i:batch.items.length,m})
    batch.items.push([m,color])
  }
  const rot = (x,y=0,z=0) => new Q().setFromEuler(new T.Euler(x,y,z))
  const box = (...args) => shape(cube,...args)
  const pad = (...args) => shape(soft,...args)
  const ball = (...args) => shape(round,...args)
  const cyl = (x,y,z,radius,height,c,m=diffuse) => shape(circle,x,y,z,2*radius,height,2*radius,c,m)
  function pipe(x,y,z,X,Y,Z,r,c=silver,m=metal) {
    const v = new V(X-x,Y-y,Z-z)
    const len = v.length()
    if (len < .0001) return
    shape(tube,(x+X)/2,(y+Y)/2,(z+Z)/2,2*r,len,2*r,c,m,new Q().setFromUnitVectors(new V(0,1,0),v.normalize()))
  }
  function texture(w,h,draw) {
    const cv = document.createElement('canvas')
    cv.width=w; cv.height=h
    draw(cv.getContext('2d'),w,h)
    const tex = new T.CanvasTexture(cv)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=4
    return tex
  }
  const ao = basic({transparent:true,depthWrite:false,map:texture(128,128,ctx=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(18,39,61,.42)')
    g.addColorStop(.46,'rgba(29,53,76,.20)')
    g.addColorStop(1,'rgba(29,53,76,0)')
    ctx.fillStyle=g; ctx.fillRect(0,0,128,128)
  })})
  const flat = rot(-Math.PI/2)
  function shade(x,z,w,d,y=.024) { shape(sheet,x,y,z,w,d,1,0xffffff,ao,flat,false) }

  // Speckled stone and joint grid, with a continuous course through the route.
  const stone=texture(1024,1024,ctx=>{
    ctx.fillStyle='#a8b5c0'; ctx.fillRect(0,0,1024,1024)
    for(let i=0;i<8;i++) for(let j=0;j<8;j++) {
      const f=225+Math.floor(random()*11)
      ctx.fillStyle=bkk ? 'rgb('+(f+4)+','+(f+1)+','+(f-4)+')' : 'rgb('+(f-3)+','+(f+1)+','+(f+3)+')'
      ctx.fillRect(i*128+1,j*128+1,127,127)
      ctx.fillStyle='rgba(255,255,255,.78)'
      ctx.fillRect(i*128+1,j*128+1,127,1)
    }
    for(let i=0;i<42000;i++){
      ctx.fillStyle=i%2 ? 'rgba(40,55,61,.056)' : 'rgba(255,255,255,.4)'
      ctx.fillRect(random()*1024,random()*1024,random()*2.7,random()*2)
    }
  })
  stone.wrapS=stone.wrapT=T.RepeatWrapping; stone.repeat.set(8,3)
  box(0,-.53,0,63.6,.66,23.65,0x879eb1,metal,null,false)
  box(0,-.23,0,64,.445,24,0xd0dce4,metal,null,false)
  box(0,-.34,12.002,63.9,.065,.022,0x74899a,metal,null,false)
  for(let x=-31;x<32;x+=2) box(x,-.153,12.002,.016,.25,.02,0x96a7b6)
  shape(sheet,0,0,0,64,24,1,0xffffff,mat({map:stone,roughness:.33}),flat,false)
  for(const z of [-9.5,.72,6.55,11.78]) {
    box(0,.004,z,63.95,.007,.15,0x8598a4,metal,null,false)
    box(0,.004,z-.14,63.95,.009,.025,0x506778,metal,null,false)
  }
  for(const x of [-31.75,-21,-10.5,.5,11,21,31.75]) {
    box(x,.006,-4.3,.055,.006,9.95,0x9baeb8,metal,null,false)
  }
  // Curtain wall with transoms, seals, tension rods and a cut-away roof segment.
  const glazing = basic({map:texture(32,256,ctx=>{
    const g=ctx.createLinearGradient(0,0,0,256)
    g.addColorStop(0,'rgba(81,156,202,.36)')
    g.addColorStop(.52,'rgba(167,218,240,.11)')
    g.addColorStop(.54,'rgba(255,255,255,.20)')
    g.addColorStop(1,'rgba(70,156,192,.31)')
    ctx.fillStyle=g; ctx.fillRect(0,0,32,256)
  }), transparent:true,depthWrite:false,side:T.DoubleSide})
  const crown = x => bkk ? 7.8 : 7.4 + 1.27*Math.cos(x*.129)
  for(let i=0;i<=24;i++) {
    const x=(i-12)*8/3, h=crown(x)
    box(x,h*.5,-11.76,.095,h,.15,silver,metal)
    box(x,h*.5,-11.65,.044,h,.04,steel,metal)
    if(i===24) break
    const X=x+8/3,H=crown(X)
    shape(sheet,(x+X)/2,(h+H)/4,-11.81,8/3,(h+H)/2,1,0xffffff,glazing,null,false)
    for(const k of [.34,.68,.975]) pipe(x,h*k,-11.75,X,H*k,-11.75,.046,silver)
    if(i%3===0 || i%3===2) {
      pipe(x,i%3===0?.13:h,-11.54,X,i%3===0?H:.13,-11.54,.029,steel)
    }
    const angle=Math.atan2(H-h,X-x)
    for(const [z,d] of [[-11.68,1.28],[-10.18,.42]]) {
      box((x+X)/2,(h+H)/2+.12,z,Math.hypot(X-x,H-h)+.022,.19,d,white,metal,rot(0,0,angle))
    }
    pipe(x,h-.49,-10.4,X,H-.49,-10.4,.089,white)
    pipe(x,h,-10.4,(x+X)/2,(h+H)/2-.49,-10.4,.042,silver)
    pipe((x+X)/2,(h+H)/2-.49,-10.4,X,H,-10.4,.042,silver)
    box(x,h,-10.87,.11,.23,2.18,silver,metal)
  }
  box(0,.32,-11.68,64,.64,.31,0xafbfcd,metal)
  box(0,.68,-11.68,64,.065,.43,white,metal)
  for(let x=-32;x<=32;x+=8) {
    const h=crown(x)
    cyl(x,.28,-10.68,.34,.56,steel,metal)
    cyl(x,h*.5,-10.68,.185,h,white,metal)
    shade(x,-10.68,2,2)
    if (bkk) {
      for(let j=0;j<8;j++) {
        const arc = a=>[x,1.8+6.7*Math.sin(a),-11+5.5*(1-Math.cos(a))]
        const a=arc(j*Math.PI/17), b=arc((j+1)*Math.PI/17)
        const inside = t => [t[0],t[1]-.46,t[2]+.44]
        pipe(...a,...b,.122,0xb8c6cf)
        pipe(...inside(a),...inside(b),.07,white)
        pipe(...a,...inside(b),.049,steel)
        pipe(...b,...inside(b),.04,silver)
      }
    } else {
      for(const dir of [-1,1]) if(Math.abs(x+dir*2.667)<32) {
        pipe(x,h*.51,-10.68,x+dir*2.667,crown(x+dir*2.667)-.43,-10.39,.086,white)
      }
      pipe(x,h*.57,-10.68,x,h,-8.82,.124,white)
      pipe(x,h,-11.7,x,h,-8.55,.095,white)
      pipe(x,h+1,-11.3,x,h,-8.55,.026,dark)
      pipe(x,h,-11.3,x,h+1.13,-11.3,.075,white)
    }
  }
  // Sign faces are rendered from text in the scene, separate from the screen UI.
  const icons = {
    lift:'M2 8h20v14H2z M4 10v10h16V10z M5 5l4-4 4 4-1 1-3-3-3 3z M13 3l3 3 3-3 1 1-4 4-4-4z M7 12h3v7H7z M14 12h3v7h-3z',
    entry:'M13 3h8v18h-8v-2h6V5h-6z M2 11h10L8 7l1.5-1.5L16 12l-6.5 6.5L8 17l4-4H2z',
    board:'M2 3h20v15H2z M10 18h4v2h5v2H5v-2h5z M5 6v2h3V6z M10 6v2h9V6z M5 10v2h3v-2z M10 10v2h9v-2z M5 14v1h3v-1z M10 14v1h9v-1z',
    bag:'M4 7h4V4c0-2 8-2 8 0v3h4v13H4z M10 5v2h4V5z M7 9v9h1V9z M16 9v9h1V9z M6 20h3v2H6z M15 20h3v2h-3z',
    shield:'M12 2L21 5V11Q20 18 12 22Q4 18 3 11V5Z M6 11l5 5 7-8-1.6-1.5-5.5 6L7.6 9z',
    passport:'M4 2h16v20H4z M8 17v2h8v-2z M8 10a4 4 0 1 1 8 0a4 4 0 1 1-8 0z M9.4 10a2.6 2.6 0 1 1 5.2 0a2.6 2.6 0 1 1-5.2 0z',
    plane:'M10.5 3Q12 -.5 13.5 3L14 9l8 5v2l-8-2-1 5 3 2v1l-4-.8-4 .8v-1l3-2-1-5-8 2v-2l8-5z',
    bus:'M4 4Q4 2 12 2Q20 2 20 4V20h-2v2h-3v-2H9v2H6v-2H4z M6 6v7h12V6z M7 15v2h3v-2z M14 15v2h3v-2z'
  }
  const signMap = new Map()
  function face(x,y,z,w,h,map) {
    shape(sheet,x,y,z,w,h,1,0xffffff,map,null,false)
  }
  function sign(x,y,z,w,label,ko,th,picture,h=.98,small=false) {
    const key=label+':'+w
    if(!signMap.has(key)) {
      const sw=Math.round(192*w/h)
      signMap.set(key,basic({map:texture(sw,192,(ctx,s)=>{
        ctx.fillStyle=bkk?'#142b36':'#102944';ctx.fillRect(0,0,s,192)
        ctx.fillStyle='#ffcb3c'
        ctx.fillRect(0,0,12,192)
        ctx.save();ctx.translate(28,30);ctx.scale(5.45,5.45)
        ctx.fill(new Path2D(icons[picture]),'evenodd');ctx.restore()
        ctx.fillStyle='#fff';ctx.font='bold 77px Arial, sans-serif'
        ctx.fillText(label,180,96,s-201)
        ctx.fillStyle='#ffdc73';ctx.font='bold 53px sans-serif'
        ctx.fillText(bkk?th:ko,182,160,s-201)
      })}))
    }
    box(x,y,z,w+.075,h+.07,.18,navy)
    face(x,y,z+.092,w,h,signMap.get(key))
    if(!small) for(const side of [-1,1]){
      const xx=x+side*(w*.5-.2)
      cyl(xx,y*.5,z-.15,.056,y,steel,metal)
      cyl(xx,.05,z-.15,.18,.095,dark,metal)
      shade(xx,z-.15,.85,.5)
    }
  }

  // Props retain a readable silhouette at overview distance. Handles, feet,
  // stitching, wheels and belt clips are rendered at passenger height.
  function planter(x,z,r=.51,tall=1) {
    local(x,0,z,random()*tau,()=>{
      shade(0,0,3.4*r,3.4*r)
      cyl(0,.10,0,r*.83,.2,dark)
      cyl(0,.39,0,r,.64,white)
      cyl(0,.66,0,r+.013,.045,steel,metal)
      cyl(0,.716,0,r*.95,.023,0x534d46)
      if(tall>1.25) {
        pipe(0,.71,0,.05,1.72,0,.061,0x795e49)
        for(let j=0;j<7;j++) {
          const a=tau*j/7
          const dx=Math.sin(a)*r*.9, dz=Math.cos(a)*r*.9
          pipe(0,1.07,0,dx,1.82+random()*.5,dz,.032,0x735641)
          shape(leaf,dx,1.91+random()*.41,dz,.76,.84,.77,pick([0x589445,0x44864e,0x569557,0x78a24b]),diffuse,rot(0,a))
        }
      }
      for(let i=0;i<(tall>1.25?16:32);i++){
        const a=i*2.399, curve=.3+random()*.83, length=(.49+random()*.51)*(tall>1.25?.44:tall)
        const rad=r*.51+Math.sin(curve)*length*.28
        shape(leaf,Math.sin(a)*rad,.72+length*Math.cos(curve)*.45,Math.cos(a)*rad,.18,length,.09,pick([0x2f7659,0x418542,0x70a83f,0x3f925b,0x7cac52]),diffuse,new Q().setFromEuler(new T.Euler(curve,a,0,'YXZ')))
      }
    })
  }
  function seatRow(x,z,n,yaw=0,color=cobalt) {
    local(x,0,z,yaw,()=>{
      shade(0,0,n*.88,1.62)
      const span=n*.675
      box(0,.33,-.04,span,.09,.11,dark,metal)
      for(const s of [-1,1]) {
        const a=s*(span*.5-.32)
        pipe(a,.06,-.29,a,.34,-.04,.052,steel)
        pipe(a,.06,.27,a,.34,-.04,.052,steel)
        box(a,.039,0,.128,.066,.67,steel,metal)
      }
      for(let i=0;i<n;i++) {
        const a=.675*(i-(n-1)/2)
        pad(a,.429,0,.625,.099,.53,color)
        pad(a,.726,-.30,.625,.59,.097,color,diffuse,rot(-.19))
        pad(a,.726,-.34,.637,.60,.054,silver,metal,rot(-.19))
        if(i===0) pipe(a-.333,.47,-.22,a-.333,.658,-.125,.031,steel)
        pipe(a+.333,.405,-.1,a+.333,.651,-.12,.031,steel)
        pad(a+.333,.66,.021,.069,.051,.363,silver,metal)
        if(i===0) pad(a-.333,.66,.021,.069,.051,.363,silver,metal)
      }
    })
  }
  const luggagePalette=[0x317cbf,0x324255,0xe29047,0x418f8d,0xd2644d,0x70869e,0x785986]
  function bag(x,y,z,c=pick(luggagePalette),open=true,size=1) {
    local(x,y,z,0,()=>{
      if (y<.1) shade(0,0,.85,.59)
      pad(0,.364,0,.426,.58,.276,c)
      box(0,.363,-.037,.434,.562,.017,dark)
      for(let k=-2;k<3;k++) pad(k*.064,.36,.139,.018,.375,.01,c)
      for(const s of [-1,1]) {
        for(const b of [-1,1]) ball(s*.152,.05,b*.087,.085,.107,.074,dark)
        if(open) cyl(.075*s,.86,-.045,.01,.43,silver,metal)
      }
      pad(0,open?1.078:.673,-.045,.19,.039,.046,dark)
      if(!open) box(.123,.54,.141,.109,.172,.012,white,diffuse,rot(0,0,.11))
    },size)
  }
  function carts(x,z,yaw,n=3) {
    local(x,0,z,yaw,()=>{
      shade(0,-.16,1.23,1.93)
      for(let i=0;i<n;i++) {
        const zz=-i*.37
        box(0,.23,zz,.665,.06,.89,silver,metal)
        for(const s of [-1,1]) {
          pipe(.31*s,.19,zz-.32,.31*s,1.09,zz-.46,.024,steel)
          pipe(.31*s,.85,zz-.43,.31*s,.85,zz-.05,.014,steel)
          for(const f of [-1,1]) shape(circle,.26*s,.106,zz+f*.29,.218,.077,.218,dark,diffuse,rot(0,0,Math.PI/2))
        }
        box(0,.7,zz-.25,.62,.028,.437,steel,metal)
        for(const k of [-1,0,1]) box(0,.728+k*.058,zz-.035,.622,.02,.02,steel,metal)
        pipe(-.37,1.08,zz-.46,.37,1.08,zz-.46,.037,navy)
        pad(0,.91,zz-.46,.49,.204,.04,cobalt)
      }
    })
  }
  const movingJobs = []
  function animated(draw,step) {
    const items=[], prev=anim
    anim=items;draw();anim=prev
    const transform=new M(), tmp=new M()
    movingJobs.push(t=>{
      transform.identity();step(t,transform)
      for(const {batch,i,m} of items) batch.mesh.setMatrixAt(i,tmp.multiplyMatrices(transform,m))
    })
  }
  const clothes=[0x2e5f98,0x203752,0x8e8583,0xc48a4f,0x487b82,0xa65451,0xe3e7e6,0x315980,0x9daabe]
  function traveler(x,z,yaw,seated=false,suitcase=false,scale=1,walk=null,staff=false) {
    const skin=pick([0xc78c64,0xeac19f,0x9b6245,0xd6a887,0xf1c49d])
    const fabric=pick(clothes)
    const shirt=staff?navy:fabric, pants=pick([0x253348,0x536f8f,0x434950,0x283543,0x726c5d])
    const hair=pick([0x2f2d2a,0x573e31,0x2b2523,0x2a2931,0x70523e])
    const hip=seated?.525:.856
    function part(draw,axisY=0,phase=0) {
      if(!walk) { local(x,0,z,yaw,draw,scale);return }
      const swing=new M()
      animated(draw,(t,m)=>{
        const k=(t*walk.pace+walk.start)%1, distance=walk.length*k, angle=t*6.14
        const rise=phase===0?0:Math.abs(Math.cos(angle))*.021
        const s=Math.min(1,k*20,(1-k)*20)*scale
        m.makeTranslation(x+distance*Math.sin(yaw),rise,z+distance*Math.cos(yaw))
          .multiply(swing.makeRotationY(yaw)).scale(new V(s,s,s))
        if(phase!==0) {
          m.multiply(swing.makeTranslation(0,axisY,0))
          m.multiply(swing.makeRotationX(phase*Math.sin(angle)))
          m.multiply(swing.makeTranslation(0,-axisY,0))
        }
      })
    }
    part(()=>{
      shade(0,.044,.84,seated?1.27:.69)
      pad(0,hip+.05,0,.339,.164,.219,pants)
      pad(0,hip+.268,0,.365,.472,.233,shirt)
      ball(0,hip+.468,0,.409,.154,.23,shirt)
      cyl(0,hip+.568,0,.068,.154,skin)
      ball(0,hip+.704,.023,.226,.294,.235,skin)
      ball(0,hip+.767,-.006,.245,.207,.255,hair)
      ball(0,hip+.7,-.066,.222,.192,.139,hair)
      for(const s of [-1,1]) {
        box(s*.041,hip+.704,.132,.015,.019,.009,0x423638)
        box(s*.041,hip+.727,.132,.029,.006,.009,hair)
        box(s*.109,hip+.695,.016,.019,.056,.036,skin)
      }
      box(0,hip+.643,.129,.034,.006,.008,0x974f4d)
      if(staff) {
        box(0,hip+.414,.119,.055,.163,.014,white)
        box(0,hip+.423,.129,.027,.148,.011,accent)
        box(.108,hip+.414,.119,.075,.039,.015,gold)
      }
      if(random()<.36) ball(0,hip+.632,-.137,.124,.218,.137,hair)
      if(!seated && random()<.52 && !staff) {
        pad(0,hip+.285,-.165,.325,.413,.152,dark)
        pad(0,hip+.237,-.247,.274,.172,.067,steel)
        for(const s of [-1,1]) pipe(s*.144,hip+.522,-.04,s*.144,hip+.46,.122,.023,dark)
      }
      if(suitcase) bag(.351,0,-.074,undefined,true,.91)
    })
    for(const s of [-1,1]) {
      part(()=>{
        const knee=seated?.359:.036, ankle=seated?.36:.04
        pipe(s*.088,hip,0,s*.094,seated?.515:.452,knee,.077,pants,diffuse)
        pipe(s*.094,seated?.52:.5,knee,s*.1,.096,ankle,.062,pants,diffuse)
        pad(s*.1,.064,ankle+.048,.133,.124,.244,dark)
        pad(s*.1,.022,ankle+.048,.133,.028,.247,0xcad5d8)
      },hip,.335*s)
      part(()=>{
        const elbow=seated?.122:0
        const hand=suitcase&&s===1?.348:.228
        const reach=seated?.326:suitcase&&s===1?-.074:.053
        const h=seated?.66:suitcase&&s===1?1.005:.83
        pipe(s*.16,hip+.46,0,s*.222,hip+.205,elbow,.063,shirt,diffuse)
        pipe(s*.222,hip+.215,elbow,s*hand,h,reach,.048,shirt,diffuse)
        ball(s*hand,h,reach,.088,.128,.1,skin)
      },hip+.44,suitcase&&s===1?0:-.24*s)
    }
  }
  function postRow(x1,z1,x2,z2,n,strap=cobalt) {
    for(let i=0;i<=n;i++) {
      const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n
      cyl(x,.034,z,.167,.068,dark,metal)
      cyl(x,.495,z,.031,.913,silver,metal)
      cyl(x,.933,z,.059,.135,navy)
      shade(x,z,.77,.62)
      if(i===0) continue
      const dx=(x2-x1)/n,dz=(z2-z1)/n
      box(x-dx/2,.917,z-dz/2,Math.hypot(dx,dz),.084,.02,strap,diffuse,rot(0,-Math.atan2(dz,dx)))
    }
  }

  function doorway(x,z,exiting=false) {
    const opening=2.17
    for(const s of [-1,1]) {
      const xx=x+s*2.44
      box(xx,1.57,z,2.7,3.14,.08,0xffffff,glass,null,false)
      box(xx,1.06,z,2.72,.15,.096,0x99c6d7)
      box(xx,1.26,z,2.72,.037,.096,0xb1d8e7)
      box(xx,2.84,z,2.72,.11,.096,cobalt)
      for(const d of [opening/2,2.42,3.84]) box(x+s*d,1.56,z,.082,3.12,.128,steel,metal)
      box(x+s*3.91,1.6,z,.23,3.2,.46,silver,metal)
      shade(xx,z,4,.93)
      box(xx,.12,z,2.8,.23,.12,steel,metal)
    }
    box(x,3.16,z,8.14,.34,.61,white)
    box(x,3.005,z,8,.07,.633,dark)
    box(x,.012,z+.29,7.83,.02,1.92,0x697c8a)
    for(let i=0;i<15;i++) box(x,.026,z-.57+i*.118,7.73,.008,.027,0x87969d)
    for(const s of [-1,1]) {
      cyl(x+s*2.46,3.61,z,.031,1,steel,metal)
      const bx=x+s*3.26
      cyl(bx,.444,z+1.2,.095,.888,steel,metal)
      cyl(bx,.839,z+1.2,.099,.113,gold)
    }
    if(exiting) sign(x,3.78,z+.18,5.98,'Ground transport','교통편','ขนส่งสาธารณะ','bus',.99,true)
    else sign(x,3.78,z+.18,5.98,'Departures','출발','ผู้โดยสารขาออก','plane',.99,true)
  }
  const display=basic({map:texture(1280,800,(ctx,w,h)=>{
    ctx.fillStyle='#0c213b';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#1758a6';ctx.fillRect(0,0,w,116)
    ctx.fillStyle='#fff';ctx.font='bold 58px Arial'
    ctx.fillText(arrival?'Arrivals':'Departures',33,77)
    ctx.font='bold 31px Arial';ctx.fillStyle='#cfebff'
    ctx.fillText('PRACTICE BOARD',w-318,71)
    ctx.fillStyle='#fbc751';ctx.font='bold 28px Arial'
    ctx.fillText('TIME',35,166);ctx.fillText('FLIGHT',240,166)
    ctx.fillText(arrival?'FROM':'TO',520,166);ctx.fillText(arrival?'BELT':'CHECK-IN',885,166);ctx.fillText('STATUS',1080,166)
    const dest=['SINGAPORE','HONG KONG','TAIPEI','TOKYO','SYDNEY','HANOI','PARIS','MANILA','OSAKA','BEIJING','DELHI']
    const rows=['11:30','11:35','11:50','12:00','12:15','12:20','12:30','12:35','12:40','12:55','13:10']
    if(!arrival){dest[0]=bkk?'INCHEON':'BANGKOK';rows[0]=bkk?'20:00':'19:00'}
    ctx.font='bold 30px monospace'
    for(let j=0;j<11;j++){
      const y=190+54*j
      ctx.fillStyle=j%2?'#102c4c':'#1c3b5d';ctx.fillRect(22,y,1236,51)
      ctx.fillStyle='#edf7ff';ctx.fillText(rows[j],36,y+37)
      ctx.fillStyle='#65c3f0';ctx.fillText('DEMO '+(j+(!arrival&&bkk?2:1)),240,y+37)
      ctx.fillStyle='#ffffff';ctx.fillText(dest[j],520,y+37)
      ctx.fillStyle=[2,5,6].includes(j)?'#ffce56':'#71e9d4'
      ctx.fillText([2,5,6].includes(j)?'—':(arrival?String(j+1):String.fromCharCode(65+j+(bkk?1:0))),925,y+37)
      ctx.fillText([2,5,6].includes(j)?'WAIT':(arrival?'LANDED':'ON TIME'),1080,y+37)
    }
  })})
  function fids(x,z,small=false) {
    const w=small?2.05:4.65,h=w*.625,y=small?1.95:2.17
    shade(x,z,w*1.48,2.37)
    for(const d of [-.39,.39]) {
      box(x+d*w,.45,z,.14,.9,.21,steel,metal)
      box(x+d*w,.043,z,.31,.086,.9,dark)
    }
    pad(x,y,z,w+.13,h+.145,.218,navy)
    face(x,y,z+.111,w,h,display)
    box(x,y-.5*h-.126,z,w+.235,.128,.39,steel,metal)
  }
  function kiosk(x,z,yaw=0) {
    local(x,0,z,yaw,()=>{
      shade(0,0,1.42,1.14)
      pad(0,.09,0,.706,.17,.598,steel,metal)
      pad(0,.76,-.045,.548,1.42,.411,white)
      box(0,.474,.166,.454,.542,.014,cobalt)
      pad(0,.998,.142,.683,.197,.515,white)
      box(0,.987,.398,.282,.052,.012,dark)
      pad(0,1.35,.102,.626,.507,.155,navy,diffuse,rot(-.286))
      box(0,1.362,.188,.55,.426,.014,0x3f91c6,diffuse,rot(-.286))
      for(let j=0;j<3;j++)box(0,1.289+j*.072,.218-j*.021,.418-j*.028,.031,.015,white,diffuse,rot(-.286))
      pad(.146,1.102,.293,.197,.035,.17,dark)
    })
  }
  function desk(x,z,agent=true,screen=true) {
    shade(x,z,2.03,1.79)
    pad(x,.50,z,.997,.945,.822,white)
    box(x,.118,z,1,.166,.836,dark)
    box(x,.51,z+.413,.914,.55,.018,cobalt)
    box(x,.78,z+.427,.921,.045,.034,accent)
    pad(x,1.012,z,1.104,.107,.974,0xb4c2cd,metal)
    box(x-.175,1.176,z-.109,.071,.258,.087,steel)
    pad(x-.175,1.336,z-.09,.502,.304,.059,dark)
    if(screen) pad(x+.282,1.164,z+.204,.27,.167,.068,navy,diffuse,rot(-.18))
    if(agent) traveler(x+.062,z-.835,.066,false,false,1.032,null,true)
  }
  function counters(x,z) {
    const label=basic({map:texture(512,215,(ctx,w,h)=>{
      ctx.fillStyle=bkk?'#0f6b80':'#114fab';ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#fff';ctx.font='bold 65px Arial';ctx.fillText('Economy',24,117)
      ctx.fillStyle='#7fe7ff';ctx.fillRect(25,150,w-54,8)
    })})
    box(x,2.932,z-.414,8.66,.253,1.49,white)
    box(x,2.913,z+.335,8.64,.098,.02,cobalt)
    for(let i=0;i<4;i++) {
      const xx=x+2.11*(i-1.5)
      desk(xx-.468,z,i!==1)
      const a=xx+.516
      shade(a,z,1.41,3.74)
      box(a,.167,z-.444,.885,.334,1.986,steel,metal)
      box(a,.318,z-.441,.718,.086,1.986,dark)
      for(const s of [-1,1]) box(a+s*.41,.362,z-.459,.071,.185,2.022,silver,metal)
      for(let k=0;k<14;k++)box(a,.374,z+.41-k*.134,.72,.031,.05,0x495869)
      if(i===2||i===0) bag(a,.377,z+.011,i===0?0xdc7238:0x3e6b82,false)
      box(xx,1.416,z-.99,.108,2.837,.143,steel,metal)
      box(xx,2.705,z-.233,.115,.388,.075,steel,metal)
      pad(xx,2.412,z-.137,1.45,.665,.124,navy)
      face(xx,2.417,z-.071,1.338,.559,label)
    }
    sign(x,3.574,z-.111,5.57,'Check-in','체크인','เช็กอิน','bag',.988,true)
    for(const s of [-1,1]) cyl(x+s*2.428,3.155,z-.197,.041,.389,steel)
    for(const dx of [-4.02,-1.984,.196,2.223,4.141]) postRow(x+dx,z+1.095,x+dx,.19,2)
    traveler(x-3.55,z+1.257,Math.PI,false,true)
    traveler(x-2.798,z+2.04,Math.PI+.14,false,false,.877)
    traveler(x+.185+1.063,z+1.707,Math.PI-.22,false,true)
    traveler(x+2.697,z+1.601,Math.PI+.067,false,true)
  }
  function portal(x,title,ko,th,pic) {
    const z=-4.444
    // This threshold marks a change in passenger processing stage only.
    shade(x,z,9.27,3.218)
    box(x,3.153,z,7.87,.346,1.742,white)
    box(x,3.043,z+.878,7.805,.148,.025,accent)
    for(const s of [-1,1]) {
      box(x+s*3.62,1.523,z,.584,3.044,1.69,silver,metal)
      box(x+s*3.62,1.487,z+.859,.41,2.856,.06,steel)
      for(let j=0;j<4;j++) box(x+s*3.62,.445+j*.688,z+.893,.388,.022,.01,dark)
      box(x+s*2.704,1.478,z,1.294,2.956,.081,0xffffff,glass,null,false)
      cyl(x+s*2.016,1.535,z,.044,3.07,steel,metal)
      cyl(x+s*2.421,3.367,z+.425,.043,.615,steel,metal)
    }
    sign(x,3.834,z+.429,6.393,title,ko,th,pic,1.058,true)
    for(const dx of [-2.03,0,2.03]) postRow(x+dx,z+.633,x+dx,.06,2)
    traveler(x+.72,z+1.347,Math.PI-.18,false,false,.96)
    traveler(x+.992,z+2.366,Math.PI,false,true)
    traveler(x-1.031,z+2.492,Math.PI+.121,false,false,1.066)
    planter(x+3.54,z+1.6,.412,.792)
  }
  function gate(x,arriving) {
    const z=-5.912
    box(x,1.841,z,4.9,3.682,1.1,silver,metal)
    box(x,1.603,z+.562,4.159,3.206,.072,navy)
    box(x,1.55,z+.607,3.886,3.1,.053,0x49728c)
    for(const s of [-1,0,1]) box(x+s*1.923,1.561,z+.65,.067,3.11,.041,silver,metal)
    for (const y of [.5,1.36,2.58]) box(x,y,z+.688,3.863,.077,.044,silver,metal)
    sign(x,3.753,z+.699,5.588,arriving?'Arrivals':'Boarding',arriving?'도착':'탑승구',arriving?'ผู้โดยสารขาเข้า':'ประตูขึ้นเครื่อง','plane',1.053,true)
    if(!arriving){
      desk(x-1.896,-2.721)
      postRow(x-.93,-2.995,x-.93,.102,2)
      postRow(x+1,-2.995,x+1,.102,2)
      traveler(x+.09,-1.48,Math.PI,false,true)
      seatRow(x+2.829,-2.303,4,-Math.PI/2)
      traveler(x+2.793,-2.653,-Math.PI/2,true)
    } else {
      carts(x-3.24,-2.714,.233)
      traveler(x-1.094,-2.111,.169,false,true,1.018)
      traveler(x+.48,-3.919,.222,false,false,.964)
      traveler(x+1.204,-3.352,.061,false,true,.938)
      planter(x+3.282,-3.74,.637,1.49)
    }
  }

  function baggage(x,z) {
    const len=4.6, r=1.18, total=2*len+tau*r
    const along = s=>{
      s=(s%total+total)%total
      if(s<len) return [x-len*.5+s,z+r,0]
      s-=len
      if(s<Math.PI*r) return [x+len*.5+Math.sin(s/r)*r,z+Math.cos(s/r)*r,s/r]
      s-=Math.PI*r
      if(s<len) return [x+len*.5-s,z-r,Math.PI]
      s=(s-len)/r
      return [x-len*.5-Math.sin(s)*r,z-Math.cos(s)*r,Math.PI+s]
    }
    shade(x,z,10.292,5.64)
    box(x,.334,z,len,.66,3.35,silver,metal)
    box(x,.805,z,len,.351,1.388,steel,metal)
    for(const s of [-1,1]) {
      box(x,.085,z+s*1.683,len,.147,.032,dark)
      box(x,.579,z+s*1.683,len,.041,.028,steel,metal)
      for(let j=-2;j<3;j++) box(x+j*.917,.358,z+s*1.681,.013,.419,.023,steel,metal)
    }
    for(const s of [-1,1]) {
      cyl(x+s*len*.5,.334,z,1.676,.66,silver,metal)
      cyl(x+s*len*.5,.085,z,1.685,.147,dark)
      cyl(x+s*len*.5,.579,z,1.684,.041,steel,metal)
      cyl(x+s*len*.5,.805,z,.694,.351,steel,metal)
    }
    for(let j=0;j<112;j++){
      const [xx,zz,a]=along(j*total/112)
      box(xx,.692,zz,.198,.058,.912,j%2?0x445464:0x354451,diffuse,rot(0,a))
    }
    for(let j=0;j<8;j++) {
      const size=.85+random()*.22
      animated(()=>{
        shade(0,0,.844,1.11,.731)
        const prior=parent
        parent=new M().makeTranslation(0,.725+.14*size,.36*size).multiply(new M().makeRotationX(-Math.PI/2))
        bag(0,0,0,undefined,false,size)
        parent=prior
      },(t,m)=>{
        const [xx,zz,a]=along(j*total/8+t*.433)
        m.makeRotationY(a+Math.sin(2*j)*.69).setPosition(xx,0,zz)
      })
    }
    sign(x,3.189,z,5.927,'Baggage claim','수하물 찾는 곳','รับกระเป๋า','bag')
    traveler(x-2.559,z+2.316,Math.PI+.344,false,true)
    traveler(x+1.779,z+2.198,Math.PI-.187)
    traveler(x-4.18,z+.54,1.166,false,false,1.065)
  }
  if(arrival) {
    gate(-26,true)
    sign(-16,3.361,-3.914,6.337,'Passport control','입국 심사','ตรวจคนเข้าเมือง','passport')
    postRow(-18.144,-5.726,-18.144,-.35,3)
    postRow(-13.856,-5.726,-13.856,-.35,3)
    carts(-19.958,-1.58,.27)
    traveler(-17.119,-2.54,Math.PI-.341,false,true)
    planter(-12.111,-3.487,.482,1.511)
    portal(-5,'Immigration','입국 심사','ตรวจคนเข้าเมือง','passport')
    baggage(6,-3.039)
    portal(16,'Customs','세관','ศุลกากร','bag')
    doorway(26,-4.37,true)
    carts(29.893,-.84,.383,4)
    traveler(26.76,-2.074,Math.PI+.247,false,true)
    traveler(24.596,-2.853,Math.PI-.032)
    traveler(22.29,-2.459,-.284,false,true)
  } else {
    doorway(-26,-4.398)
    carts(-30.365,-1.287,.319)
    traveler(-26.71,-2.112,.136,false,true)
    traveler(-25.549,-3.096,.281,false,false,.986)
    planter(-22.075,-1.363,.44,1.469)
    fids(-16,-4.051)
    sign(-16,4.284,-4.093,5.882,'Flight information','운항 정보','ข้อมูลเที่ยวบิน','board',1.012)
    traveler(-17.219,-1.834,Math.PI-.143,false,true)
    traveler(-15.278,-1.694,Math.PI+.117,false,false,.912)
    for(let i=0;i<3;i++) kiosk(-13.036,-3.216+i*1.364,-.423)
    planter(-19.862,-3.116,.478,1.109)
    counters(-5,-3.851)
    portal(6,'Security','보안 검색','จุดตรวจค้น','shield')
    portal(16,'Immigration','출국 심사','ตรวจคนเข้าเมือง','passport')
    gate(26,false)
  }

  // Secondary furniture follows the window bays. A low row in the foreground
  // frames the clear central promenade without obscuring the desk entrances.
  for(const x of [-28,-21,-14,-7,0,7,14,21,28]) {
    seatRow(x,-8.939,6,0,bkk?0x43908f:0x4075a6)
    if(random()<.78) traveler(x+.33,-8.94,.033,true,false,.99)
    if(random()<.55) bag(x+.999,0,-8.491,undefined,false,.816)
  }
  for(let x=-31.48;x<32;x+=7) planter(x,-8.749,.465,x>-30&&x<30?1.355:.88)
  for(const x of [-26.4,-18.6,-9.2,-1.96,5.441,12.742,20.1,27.63]) {
    const tone=bkk?0x33848f:0x3264a4
    seatRow(x,9.178,6,0,tone)
    seatRow(x,8.366,6,Math.PI,0x62798e)
    if(random()<.72) traveler(x+.341,8.36,Math.PI,true,false,.964)
    if(random()<.69) traveler(x-1.025,9.181,.038,true)
    if(random()<.5) traveler(x+.342,9.174,-.031,true,false,.915)
    bag(x-1.528,0,9.783,undefined,false,.804)
    planter(x+2.751,8.854,.446,.796)
  }
  carts(-30.273,9.135,Math.PI*.51)
  carts(-14.331,9.376,-Math.PI*.5)
  carts(16.90,9.82,Math.PI*.5)
  for(const x of [-29.38,-23.32,-15.33,-5.76,1.198,9.23,23.516]) {
    traveler(x,10.896,random()*.9+2.48,false,random()<.72,.964)
  }
  traveler(-29.55,6.582,Math.PI*.5,false,true,.984,{pace:1/64,start:.237,length:59.1})
  traveler(-29.55,6.54,Math.PI*.5,false,false,1.01,{pace:1/64,start:.756,length:59.1})
  traveler(29.55,11.34,-Math.PI*.5,false,true,.963,{pace:1/68,start:.348,length:59.1})

  // Interior only. Match the rear wall heights exactly, then arch across the
  // promenade. The walk camera sees the ceiling and facing glass walls. The
  // overview remains a cutaway with the original unobstructed sight lines.
  walkOnly = true
  const luminous = basic({color:0xfff9e3})
  const soffit = basic({
    side:T.DoubleSide,
    map:texture(384,384,(ctx,w,h)=>{
      const g=ctx.createLinearGradient(0,0,0,h)
      if(bkk) {
        g.addColorStop(0,'#c9c8bf');g.addColorStop(.53,'#eee9db');g.addColorStop(1,'#c3c7c8')
      } else {
        g.addColorStop(0,'#b8c4ca');g.addColorStop(.82,'#d6dde0');g.addColorStop(1,'#c4d2dc')
      }
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
      ctx.fillStyle=bkk?'rgba(105,89,72,.26)':'#8196a1'
      ctx.fillRect(0,0,2,h);ctx.fillRect(0,0,w,2)
      if(!bkk) {
        ctx.fillRect(w*.5,0,2,h)
        ctx.fillStyle='rgba(34,48,72,.27)'
        for(let i=6;i<w;i+=8)for(let j=6;j<h;j+=8)ctx.fillRect(i,j,2.8,2.8)
      }
    })
  })
  const translucent=basic({color:bkk?0xedfaff:0xf6fbff,side:T.DoubleSide})
  const roofY=(x,z)=>crown(x)+.25+(bkk?3.63:1.79)*(1-z*z/144)
  function roof(sky) {
    const points=[],uv=[],idx=[]
    for(let i=0;i<24;i++) for(let k=0;k<12;k++) {
      if(sky!==(bkk ? i%3===1 : (k===2||k===7))) continue
      const x=-32+i*(8/3), z=-12+k*2, n=points.length/3
      for(const x1 of [x,x+8/3])for(const z1 of [z,z+2])
        points.push(x1,roofY(x1,z1),z1)
      uv.push(0,0,0,1,1,0,1,1)
      idx.push(n,n+2,n+1,n+1,n+2,n+3)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setIndex(idx)
    interior.add(new T.Mesh(geometry,sky?translucent:soffit))
  }
  roof(false);roof(true)
  for(let i=0;i<=24;i++) {
    const x=-32+i*8/3, major=i%3===0
    const frame=bkk?0x788792:0xe6edf0
    for(let k=0;k<12;k++){
      const z=-12+k*2,h=roofY(x,z)-.134,H=roofY(x,z+2)-.134
      pipe(x,h,z,x,H,z+2,major?.134:.047,major?frame:silver)
      if(major) {
        const dip=bkk?.86:.594
        pipe(x,h-dip,z,x,H-dip,z+2,.09,frame)
        pipe(x,h,z,x,(h+H)/2-dip,z+1,.044,frame)
        pipe(x,(h+H)/2-dip,z+1,x,H,z+2,.044,frame)
      }
      if(i<24 && k%3===1) {
        const end=x+8/3,a=roofY(x,z)-.174,b=roofY(end,z)-.174
        pipe(x,a,z,end,b,z,.068,bkk?0x986535:steel)
        pipe(x+.096,a-.103,z,end-.096,b-.103,z,.058,0xffffff,luminous)
      }
    }
    const h=crown(x)
    box(x,h*.5,11.941,major?.217:.084,h,.142,major?white:steel,metal)
    if(major) {
      pipe(x,h*.42,11.852,x,roofY(x,10)-.832,10,.095,silver)
      pipe(x,.19,11.86,x,h,11.86,.138,white)
      if(bkk) {
        pipe(x,8.47,-6,x,roofY(x,-6)-.99,-6,.071,frame)
        pipe(x,8.47,-6,x,roofY(x,-4)-.99,-4,.061,frame)
      }
    }
    if(i===24) continue
    const X=x+8/3,H=crown(X)
    shape(sheet,(x+X)/2,(h+H)/4,12.012,8/3,(h+H)/2+.648,1,0xffffff,glazing,null,false)
    for(const y of [2.6,4.8]) box((x+X)/2,y,11.922,8/3,.076,.122,silver,metal)
    pipe(x,h,11.962,X,H,11.962,.145,white)
    box((x+X)/2,1.18,11.946,8/3,.139,.06,0xa2bbca)
  }
  // The enclosure gives the eye a horizon through the curtain glazing even
  // when the rest of the app uses a transparent WebGL canvas.
  const horizon=basic({side:T.DoubleSide,map:texture(256,384,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#76b4e0');g.addColorStop(.581,'#e3f5ff')
    g.addColorStop(.596,'#e9f3f6');g.addColorStop(.604,'#adbdc6');g.addColorStop(1,'#b9c5cb')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    for(let i=0;i<60;i++) {
      const height=2+random()*8
      ctx.fillStyle=pick(['#b6c8d1','#d9e5e9','#c1d2da'])
      ctx.fillRect(random()*w,.604*h-height,2+random()*6,height)
    }
  })})
  horizon.map.repeat.y=5
  for(const s of [-1,1]) {
    shape(sheet,0,78,s*58,156,180,1,0xffffff,horizon,null,false)
    shape(sheet,s*65,78,0,126,180,1,0xffffff,horizon,rot(0,Math.PI/2),false)
  }
  box(0,-1.42,0,129,.055,114,0xc3cdd2)
  box(0,.24,11.954,64,.48,.244,silver,metal)
  for(let x=-29;x<=30;x+=6) {
    box(x,2.05,17.8,.311,4.1,.3,white)
    pipe(x,2.4,17.8,x+2.5,4.1,17.8,.095,silver)
    pipe(x,2.4,17.8,x-2.5,4.1,17.8,.095,silver)
  }
  box(0,4.17,17.8,66,.174,4.0,white)
  for(const s of [-1,1]) local(s*32,0,0,-s*Math.PI/2,()=>{
    for(let i=-6;i<=6;i++) {
      const x=i*2,h=roofY(32,x)
      box(x,h/2,0,.113,h,.15,silver,metal)
      if(i===6) continue
      shape(sheet,x+1,h/2,-.13,2,h+.655,1,0xffffff,glazing,null,false)
      pipe(x,h,0,x+2,roofY(32,x+2),0,.136,white)
    }
    for(const y of [1.046,2.52,4.843]) box(0,y,0,24,.09,.128,steel,metal)
    box(0,.167,0,24,.334,.256,silver,metal)
    local(s*3.47,0,0,0,()=>{
      shade(0,.39,5.226,2.12)
      box(0,2.147,.172,4.573,4.294,.488,bkk?0xab8a66:0x91a7b2,metal)
      for(const d of [-1,1]) {
        pad(d*.938,1.321,.45,1.734,2.642,.189,dark)
        for(const j of [-1,1]) box(d*.938+j*.399,1.274,.538,.771,2.548,.049,silver,metal)
        for(const j of [-1,1]) box(d*.938+j*.769,1.274,.573,.015,2.548,.021,steel,metal)
        box(d*.938,.04,.577,1.564,.08,.064,steel,metal)
        box(d*.938,2.516,.574,1.562,.042,.036,0xffffff,luminous)
        box(d*.938,2.771,.447,.409,.179,.092,navy)
        box(d*.938,2.771,.505,.145,.031,.015,0x9addcb)
        pad(d*1.976,1.183,.464,.176,.412,.063,steel,metal)
        for(const j of [-1,1]) ball(d*1.976,1.183+j*.068,.501,.073,.073,.023,white)
      }
      sign(0,3.416,.45,3.667,'Elevator','엘리베이터','ลิฟต์','lift',.765,true)
    })
  })

  // Rehearsal lighting only. The horizon and distant lights are illustrative.
  // Keep the shared scene geometry and the same sign luminance in both modes.
  const nightLights=new T.Group()
  nightLights.visible=false
  group.add(nightLights)
  const nightSky=basic({side:T.DoubleSide,map:texture(1024,512,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#071025');g.addColorStop(.49,'#132649')
    g.addColorStop(.598,'#344870');g.addColorStop(.604,'#192942');g.addColorStop(1,'#344657')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    for(let i=0;i<124;i++) {
      const height=3+random()*12,x=random()*w, width=4+random()*12
      ctx.fillStyle=pick(['#111b2e','#18233a','#1d3151'])
      ctx.fillRect(x,.604*h-height,width,height)
      for(let k=2;k<width;k+=3)for(let j=3;j<height;j+=3) if(random()<.28) {
        ctx.fillStyle=pick(['#d9f1ff','#f3c88b','#97adbf']);ctx.fillRect(x+k,.604*h-j,1.3,1.6)
      }
    }
    for(let i=0;i<40;i++) {
      const x=i*w/40,y=.607*h+random()*2
      ctx.fillStyle=i%3===0?'#ffb969':'#a0d0fc'
      ctx.fillRect(x,y,2,1.6)
    }
  })})
  nightSky.map.repeat.y=5
  const glow=basic({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:texture(128,128,ctx=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(250,248,215,.225)')
    g.addColorStop(.54,'rgba(247,234,208,.096)')
    g.addColorStop(1,'rgba(234,232,209,0)')
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  })})
  for(let x=-30;x<=30;x+=4) {
    for(const z of [-8,-1.8,4,9]) shape(sheet,x,.015,z,4.21,2.82,1,0xffffff,glow,flat,false)
    shape(sheet,x,.018,-9.623,3.98,.312,1,0xffffff,glow,flat,false)
  }
  const nightGlass=basic({transparent:true,depthWrite:false,map:texture(256,256,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'rgba(27,50,78,.62)');g.addColorStop(.75,'rgba(41,72,103,.35)')
    g.addColorStop(1,'rgba(25,54,80,.57)')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    ctx.fillStyle='rgba(255,246,216,.29)'
    for(const y of [49,85,135]) ctx.fillRect(5,y,246,1.45)
    ctx.fillStyle='rgba(255,255,241,.13)'
    ctx.fillRect(5,138,246,2.55)
  }),side:T.DoubleSide})
  const windowObjects=[], skylineObjects=[]
  for(const batch of batches.values()) {
    const {geometry,material,items,cast} = batch
    const mesh=new T.InstancedMesh(geometry,material,items.length)
    items.forEach(([m,c],i)=>{ mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c)) })
    mesh.receiveShadow=!material.transparent
    mesh.castShadow=cast&&!batch.walkOnly
    batch.mesh=mesh
    if(material===glow) nightLights.add(mesh)
    else if(batch.walkOnly) interior.add(mesh)
    else group.add(mesh)
    if(material===horizon) skylineObjects.push(mesh)
    if(material===glazing) windowObjects.push(mesh)
  }
  // Both alternate maps must remain reachable by the app's disposal traversal.
  const palettes=new T.Mesh(new T.BufferGeometry(),[horizon,nightSky,glazing,nightGlass])
  palettes.visible=false
  group.add(palettes)
  function setNight(active) {
    nightLights.visible=!!active
    for(const mesh of windowObjects) mesh.material=active?nightGlass:glazing
    for(const mesh of skylineObjects) mesh.material=active?nightSky:horizon
    light.color.setHex(active?0xdbe5ff:0xf4faff)
    light.groundColor.setHex(active?0xd8ccbd:0xe6e4e0)
    light.intensity=active?1.92:1.82
    sun.color.setHex(active?0xaccaff:0xfff8e8)
    sun.intensity=active?.61:2.03
    fill.color.setHex(active?0xffefc9:0xf1f8ff)
    fill.intensity=active?1.11:.61
    soffit.color.setHex(active?0x7f8a97:0xffffff)
    translucent.color.setHex(active?0x203859:bkk?0xedfaff:0xf6fbff)
  }
  // Animated material batches roam outside their initial bounding spheres.
  // Assign dynamic usage only to these small buffers.
  for(const [key,batch] of batches) if(key.endsWith('-true')) {
    const mesh=batch.mesh
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    // The renderer bakes the static sun shadow only on scene load.
    mesh.castShadow=false
    moving.push(mesh)
  }
  function tick(t) {
    for(const apply of movingJobs) apply(t)
    for(const mesh of moving) mesh.instanceMatrix.needsUpdate=true
  }
  tick(0)
  return {group,tick,interior,setNight}
}
