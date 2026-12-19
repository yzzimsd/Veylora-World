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
    // The live game loads the actual VRM avatar in index.html.
    // Never construct a primitive stick-figure fallback here.
    if (!scene || typeof THREE === "undefined") {
      console.error("Player requires the main VRM character loader.");
      return null;
    }
    const character = new THREE.Group();
    character.name = "VRM_PLAYER_ROOT";
    character.userData.gender = gender;
    this.model = character;
    this.leftLeg = null;
    this.rightLeg = null;
    scene.add(character);
    console.info("Player root created; actual VRM avatar is handled by index.html.");
    return character;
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
