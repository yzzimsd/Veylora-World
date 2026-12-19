/* =====================================
   VEYLORA WORLD
   CAMERA SYSTEM
   Developer: @yzzimsd
===================================== */

const CameraSystem = {
  camera: null,
  target: null,

  mode: "thirdPerson",

  distance: 7,
  height: 4,
  smoothness: 5,

  offset: new THREE.Vector3(0, 4, 7),
  desiredPosition: new THREE.Vector3(),

  init(camera, player) {
    if (!camera || !player) {
      console.error("Camera initialization failed.");
      return;
    }

    this.camera = camera;
    this.target = player;
    this.update(1);
  },

  update(deltaTime) {
    if (!this.camera || !this.target) return;

    const position = this.target.position;

    if (this.mode === "firstPerson") {
      this.desiredPosition.set(
        position.x,
        position.y + 2.3,
        position.z
      );

      this.camera.position.lerp(
        this.desiredPosition,
        Math.min(1, deltaTime * this.smoothness)
      );

      const forward = new THREE.Vector3(0, 0, -1);
      forward.applyQuaternion(this.target.quaternion);

      this.camera.lookAt(
        this.camera.position.clone().add(forward)
      );

      return;
    }

    const angle = this.target.rotation.y;

    const behindX = Math.sin(angle) * this.distance;
    const behindZ = Math.cos(angle) * this.distance;

    this.desiredPosition.set(
      position.x - behindX,
      position.y + this.height,
      position.z - behindZ
    );

    this.camera.position.lerp(
      this.desiredPosition,
      Math.min(1, deltaTime * this.smoothness)
    );

    this.camera.lookAt(
      position.x,
      position.y + 1.5,
      position.z
    );
  },

  setMode(mode) {
    if (mode !== "firstPerson" &&
        mode !== "thirdPerson") return;

    this.mode = mode;
  },

  setDistance(value) {
    this.distance = Math.max(3, Math.min(15, value));
  },

  setHeight(value) {
    this.height = Math.max(2, Math.min(10, value));
  },

  setTarget(player) {
    this.target = player;
  },

  reset() {
    this.mode = "thirdPerson";
    this.distance = 7;
    this.height = 4;
  }
};

window.CameraSystem = CameraSystem;
