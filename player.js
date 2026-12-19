/* =====================================
   VEYLORA WORLD
   PLAYER SYSTEM
   Developer: @yzzimsd
===================================== */

const Player = {
  model: null,
  speed: 7,
  direction: new THREE.Vector3(),
  movement: {
    forward: false,
    backward: false,
    left: false,
    right: false
  },

  create(scene, gender = "female") {
    if (!scene || typeof THREE === "undefined") {
      console.error("Player could not be created.");
      return null;
    }

    const character = new THREE.Group();

    const skin = new THREE.MeshStandardMaterial({
      color: 0xf1c6ae,
      roughness: 0.8
    });

    const hair = new THREE.MeshStandardMaterial({
      color: gender === "female" ? 0x382638 : 0x29232d
    });

    const clothes = new THREE.MeshStandardMaterial({
      color: gender === "female" ? 0xb58bc7 : 0x7697bb
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.42, 0.8, 4, 8),
      clothes
    );
    body.position.y = 1.25;
    character.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 16),
      skin
    );
    head.position.y = 2.05;
    character.add(head);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 16, 12),
      hair
    );
    hairCap.scale.set(1, 0.7, 1);
    hairCap.position.set(0, 2.2, -0.04);
    character.add(hairCap);

    const leftLeg = this.createLimb(
      0x34313d, -0.2, 0.5
    );

    const rightLeg = this.createLimb(
      0x34313d, 0.2, 0.5
    );

    character.add(leftLeg);
    character.add(rightLeg);

    character.position.set(0, 0, 0);

    this.model = character;
    this.leftLeg = leftLeg;
    this.rightLeg = rightLeg;

    scene.add(character);

    return character;
  },

  createLimb(color, x, y) {
    const limb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.12, 0.45, 4, 8),
      new THREE.MeshStandardMaterial({ color })
    );

    limb.position.set(x, y, 0);
    return limb;
  },

  move(direction, deltaTime) {
    if (!this.model) return;

    const movement = new THREE.Vector3(
      direction.x || 0,
      0,
      direction.z || 0
    );

    if (movement.lengthSq() > 1) {
      movement.normalize();
    }

    this.model.position.addScaledVector(
      movement,
      this.speed * deltaTime
    );

    if (movement.lengthSq() > 0.001) {
      this.model.rotation.y = Math.atan2(
        movement.x,
        movement.z
      );
    }
  },

  update(deltaTime) {
    if (!this.model) return;

    const moving =
      this.direction.lengthSq() > 0.001;

    if (moving) {
      this.move(this.direction, deltaTime);
    }

    const time = performance.now() * 0.008;

    if (this.leftLeg && this.rightLeg) {
      this.leftLeg.rotation.x = moving
        ? Math.sin(time) * 0.5
        : 0;

      this.rightLeg.rotation.x = moving
        ? Math.sin(time + Math.PI) * 0.5
        : 0;
    }
  },

  setDirection(x, z) {
    this.direction.set(x, 0, z);
  },

  stop() {
    this.direction.set(0, 0, 0);
  },

  jump() {
    console.log("Jump action requested.");
  },

  interact() {
    console.log("Interaction requested.");
  }
};

window.Player = Player;
