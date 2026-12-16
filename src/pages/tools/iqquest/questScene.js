// The 3D world behind מסע ה־IQ של בוגה (ported from Thinkabara's Capy IQ Quest, 16.12.2026): five floating islands (one per question type), the capybara guide,
// clouds and sparkles. Pure decoration: nothing here changes a question, an answer or the score.
import * as THREE from 'three'

export const WORLD_COLORS = [
  { sky: 0x9fd3ff, ground: 0x8cc56b, gem: 0xf28c28 },
  { sky: 0xa8e6e1, ground: 0x6fbf8f, gem: 0x3a6fd8 },
  { sky: 0xffdcae, ground: 0x9ccf6a, gem: 0x8e5bd0 },
  { sky: 0xd5c8ff, ground: 0x7cc0a8, gem: 0x11806b },
  { sky: 0xffcfdc, ground: 0x93c873, gem: 0xd9452b },
]
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o })

function capybara() {
  const g = new THREE.Group(), fur = M(0x9a6b42), dark = M(0x6e4a2c), black = M(0x1d1410)
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), fur); body.scale.set(1.35, .95, .9); body.position.y = 1.05; g.add(body)
  const head = new THREE.Mesh(new THREE.SphereGeometry(.62, 32, 24), fur); head.scale.set(1.25, .9, .9); head.position.set(1.35, 1.65, 0); g.add(head)
  const snout = new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 16), dark); snout.scale.set(1, .8, .95); snout.position.set(1.95, 1.5, 0); g.add(snout)
  for (const z of [-.3, .3]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), dark); ear.position.set(1.05, 2.15, z); g.add(ear)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 10), black); eye.position.set(1.72, 1.8, z * .95); g.add(eye)
    const sh = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), M(0xffffff)); sh.position.set(1.78, 1.83, z * .95 + .02); g.add(sh)
  }
  for (const [x, z] of [[.75, .45], [.75, -.45], [-.75, .45], [-.75, -.45]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(.17, .2, .6, 12), dark); l.position.set(x, .3, z); g.add(l)
  }
  // UGABUGA's guide wears a party hat with a pom-pom (Thinkabara's capybara has the orange; the two stay apart).
  const hat = new THREE.Mesh(new THREE.ConeGeometry(.28, .62, 24), M(0xec4899, { roughness: .45 })); hat.position.set(1.3, 2.42, 0); hat.rotation.z = -.15; g.add(hat)
  const pom = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), M(0xfde047)); pom.position.set(1.35, 2.76, 0); g.add(pom)
  g.traverse(m => { m.castShadow = true })
  g.userData.head = head
  return g
}

