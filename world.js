/* =====================================
   VEYLORA WORLD
   3D WORLD SYSTEM
   Developer: @yzzimsd
===================================== */

const World = {
  scene: null,
  camera: null,
  renderer: null,

  objects: [],
  clock: null,

  init(canvasId = "gameCanvas") {
    if (typeof THREE === "undefined") {
      console.error("Three.js is not loaded.");
      return false;
    }

    const canvas = document.getElementById(canvasId);

    if (!canvas) {
      console.error("Game canvas not found.");
      return false;
    }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xb9c5d8);
    this.scene.fog = new THREE.Fog(0xb9c5d8, 45, 180);

    this.camera = new THREE.PerspectiveCamera(
      65,
      window.innerWidth / window.innerHeight,
      0.1,
      500
    );

    this.camera.position.set(0, 8, 14);

    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2)
    );

    this.renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

    this.clock = new THREE.Clock();

    this.createLighting();
    this.createGround();
    this.createCampus();
    this.createRoads();
    this.createTrees();
    this.createPool();

    return true;
  },

  createLighting() {
    const ambient = new THREE.HemisphereLight(
      0xffffff,
      0x9c91a6,
      2
    );

    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight(
      0xffe6ca,
      2
    );

    sun.position.set(30, 50, 20);
    sun.castShadow = true;

    this.scene.add(sun);
  },

  createGround() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(250, 250),
      new THREE.MeshStandardMaterial({
        color: 0x91ad88
      })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;

    this.scene.add(ground);
  },

  createBuilding(x, z, width, height, depth, color) {
    const building = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({
        color: color
      })
    );

    body.position.y = height / 2;
    building.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(
        width + 0.5,
        0.4,
        depth + 0.5
      ),
      new THREE.MeshStandardMaterial({
        color: 0x765b72
      })
    );

    roof.position.y = height + 0.2;
    building.add(roof);

    for (let floor = 0; floor < 3; floor++) {
      for (let window = 0; window < 4; window++) {
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 1.2, 0.12),
          new THREE.MeshStandardMaterial({
            color: 0x9ed6e7,
            metalness: 0.2,
            roughness: 0.25
          })
        );

        glass.position.set(
          -width / 2 + 2 + window * 2,
          2 + floor * 3,
          depth / 2 + 0.07
        );

        building.add(glass);
      }
    }

    building.position.set(x, 0, z);

    this.scene.add(building);
    this.objects.push(building);

    return building;
  },

  createCampus() {
    // Main university building
    this.createBuilding(
      0, -30, 32, 13, 10, 0xe9d9cf
    );

    // Academic buildings
    this.createBuilding(
      -35, -18, 18, 10, 15, 0xe5c5c5
    );

    this.createBuilding(
      35, -18, 18, 10, 15, 0xd2c8e5
    );

    // Dormitory buildings
    this.createBuilding(
      -24, 15, 15, 11, 18, 0xd8c0b5
    );

    this.createBuilding(
      24, 15, 15, 11, 18, 0xd7c6e8
    );

    // Cafeteria
    this.createBuilding(
      0, 30, 20, 8, 15, 0xf0d8aa
    );
  },

  createRoads() {
    const roadMaterial = new THREE.MeshStandardMaterial({
      color: 0x77777d
    });

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 130),
      roadMaterial
    );

    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.03, 0);

    this.scene.add(road);

    const walkway = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 90),
      new THREE.MeshStandardMaterial({
        color: 0xd9cbbd
      })
    );

    walkway.rotation.x = -Math.PI / 2;
    walkway.position.set(12, 0.04, 0);

    this.scene.add(walkway);
  },

  createTrees() {
    for (let i = 0; i < 35; i++) {
      const x = Math.random() * 110 - 55;
      const z = Math.random() * 100 - 50;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.25, 0.35, 2.5, 8
        ),
        new THREE.MeshStandardMaterial({
          color: 0x76513b
        })
      );

      trunk.position.set(x, 1.25, z);

      const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 12, 10),
        new THREE.MeshStandardMaterial({
          color: 0x82aa80
        })
      );

      leaves.position.set(x, 3.5, z);

      this.scene.add(trunk);
      this.scene.add(leaves);
    }
  },

  createPool() {
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.5, 10),
      new THREE.MeshStandardMaterial({
        color: 0x65c7dc,
        metalness: 0.2,
        roughness: 0.15
      })
    );

    pool.position.set(48, 0.25, 30);

    this.scene.add(pool);
  },

  update() {
    if (!this.renderer || !this.scene || !this.camera) {
      return;
    }

    this.renderer.render(this.scene, this.camera);
  },

  resize() {
    if (!this.camera || !this.renderer) return;

    this.camera.aspect =
      window.innerWidth / window.innerHeight;

    this.camera.updateProjectionMatrix();

    this.renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );
  },

  dispose() {
    if (this.renderer) {
      this.renderer.dispose();
    }

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.objects = [];
  }
};

window.World = World;
