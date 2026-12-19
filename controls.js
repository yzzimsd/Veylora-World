/* =====================================
   VEYLORA WORLD
   CONTROL SYSTEM
   Developer: @yzzimsd
===================================== */

const Controls = {
  keys: {},
  joystick: { x: 0, z: 0 },
  active: false,

  init() {
    this.setupKeyboard();
    this.setupJoystick();
    this.setupButtons();

    console.log("VEYLORA controls ready.");
  },

  setupKeyboard() {
    window.addEventListener("keydown", event => {
      this.keys[event.key.toLowerCase()] = true;

      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
          .includes(event.key.toLowerCase())
      ) {
        event.preventDefault();
      }

      if (event.key.toLowerCase() === "j") {
        Player.jump();
      }

      if (event.key.toLowerCase() === "k") {
        Player.kick?.();
      }

      if (event.key.toLowerCase() === "a") {
        Player.interact();
      }
    });

    window.addEventListener("keyup", event => {
      this.keys[event.key.toLowerCase()] = false;
    });
  },

  getKeyboardDirection() {
    let x = 0;
    let z = 0;

    if (this.keys["w"] || this.keys["arrowup"]) z -= 1;
    if (this.keys["s"] || this.keys["arrowdown"]) z += 1;
    if (this.keys["a"] || this.keys["arrowleft"]) x -= 1;
    if (this.keys["d"] || this.keys["arrowright"]) x += 1;

    return { x, z };
  },

  setupJoystick() {
    const stick = document.getElementById("joystick");

    if (!stick) return;

    const update = event => {
      const rect = stick.getBoundingClientRect();

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let x = (event.clientX - centerX) / (rect.width / 2);
      let y = (event.clientY - centerY) / (rect.height / 2);

      const distance = Math.sqrt(x * x + y * y);

      if (distance > 1) {
        x /= distance;
        y /= distance;
      }

      this.joystick.x = x;
      this.joystick.z = y;
    };

    stick.addEventListener("pointerdown", event => {
      this.active = true;
      stick.setPointerCapture(event.pointerId);
      update(event);
    });

    stick.addEventListener("pointermove", event => {
      if (this.active) update(event);
    });

    const stop = () => {
      this.active = false;
      this.joystick.x = 0;
      this.joystick.z = 0;
    };

    stick.addEventListener("pointerup", stop);
    stick.addEventListener("pointercancel", stop);
  },

  setupButtons() {
    document.getElementById("jumpButton")
      ?.addEventListener("click", () => Player.jump());

    document.getElementById("kickButton")
      ?.addEventListener("click", () => Player.kick?.());

    document.getElementById("actionButton")
      ?.addEventListener("click", () => Player.interact());

    document.getElementById("followButton")
      ?.addEventListener("click", () => {
        console.log("Follow action requested.");
      });
  },

  update() {
    const keyboard = this.getKeyboardDirection();

    const x = keyboard.x || this.joystick.x;
    const z = keyboard.z || this.joystick.z;

    Player.setDirection(x, z);
  }
};

window.Controls = Controls;
