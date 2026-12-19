/* VEYLORA WORLD — detailed campus environment
   Lightweight procedural 3D architecture for mobile browsers.
   Uses original geometry; no third-party game assets. */

export function createCampusWorld(THREE, scene) {
  const solidBuildings = [];
  const mats = {
    cream: new THREE.MeshStandardMaterial({ color: 0xf4e6d8, roughness: 0.88 }),
    pink: new THREE.MeshStandardMaterial({ color: 0xd9aeb7, roughness: 0.85 }),
    lavender: new THREE.MeshStandardMaterial({ color: 0xb8a7d0, roughness: 0.85 }),
    peach: new THREE.MeshStandardMaterial({ color: 0xe7b99b, roughness: 0.85 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x66536d, roughness: 0.9 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xffe9d5, roughness: 0.8 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x8fc8d5, metalness: 0.15, roughness: 0.22 }),
    darkGlass: new THREE.MeshStandardMaterial({ color: 0x466d7c, metalness: 0.2, roughness: 0.25 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x8c624d, roughness: 0.9 }),
    green: new THREE.MeshStandardMaterial({ color: 0x648c61, roughness: 1 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x83a879, roughness: 1 }),
    paleLeaf: new THREE.MeshStandardMaterial({ color: 0xb7c995, roughness: 1 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xc9bdb4, roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ color: 0x55535b, roughness: 1 }),
    water: new THREE.MeshStandardMaterial({ color: 0x63bfd0, roughness: 0.2, metalness: 0.12 }),
    white: new THREE.MeshStandardMaterial({ color: 0xfff8ef, roughness: 0.8 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd7b77d, metalness: 0.25, roughness: 0.45 })
  };

  function box(parent, x, y, z, w, h, d, material, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function cylinder(parent, x, y, z, rt, rb, h, material, sides = 12) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, sides), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function label(parent, text, x, y, z, width = 7.5) {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 128;
    const c = canvas.getContext("2d");
    c.fillStyle = "#6c526d"; c.fillRect(0, 0, 512, 128);
    c.strokeStyle = "#f5dfd4"; c.lineWidth = 8; c.strokeRect(5, 5, 502, 118);
    c.fillStyle = "#fff5eb"; c.font = "bold 34px Arial";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(text.toUpperCase(), 256, 65, 470);
    const texture = new THREE.CanvasTexture(canvas);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, 1.8),
      new THREE.MeshBasicMaterial({ map: texture }));
    sign.position.set(x, y, z);
    parent.add(sign);
    return sign;
  }

  function createBuilding(name, x, z, w, h, d, facade, floors = 2) {
    solidBuildings.push({ x, z, halfW: w / 2 + 0.65, halfD: d / 2 + 0.65 });
    const g = new THREE.Group();
    box(g, 0, h / 2, 0, w, h, d, facade);
    // Floor bands and corner pilasters make the facade read as architecture.
    for (let f = 1; f < floors; f++) {
      box(g, 0, f * (h / floors), d / 2 + 0.035, w + 0.18, 0.16, 0.18, mats.trim);
    }
    for (const sx of [-1, 1]) {
      box(g, sx * (w / 2 - 0.18), h / 2, d / 2 + 0.08, 0.32, h, 0.22, mats.trim);
    }
    // Repeated framed windows on each floor.
    const count = Math.max(3, Math.floor(w / 3.2));
    for (let f = 0; f < floors; f++) {
      const yy = 1.5 + f * (h / floors);
      for (let i = 0; i < count; i++) {
        const xx = -w / 2 + (i + 0.5) * (w / count);
        box(g, xx, yy, d / 2 + 0.12, 1.25, 1.55, 0.12, mats.darkGlass, false);
        box(g, xx, yy, d / 2 + 0.2, 0.07, 1.72, 0.08, mats.white, false);
        box(g, xx, yy, d / 2 + 0.2, 1.4, 0.07, 0.08, mats.white, false);
      }
    }
    // Covered entrance, pillars, doors, steps and roof.
    box(g, 0, h + 0.22, 0, w + 0.8, 0.42, d + 0.8, mats.roof);
    box(g, 0, 0.12, d / 2 + 1.15, 5.4, 0.24, 2.8, mats.stone);
    for (const sx of [-2.15, 2.15]) {
      cylinder(g, sx, 2.1, d / 2 + 1.8, 0.22, 0.27, 4.1, mats.trim, 12);
    }
    box(g, 0, 1.45, d / 2 + 0.16, 2.1, 2.9, 0.22, mats.wood);
    box(g, 0, 1.48, d / 2 + 0.29, 1.65, 2.55, 0.08, mats.darkGlass, false);
    box(g, 0, 2.95, d / 2 + 0.35, 5.4, 0.2, 0.2, mats.gold);
    label(g, name, 0, h - 0.85, d / 2 + 0.24, Math.min(w - 2, 9));
    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }

  function createTree(x, z, pale = false) {
    const g = new THREE.Group();
    cylinder(g, 0, 1.5, 0, 0.28, 0.4, 3, mats.wood, 8);
    const crown = pale ? mats.paleLeaf : mats.leaf;
    const a = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 9), crown);
    a.position.set(0, 3.65, 0); a.castShadow = true; g.add(a);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.15, 9, 8), mats.green);
    b.position.set(0.8, 3.1, 0.15); g.add(b);
    g.position.set(x, 0, z); scene.add(g);
  }

  function lamp(x, z) {
    const g = new THREE.Group();
    cylinder(g, 0, 1.7, 0, 0.09, 0.13, 3.4, mats.roof, 8);
    box(g, 0, 3.5, 0, 0.65, 0.42, 0.65, mats.gold);
    const light = new THREE.PointLight(0xffe4b5, 0.35, 8);
    light.position.set(0, 3.3, 0); g.add(light);
    g.position.set(x, 0, z); scene.add(g);
  }

  function bench(x, z, rot = 0) {
    const g = new THREE.Group();
    box(g, 0, 0.65, 0, 2.3, 0.18, 0.65, mats.wood);
    box(g, 0, 1.12, -0.24, 2.3, 0.85, 0.16, mats.wood);
    for (const sx of [-0.85, 0.85]) {
      box(g, sx, 0.32, 0, 0.13, 0.65, 0.13, mats.roof);
    }
    g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  }

  // Campus lawns and a central paved pedestrian spine.
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(130, 130), mats.green);
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = -0.04; lawn.receiveShadow = true; scene.add(lawn);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(13, 112), mats.road);
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.005, -12); scene.add(road);
  const walkway = new THREE.Mesh(new THREE.PlaneGeometry(7, 82), mats.stone);
  walkway.rotation.x = -Math.PI / 2; walkway.position.set(0, 0.025, -13); scene.add(walkway);
  for (let z = 28; z > -58; z -= 8) {
    box(scene, 0, 0.04, z, 0.22, 0.025, 3.2, mats.white, false);
  }
  // Broad entrance plaza.
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(42, 17), mats.stone);
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.035, 12); scene.add(plaza);
  const fountain = new THREE.Group();
  cylinder(fountain, 0, 0.25, 0, 3.2, 3.5, 0.5, mats.trim, 24);
  cylinder(fountain, 0, 0.52, 0, 2.7, 2.7, 0.12, mats.water, 24);
  cylinder(fountain, 0, 0.95, 0, 0.28, 0.42, 0.8, mats.stone, 12);
  fountain.position.set(-14, 0, 12); scene.add(fountain);

  // Main academic hall and distinct campus facilities.
  createBuilding("VEY LORA UNIVERSITY", 0, -29, 25, 12, 11, mats.cream, 3);

  // Signature university frontage: glass atrium, clock tower, broad stairs and landscaping.
  const universityFront = new THREE.Group();
  box(universityFront, 0, 5.0, 0, 9.2, 7.8, 0.42, mats.glass, false);
  for (const x of [-4.7, -2.35, 0, 2.35, 4.7]) {
    box(universityFront, x, 4.9, 0.28, 0.16, 8.0, 0.16, mats.trim, false);
  }
  box(universityFront, 0, 8.95, 0.28, 10.1, 0.22, 0.18, mats.gold, false);
  box(universityFront, 0, 0.55, 0.8, 10.5, 0.3, 2.0, mats.stone, false);
  box(universityFront, 0, 0.28, 1.55, 12.2, 0.24, 3.1, mats.trim, false);
  for (const x of [-5.4, 5.4]) {
    cylinder(universityFront, x, 2.5, 0.85, 0.3, 0.38, 4.8, mats.trim, 16);
    box(universityFront, x, 4.95, 0.85, 0.85, 0.22, 0.85, mats.gold, false);
  }
  // Clock tower rises above the center roofline as a recognizable campus landmark.
  box(universityFront, 0, 13.0, -2.7, 4.2, 5.0, 4.0, mats.peach);
  box(universityFront, 0, 15.65, -2.7, 4.8, 0.32, 4.6, mats.roof);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.82, 32), mats.white);
  clockFace.position.set(0, 13.35, -0.62);
  universityFront.add(clockFace);
  cylinder(universityFront, 0, 13.35, -0.48, 0.045, 0.045, 0.12, mats.gold, 10);
  box(universityFront, 0.18, 13.58, -0.42, 0.38, 0.055, 0.055, mats.roof, false);
  universityFront.position.set(0, 0, -23.55);
  scene.add(universityFront);
  for (const x of [-10, 10]) {
    box(scene, x, 0.22, -21.8, 4.2, 0.42, 1.8, mats.wood, false);
    for (let j = -1; j <= 1; j++) {
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 7), mats.pink);
      flower.position.set(x + j * 1.1, 0.68, -21.8);
      scene.add(flower);
    }
  }
  createBuilding("UNIVERSITY LIBRARY", -25, -13, 16, 9, 10, mats.lavender, 2);
  createBuilding("SCIENCE & IT LABS", 25, -13, 16, 9, 10, mats.pink, 2);
  createBuilding("STUDENT SERVICES", -25, -37, 16, 8, 10, mats.peach, 2);
  createBuilding("STUDENT CAFETERIA", 25, -37, 16, 8, 10, mats.cream, 2);
  createBuilding("ARTS & ACTIVITIES", 0, -53, 20, 8, 9, mats.lavender, 2);

  // Sports court with markings, hoops and a separate pool zone.
  const court = new THREE.Group();
  box(court, 0, 0.08, 0, 18, 0.16, 11, mats.peach, false);
  for (const xx of [-8.8, 8.8]) box(court, xx, 0.18, 0, 0.12, 0.025, 10.5, mats.white, false);
  box(court, 0, 0.18, 0, 0.12, 0.025, 10.5, mats.white, false);
  const circle = new THREE.Mesh(new THREE.TorusGeometry(2, 0.07, 6, 32), mats.white);
  circle.rotation.x = Math.PI / 2; circle.position.y = 0.2; court.add(circle);
  for (const xx of [-7.5, 7.5]) {
    cylinder(court, xx, 1.6, -4.3, 0.09, 0.12, 3.1, mats.roof, 8);
    box(court, xx, 3.1, -4.3, 1.5, 0.12, 0.12, mats.white, false);
    box(court, xx, 2.7, -4.3, 0.08, 0.9, 0.08, mats.gold, false);
  }
  court.position.set(39, 0, -29); scene.add(court);

  const pool = new THREE.Group();
  box(pool, 0, 0.16, 0, 15, 0.32, 10, mats.trim, false);
  box(pool, 0, 0.34, 0, 13.8, 0.12, 8.8, mats.water, false);
  for (let i = -5; i <= 5; i += 2.5) box(pool, i, 0.42, 0, 0.045, 0.02, 8.4, mats.white, false);
  pool.position.set(40, 0, -7); scene.add(pool);

  // Landscaping, paths, lights and seating.
  for (let i = -48; i <= 48; i += 12) {
    createTree(i, 24, i % 24 === 0);
    createTree(i, -60, i % 24 === 0);
  }
  for (const z of [2, -10, -24, -42]) {
    createTree(-38, z); createTree(38, z, true);
    lamp(-7, z); lamp(7, z);
  }
  bench(-10, 8, Math.PI / 2); bench(10, 8, -Math.PI / 2);
  bench(-16, -7); bench(16, -7);

  // Decorative planting beds around the plaza.
  for (const x of [-21, 21]) {
    box(scene, x, 0.22, 13, 7, 0.42, 2.2, mats.wood, false);
    for (let i = -2; i <= 2; i++) {
      const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 7), mats.paleLeaf);
      shrub.position.set(x + i * 1.15, 0.85, 13); scene.add(shrub);
    }
  }

  // VEYLORA TOWN PROMENADE — a small, walkable drama-style town beside campus.
  // A cross street links the main campus plaza to cafés, shops and student hangouts.
  const townRoad = new THREE.Mesh(new THREE.PlaneGeometry(112, 12), mats.road);
  townRoad.rotation.x = -Math.PI / 2;
  townRoad.position.set(0, 0.012, 39);
  scene.add(townRoad);
  const northWalk = new THREE.Mesh(new THREE.PlaneGeometry(112, 4), mats.stone);
  northWalk.rotation.x = -Math.PI / 2;
  northWalk.position.set(0, 0.035, 31);
  scene.add(northWalk);
  const southWalk = northWalk.clone();
  southWalk.position.z = 47;
  scene.add(southWalk);
  for (let x = -50; x <= 50; x += 8) {
    box(scene, x, 0.045, 39, 4.2, 0.025, 0.22, mats.white, false);
  }

  function storefront(name, x, z, facade, awning) {
    solidBuildings.push({ x, z, halfW: 6.9, halfD: 4.2 });
    const g = new THREE.Group();
    box(g, 0, 3.1, 0, 13, 6.2, 7.5, facade);
    box(g, 0, 6.35, 0, 13.5, 0.35, 8, mats.roof);
    // Tall shopfront glazing and warm framed entrance.
    for (const xx of [-4.25, 0, 4.25]) {
      box(g, xx, 2.45, 3.82, 3.65, 4.2, 0.12, mats.darkGlass, false);
      box(g, xx - 1.9, 2.45, 3.94, 0.12, 4.45, 0.12, mats.trim, false);
      box(g, xx + 1.9, 2.45, 3.94, 0.12, 4.45, 0.12, mats.trim, false);
    }
    box(g, 0, 5.55, 4.05, 12.2, 0.24, 0.35, awning);
    box(g, 0, 6.9, 4.0, 10.5, 1.0, 0.22, mats.roof);
    label(g, name, 0, 6.92, 4.15, 9.8);
    // Decorative upper windows and planter boxes.
    for (const xx of [-3.3, 3.3]) {
      box(g, xx, 5.0, 3.86, 1.8, 1.1, 0.12, mats.glass, false);
      box(g, xx, 4.35, 4.05, 2.2, 0.18, 0.5, mats.wood);
    }
    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }

  storefront("MOONLIGHT CAFE", -38, 53, mats.peach, mats.pink);
  storefront("PETAL BOOKS", -13, 53, mats.cream, mats.lavender);
  storefront("DAILY MART", 13, 53, mats.cream, mats.green);
  storefront("VEY LORA MALL", 38, 53, mats.lavender, mats.peach);

  // Student housing and town facilities.
  createBuilding("STUDENT DORMITORY", -49, -48, 12, 8, 9, mats.peach, 3);
  createBuilding("STUDENT APARTMENTS", 49, -48, 12, 9, 9, mats.cream, 3);
  createBuilding("CAMPUS HEALTH CENTER", -49, -24, 12, 7, 9, mats.white, 2);
  createBuilding("CINEMA & ARCADE", 49, -24, 12, 8, 9, mats.lavender, 2);
  const garden = new THREE.Group();
  const gardenPath = new THREE.Mesh(new THREE.CircleGeometry(7, 32), mats.stone);
  gardenPath.rotation.x = -Math.PI / 2; gardenPath.position.y = 0.04; garden.add(gardenPath);
  const gazebo = new THREE.Group();
  for (const gx of [-2.1, 2.1]) for (const gz of [-2.1, 2.1]) box(gazebo, gx, 1.45, gz, 0.18, 2.9, 0.18, mats.wood);
  box(gazebo, 0, 3, 0, 5.2, 0.22, 5.2, mats.wood);
  const gazeboRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.5, 4), mats.roof);
  gazeboRoof.position.y = 3.8; gazeboRoof.rotation.y = Math.PI / 4; gazebo.add(gazeboRoof);
  garden.add(gazebo); garden.position.set(-48, 0, 7); scene.add(garden);
  createTree(-56, 1, true); createTree(-40, 1); bench(-48, 15); lamp(-48, 18);
  // Cafe patio: tables, chairs, parasols and flower planters.
  function patioSet(x, z) {
    cylinder(scene, x, 0.85, z, 0.85, 0.85, 0.16, mats.wood, 16);
    cylinder(scene, x, 0.43, z, 0.09, 0.12, 0.8, mats.roof, 10);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      const cx = x + Math.cos(a) * 1.35;
      const cz = z + Math.sin(a) * 1.35;
      box(scene, cx, 0.48, cz, 0.65, 0.12, 0.65, mats.pink);
      box(scene, cx, 0.25, cz, 0.12, 0.5, 0.12, mats.roof);
    }
    cylinder(scene, x, 2.45, z, 0.08, 0.08, 3.2, mats.roof, 8);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.8, 0.65, 8), mats.pink);
    canopy.position.set(x, 4.1, z); scene.add(canopy);
  }
  patioSet(-39, 42); patioSet(-31, 42);

  // Bus stop and street furniture for a lived-in town edge.
  const stop = new THREE.Group();
  for (const x of [-2.2, 2.2]) box(stop, x, 1.7, 0, 0.16, 3.4, 0.16, mats.roof);
  box(stop, 0, 3.35, 0, 4.8, 0.18, 1.8, mats.roof);
  box(stop, 0, 1.8, -0.82, 4.5, 2.7, 0.12, mats.glass, false);
  box(stop, 0, 0.9, 0.35, 3.8, 0.18, 0.7, mats.wood);
  label(stop, "VEY LORA TRANSIT", 0, 2.85, 0.08, 4.2);
  stop.position.set(25, 0, 35); scene.add(stop);

  // Decorative street trees and warm lanterns along the promenade.
  for (const x of [-48, -24, 0, 24, 48]) {
    createTree(x, 29, x % 48 === 0);
    createTree(x, 49, x % 48 === 0);
    lamp(x, 33);
    lamp(x, 46);
  }
  bench(-22, 31); bench(22, 31);
  for (const x of [-46, -21, 21, 46]) {
    box(scene, x, 0.2, 31, 5, 0.4, 1.5, mats.wood, false);
    for (let n = -1; n <= 1; n++) {
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.32, 7, 6), mats.pink);
      flower.position.set(x + n * 1.3, 0.75, 31);
      scene.add(flower);
    }
  }

  // Campus entry arch and landscaped arrival boulevard.
  const gate = new THREE.Group();
  box(gate, -13, 3.4, 0, 1.1, 6.8, 1.2, mats.cream);
  box(gate, 13, 3.4, 0, 1.1, 6.8, 1.2, mats.cream);
  box(gate, 0, 6.8, 0, 27, 1.0, 1.5, mats.roof);
  box(gate, 0, 6.8, 0.82, 22, 0.35, 0.12, mats.gold);
  label(gate, "VEY LORA UNIVERSITY", 0, 6.9, 0.92, 18);
  gate.position.set(0, 0, 22);
  scene.add(gate);

  function isBlocked(x, z, radius = 0.48) {
    return solidBuildings.some(b =>
      x > b.x - b.halfW - radius &&
      x < b.x + b.halfW + radius &&
      z > b.z - b.halfD - radius &&
      z < b.z + b.halfD + radius
    );
  }

  return {
    isBlocked,
    locations: [
      { name: "Veylora University", x: 0, z: -29 },
      { name: "University Library", x: -25, z: -13 },
      { name: "Science & IT Labs", x: 25, z: -13 },
      { name: "Student Services", x: -25, z: -37 },
      { name: "Student Cafeteria", x: 25, z: -37 },
      { name: "Arts & Activities", x: 0, z: -53 },
      { name: "Sports Court", x: 39, z: -29 },
      { name: "Swimming Pool", x: 40, z: -7 },
      { name: "Campus Plaza", x: 0, z: 12 },
      { name: "Moonlight Cafe", x: -38, z: 53 },
      { name: "Petal Books", x: -13, z: 53 },
      { name: "Daily Mart", x: 13, z: 53 },
      { name: "Veylora Mall", x: 38, z: 53 },
      { name: "Veylora Transit Stop", x: 25, z: 35 },
      { name: "Student Dormitory", x: -49, z: -48 },
      { name: "Student Apartments", x: 49, z: -48 },
      { name: "Campus Health Center", x: -49, z: -24 },
      { name: "Cinema & Arcade", x: 49, z: -24 },
      { name: "Campus Garden", x: -48, z: 7 }
    ]
  };
}