function island(i, col) {
  const g = new THREE.Group()
  const top = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.1, .7, 40), M(col.ground)); top.receiveShadow = true; g.add(top)
  const rock = new THREE.Mesh(new THREE.ConeGeometry(3.1, 4.2, 9), M(0x8a6a4a, { flatShading: true })); rock.rotation.x = Math.PI; rock.position.y = -2.45; g.add(rock)
  const spin = []
  if (i === 0) { // Pattern Peaks: three pyramids
    [[-1.4, 1.6, 0xf28c28], [0, 2.4, 0xfff4e0], [1.4, 1.3, 0x11806b]].forEach(([x, h, c]) => { const p = new THREE.Mesh(new THREE.ConeGeometry(.9, h, 4), M(c, { flatShading: true })); p.position.set(x, .35 + h / 2, -1.3); p.rotation.y = Math.PI / 4; g.add(p) })
  } else if (i === 1) { // Number Falls: a staircase of blocks and a waterfall
    for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.7, .5 + k * .45, .7), M([0xfff4e0, 0xf28c28, 0x3a6fd8, 0x11806b, 0xfff4e0][k])); b.position.set(-1.8 + k * .8, .35 + (.5 + k * .45) / 2, -1.4); g.add(b) }
    const fall = new THREE.Mesh(new THREE.BoxGeometry(.9, 4, .15), M(0x7cc8ff, { transparent: true, opacity: .8, emissive: 0x2a6fa8, emissiveIntensity: .3 })); fall.position.set(2.9, -1.4, 0); fall.rotation.y = Math.PI / 2; g.add(fall)
  } else if (i === 2) { // Oddball Grove: four round trees and one odd cube tree
    [[-1.9, -1], [-.8, -1.6], [.5, -1.7], [1.8, -1]].forEach(([x, z], k) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .9, 8), M(0x7a5232)); t.position.set(x, .8, z); g.add(t)
      const odd = k === 2, c = new THREE.Mesh(odd ? new THREE.BoxGeometry(1, 1, 1) : new THREE.SphereGeometry(.6, 20, 14), M(odd ? 0x8e5bd0 : 0x3f9a3a)); c.position.set(x, 1.6, z); if (odd) c.rotation.y = .6; g.add(c)
    })
  } else if (i === 3) { // Spin Station: a tower with spinning rings
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 3, 16), M(0xfff4e0)); t.position.set(0, 1.85, -1.2); g.add(t)
    for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.1 - k * .22, .07, 10, 48), M([0xf28c28, 0x11806b, 0x3a6fd8][k], { metalness: .3, roughness: .35 })); r.position.set(0, 2.2 + k * .5, -1.2); g.add(r); spin.push(r) }
  } else { // Mirror Lake: a shiny lake and two arches
    const lake = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), M(0x8fd3ff, { metalness: .6, roughness: .08 })); lake.rotation.x = -Math.PI / 2; lake.position.set(0, .37, -1); g.add(lake)
    for (const x of [-2.1, 2.1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.7, .13, 10, 30, Math.PI), M(0xd9452b)); a.position.set(x, .35, -1); g.add(a) }
  }
  g.traverse(m => { if (m.isMesh) m.castShadow = true })
  g.userData.spin = spin
  return g
}

