class SaveMenu {
  constructor(saveSystem) {
    this.saves = saveSystem;
    this.overlay = null;
    this.selectedSlot = null;
  }

  create() {
    if (this.overlay) return;

    this.overlay = document.createElement("div");
    this.overlay.id = "saveMenu";
    this.overlay.innerHTML = `
      <style>
        #saveMenu {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: none;
          align-items: center;
          justify-content: center;
          background: rgba(20, 12, 35, .94);
          color: white;
          font-family: Arial, sans-serif;
          padding: 20px;
          overflow-y: auto;
        }
        #saveMenu .save-panel {
          width: min(650px, 100%);
          background: linear-gradient(145deg,#49345f,#29203e);
          border: 1px solid #c9a6dc;
          border-radius: 20px;
          padding: 24px;
          text-align: center;
        }
        #saveMenu h2 {
          color: #f4d9ff;
          margin-bottom: 8px;
        }
        #saveMenu .save-subtitle {
          color: #ddcce8;
          margin-bottom: 20px;
        }
        #saveMenu .save-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: center;
          margin-bottom: 20px;
        }
        #saveMenu button {
          border: 0;
          border-radius: 12px;
          padding: 12px 18px;
          background: #d9b5e9;
          color: #291b38;
          font-weight: bold;
          cursor: pointer;
        }
        #saveMenu button:disabled {
          opacity: .45;
          cursor: not-allowed;
        }
        #saveMenu .save-slots {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 10px;
        }
        #saveMenu .save-slot {
          min-height: 95px;
          background: rgba(255,255,255,.09);
          border: 1px solid rgba(255,255,255,.2);
          color: white;
          text-align: left;
        }
        #saveMenu .save-slot.selected {
          border: 2px solid #f4d9ff;
          background: rgba(217,181,233,.2);
        }
        #saveMenu .slot-details {
          display: block;
          font-size: 12px;
          font-weight: normal;
          margin-top: 7px;
          color: #e4d5ed;
        }
        #saveMenu .save-footer {
          margin-top: 18px;
        }
        @media(max-width:480px) {
          #saveMenu .save-slots {
            grid-template-columns: 1fr;
          }
        }
      </style>

      <div class="save-panel">
        <h2>VEYLORA WORLD</h2>
        <p class="save-subtitle">Your journey, your memories.</p>

        <div class="save-actions">
          <button id="continueSave">Continue</button>
          <button id="newSave">New Game</button>
        </div>

        <h3>Load Game</h3>
        <p class="save-subtitle">Choose a save slot.</p>

        <div class="save-slots" id="saveSlots"></div>

        <div class="save-footer">
          <button id="confirmLoad" disabled>Load Selected Game</button>
          <button id="closeSaveMenu">Back</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.overlay);

    this.overlay.querySelector("#continueSave").onclick =
      () => this.continueGame();

    this.overlay.querySelector("#newSave").onclick =
      () => this.newGame();

    this.overlay.querySelector("#confirmLoad").onclick =
      () => this.loadSelected();

    this.overlay.querySelector("#closeSaveMenu").onclick =
      () => this.hide();

    this.refreshSlots();
  }

  show() {
    this.create();
    this.overlay.style.display = "flex";
    this.refreshSlots();
  }

  hide() {
    if (this.overlay) {
      this.overlay.style.display = "none";
    }
  }

  refreshSlots() {
    if (!this.overlay) return;

    const container = this.overlay.querySelector("#saveSlots");
    const confirmButton = this.overlay.querySelector("#confirmLoad");
    const continueButton = this.overlay.querySelector("#continueSave");

    container.innerHTML = "";
    this.selectedSlot = null;
    confirmButton.disabled = true;

    const slots = this.saves.getSlots();

    const hasSave = slots.some(slot => slot && slot.occupied);
    continueButton.disabled = !hasSave;

    slots.forEach((slot, index) => {
      const button = document.createElement("button");
      button.className = "save-slot";

      const saved = slot && slot.occupied;

      if (saved) {
        const name = slot.playerName || "Player";
        const location = slot.location || "Unknown location";
        const date = slot.updatedAt
          ? new Date(slot.updatedAt).toLocaleString()
          : "Date unavailable";

        button.innerHTML = `
          Slot ${index + 1}
          <span class="slot-details">
            ${this.escapeHTML(name)}<br>
            ${this.escapeHTML(location)}<br>
            ${this.escapeHTML(date)}
          </span>
        `;
      } else {
        button.innerHTML = `
          Slot ${index + 1}
          <span class="slot-details">Empty Slot</span>
        `;
      }

      button.onclick = () => {
        if (!saved) return;

        this.selectedSlot = index + 1;

        container.querySelectorAll(".save-slot")
          .forEach(item => item.classList.remove("selected"));

        button.classList.add("selected");
        confirmButton.disabled = false;
      };

      container.appendChild(button);
    });
  }

  continueGame() {
    const result = this.saves.continueGame();

    if (!result || !result.success) {
      alert("No saved game found.");
      return;
    }

    this.hide();
    window.dispatchEvent(new CustomEvent("veylora:load-game", {
      detail: { slot: result.slot, data: result.data }
    }));
  }

  loadSelected() {
    if (!this.selectedSlot) return;

    const result = this.saves.loadSlot(this.selectedSlot);

    if (!result || !result.success) {
      alert("This save slot is empty.");
      this.refreshSlots();
      return;
    }

    this.hide();
    window.dispatchEvent(new CustomEvent("veylora:load-game", {
      detail: {
        slot: this.selectedSlot,
        data: result
      }
    }));
  }

  newGame() {
    const confirmed = confirm(
      "Start a new journey? Your existing save slots will remain unchanged."
    );

    if (!confirmed) return;

    this.hide();
    window.dispatchEvent(new CustomEvent("veylora:new-game"));
  }

  escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }
}

window.SaveMenu = SaveMenu;
