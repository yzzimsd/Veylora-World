/* =====================================
   VEYLORA WORLD
   MULTIPLAYER LOBBY SYSTEM
   Developer: @yzzimsd
===================================== */

const MultiplayerSystem = {
  lobbies: {},
  playerLobby: {},

  createLobby(hostId, options = {}) {
    if (!hostId || this.playerLobby[hostId]) {
      return {
        success: false,
        message: "Player is already in a lobby."
      };
    }

    const lobbyId = "VY-" +
      Math.random().toString(36).substring(2, 8).toUpperCase();

    const lobby = {
      id: lobbyId,
      name: options.name || "Veylora Friends",
      hostId,
      visibility: options.private ? "Private" : "Public",
      maxPlayers: Math.max(
        2,
        Math.min(8, Number(options.maxPlayers) || 8)
      ),
      players: [
        {
          id: hostId,
          ready: false,
          joinedAt: new Date().toISOString()
        }
      ],
      messages: [],
      status: "Waiting",
      createdAt: new Date().toISOString()
    };

    this.lobbies[lobbyId] = lobby;
    this.playerLobby[hostId] = lobbyId;

    return {
      success: true,
      lobby
    };
  },

  joinLobby(playerId, lobbyId) {
    const lobby = this.lobbies[lobbyId];

    if (!lobby || !playerId) {
      return {
        success: false,
        message: "Lobby not found."
      };
    }

    if (this.playerLobby[playerId]) {
      return {
        success: false,
        message: "Player is already in a lobby."
      };
    }

    if (lobby.status !== "Waiting") {
      return {
        success: false,
        message: "Lobby is no longer accepting players."
      };
    }

    if (lobby.players.length >= lobby.maxPlayers) {
      return {
        success: false,
        message: "Lobby is full."
      };
    }

    lobby.players.push({
      id: playerId,
      ready: false,
      joinedAt: new Date().toISOString()
    });

    this.playerLobby[playerId] = lobbyId;

    return {
      success: true,
      lobby
    };
  },

  getPublicLobbies() {
    return Object.values(this.lobbies).filter(
      lobby =>
        lobby.visibility === "Public" &&
        lobby.status === "Waiting"
    );
  },

  getLobby(lobbyId) {
    return this.lobbies[lobbyId] || null;
  },

  getPlayerLobby(playerId) {
    const lobbyId = this.playerLobby[playerId];

    return lobbyId ? this.getLobby(lobbyId) : null;
  },

  setReady(playerId, ready = true) {
    const lobby = this.getPlayerLobby(playerId);

    if (!lobby || lobby.status !== "Waiting") {
      return false;
    }

    const player = lobby.players.find(
      item => item.id === playerId
    );

    if (!player) return false;

    player.ready = Boolean(ready);

    return true;
  },

  startLobby(hostId) {
    const lobby = this.getPlayerLobby(hostId);

    if (!lobby || lobby.hostId !== hostId) {
      return {
        success: false,
        message: "Only the host can start the lobby."
      };
    }

    if (!lobby.players.every(player => player.ready)) {
      return {
        success: false,
        message: "Everyone must be ready first."
      };
    }

    lobby.status = "Starting";

    return {
      success: true,
      lobby
    };
  },

  sendMessage(playerId, message) {
    const lobby = this.getPlayerLobby(playerId);

    if (!lobby || !message || !message.trim()) {
      return false;
    }

    const record = {
      playerId,
      message: message.trim().slice(0, 300),
      date: new Date().toISOString()
    };

    lobby.messages.push(record);

    return record;
  },

  removePlayer(hostId, playerId) {
    const lobby = this.getPlayerLobby(hostId);

    if (!lobby || lobby.hostId !== hostId) {
      return false;
    }

    if (playerId === hostId) return false;

    lobby.players = lobby.players.filter(
      player => player.id !== playerId
    );

    delete this.playerLobby[playerId];

    return true;
  },

  leaveLobby(playerId) {
    const lobby = this.getPlayerLobby(playerId);

    if (!lobby) return false;

    if (lobby.hostId === playerId) {
      lobby.players.forEach(player => {
        delete this.playerLobby[player.id];
      });

      delete this.lobbies[lobby.id];

      return true;
    }

    lobby.players = lobby.players.filter(
      player => player.id !== playerId
    );

    delete this.playerLobby[playerId];

    return true;
  },

  closeLobby(hostId) {
    const lobby = this.getPlayerLobby(hostId);

    if (!lobby || lobby.hostId !== hostId) {
      return false;
    }

    return this.leaveLobby(hostId);
  }
};

window.MultiplayerSystem = MultiplayerSystem;