export function createQuestScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.setAttribute('aria-hidden', 'true')
  container.appendChild(renderer.domElement)
  const scene = new THREE.Scene(), bg = new THREE.Color(0x9fd3ff), bgTo = bg.clone()
  scene.background = bg; scene.fog = new THREE.Fog(bg, 30, 75)
  const cam = new THREE.PerspectiveCamera(42, 1, .1, 200)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9a27a, 2.2))
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.position.set(10, 20, 12); sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26 }); scene.add(sun)

  const R = 15, isl = WORLD_COLORS.map((c, i) => {
    const g = island(i, c), a = i / 5 * Math.PI * 2 - Math.PI / 2
    g.position.set(Math.cos(a) * R, (i % 2 ? 1.2 : -.6), Math.sin(a) * R); g.rotation.y = -a + Math.PI / 2; scene.add(g); return g
  })
  // a central glowing crystal, the goal of the quest
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.6), M(0xffd36b, { emissive: 0xf2a028, emissiveIntensity: .6, metalness: .2, roughness: .25, flatShading: true }))
  crystal.position.y = 3; scene.add(crystal)
  const capy = capybara(); scene.add(capy)
  // clouds
  const clouds = []
  for (let k = 0; k < 16; k++) {
    const c = new THREE.Group(), m = M(0xffffff, { roughness: 1 })
    for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1 + Math.random() * .8, 14, 10), m); s.position.set(j * 1.3 - 2, Math.random() * .5, Math.random() * .8); c.add(s) }
    const a = Math.random() * Math.PI * 2, r = 22 + Math.random() * 18
    c.position.set(Math.cos(a) * r, -6 + Math.random() * 18, Math.sin(a) * r); c.userData = { a, r, v: .01 + Math.random() * .02 }
    scene.add(c); clouds.push(c)
  }
  // sparkles
  const N = 260, pos = new Float32Array(N * 3)
  for (let k = 0; k < N; k++) { pos[k * 3] = (Math.random() - .5) * 60; pos[k * 3 + 1] = Math.random() * 26 - 6; pos[k * 3 + 2] = (Math.random() - .5) * 60 }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const sparkles = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: .18, transparent: true, opacity: .8 })); scene.add(sparkles)

  const gems = []
  let mode = 'intro', world = 0, hopT = 9, party = false, raf = 0, last = performance.now(), time = 0
  const camPos = new THREE.Vector3(0, 14, 34), camLook = new THREE.Vector3(0, 1, 0), wantPos = camPos.clone(), wantLook = camLook.clone()
  cam.position.copy(camPos)
  const place = () => {
    const g = isl[world], out = new THREE.Vector3(g.position.x, 0, g.position.z).normalize()
    capy.position.set(g.position.x - out.x * .2, g.position.y + .35, g.position.z - out.z * .2)
    capy.lookAt(capy.position.x + out.x, capy.position.y, capy.position.z + out.z); capy.rotateY(-Math.PI / 2 + .55)
  }
  place()
  const resize = () => { const w = container.clientWidth || 1, h = container.clientHeight || 1; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
  const ro = new ResizeObserver(resize); ro.observe(container); resize()

  function frame(now) {
    raf = requestAnimationFrame(frame)
    if (document.hidden) { last = now; return }
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt
    if (mode === 'intro') {
      const a = time * .12; wantPos.set(Math.cos(a) * 32, 13, Math.sin(a) * 32); wantLook.set(0, 1, 0)
    } else {
      const g = isl[world], out = new THREE.Vector3(g.position.x, 0, g.position.z).normalize()
      // wide screens: the question card sits on the right, so the island is framed on the left; narrow screens: island at the top
      const wide = cam.aspect > 1, px = -out.z, pz = out.x, side = wide ? -4.2 : 0
      wantPos.set(g.position.x + out.x * 15, g.position.y + 5.2, g.position.z + out.z * 15)
      wantLook.set(g.position.x + px * side, g.position.y + (wide ? 1.4 : -1.6), g.position.z + pz * side)
    }
    const k = 1 - Math.pow(.02, dt); camPos.lerp(wantPos, k); camLook.lerp(wantLook, k); cam.position.copy(camPos); cam.lookAt(camLook)
    bg.lerp(bgTo, k * .6); scene.fog.color.copy(bg)
    // capybara: breathing, look around, hops
    hopT += dt; const hop = party ? Math.abs(Math.sin(time * 5)) * .9 : hopT < .55 ? Math.sin(hopT / .55 * Math.PI) * 1.1 : 0
    const base = isl[world].position.y + .35
    capy.position.y = base + hop; capy.scale.setScalar(1 + Math.sin(time * 2.2) * .015)
    capy.userData.head.rotation.y = Math.sin(time * .7) * .15
    isl.forEach((g, i) => { g.position.y += Math.sin(time * .8 + i) * .002; g.userData.spin.forEach((r, j) => { r.rotation.x = time * (.6 + j * .3); r.rotation.y = time * (.4 + j * .2) }) })
    crystal.rotation.y = time * .5; crystal.position.y = 3 + Math.sin(time) * .3
    gems.forEach(gm => { const g = isl[gm.userData.w], a = time * .8 + gm.userData.k * (Math.PI * 2 / 5); gm.position.set(g.position.x + Math.cos(a) * 3.8, g.position.y + 2.6 + Math.sin(time * 2 + gm.userData.k) * .2, g.position.z + Math.sin(a) * 3.8); gm.rotation.y = time * 2 })
    clouds.forEach(c => { c.userData.a += c.userData.v * dt; c.position.x = Math.cos(c.userData.a) * c.userData.r; c.position.z = Math.sin(c.userData.a) * c.userData.r })
    sparkles.rotation.y = time * .02
    renderer.render(scene, cam)
  }
  raf = requestAnimationFrame(frame)

  return {
    intro() { mode = 'intro'; party = false; bgTo.set(0x9fd3ff) },
    world(w) { mode = 'world'; world = w; place(); bgTo.set(WORLD_COLORS[w].sky) },
    hop() { hopT = 0 },
    gem(w) {
      const k = gems.filter(g => g.userData.w === w).length
      const gm = new THREE.Mesh(new THREE.OctahedronGeometry(.32), M(WORLD_COLORS[w].gem, { emissive: WORLD_COLORS[w].gem, emissiveIntensity: .35, metalness: .3, roughness: .3 }))
      gm.userData = { w, k }; scene.add(gm); gems.push(gm)
    },
    finale() { mode = 'intro'; party = true; bgTo.set(0xffe6b0) },
    reset() { gems.splice(0).forEach(g => { scene.remove(g); g.geometry.dispose(); g.material.dispose() }) },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect()
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()) })
      renderer.dispose(); renderer.domElement.remove()
    },
  }
}
