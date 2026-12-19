/* =====================================
   VEYLORA WORLD
   PLAYER SAFETY & PRIVACY SYSTEM
   Developer: @yzzimsd
===================================== */

const SecuritySystem = {
  blockedPlayers: {},
  mutedPlayers: {},
  reports: [],

  settings: {
    profileVisibility: "Everyone",
    friendRequests: "Everyone",
    messagePermission: "Friends"
  },

  blockPlayer(playerId, targetId) {
    if (!playerId || !targetId || playerId === targetId) {
      return false;
    }

    if (!this.blockedPlayers[playerId]) {
      this.blockedPlayers[playerId] = [];
    }

    if (!this.blockedPlayers[playerId].includes(targetId)) {
      this.blockedPlayers[playerId].push(targetId);
    }

    return true;
  },

  unblockPlayer(playerId, targetId) {
    const list = this.blockedPlayers[playerId];

    if (!list) return false;

    this.blockedPlayers[playerId] =
      list.filter(id => id !== targetId);

    return true;
  },

  isBlocked(playerId, targetId) {
    return (this.blockedPlayers[playerId] || [])
      .includes(targetId);
  },

  mutePlayer(playerId, targetId) {
    if (!playerId || !targetId || playerId === targetId) {
      return false;
    }

    if (!this.mutedPlayers[playerId]) {
      this.mutedPlayers[playerId] = [];
    }

    if (!this.mutedPlayers[playerId].includes(targetId)) {
      this.mutedPlayers[playerId].push(targetId);
    }

    return true;
  },

  unmutePlayer(playerId, targetId) {
    const list = this.mutedPlayers[playerId];

    if (!list) return false;

    this.mutedPlayers[playerId] =
      list.filter(id => id !== targetId);

    return true;
  },

  reportPlayer(playerId, targetId, reason, details = "") {
    const allowedReasons = [
      "Harassment",
      "Bullying",
      "Inappropriate Content",
      "Impersonation",
      "Scam or Fraud",
      "Other"
    ];

    if (
      !playerId ||
      !targetId ||
      playerId === targetId ||
      !allowedReasons.includes(reason)
    ) {
      return {
        success: false,
        message: "Invalid report."
      };
    }

    const report = {
      id: "REPORT-" + Date.now(),
      reporterId: playerId,
      reportedPlayerId: targetId,
      reason,
      details: String(details).slice(0, 500),
      status: "Pending Review",
      createdAt: new Date().toISOString()
    };

    this.reports.push(report);

    return {
      success: true,
      message: "Report submitted for review.",
      report
    };
  },

  updateSettings(newSettings = {}) {
    const validOptions = {
      profileVisibility: ["Everyone", "Friends", "Private"],
      friendRequests: ["Everyone", "Friends of Friends", "Nobody"],
      messagePermission: ["Everyone", "Friends", "Nobody"]
    };

    for (const key of Object.keys(validOptions)) {
      if (
        validOptions[key].includes(newSettings[key])
      ) {
        this.settings[key] = newSettings[key];
      }
    }

    return { ...this.settings };
  },

  canViewProfile(viewerId, ownerId, areFriends = false) {
    if (viewerId === ownerId) return true;

    if (this.isBlocked(ownerId, viewerId)) return false;

    if (this.settings.profileVisibility === "Private") {
      return false;
    }

    if (
      this.settings.profileVisibility === "Friends"
    ) {
      return areFriends;
    }

    return true;
  },

  canSendMessage(senderId, receiverId, areFriends = false) {
    if (
      this.isBlocked(receiverId, senderId) ||
      this.isBlocked(senderId, receiverId)
    ) {
      return false;
    }

    if (this.settings.messagePermission === "Nobody") {
      return false;
    }

    if (this.settings.messagePermission === "Friends") {
      return areFriends;
    }

    return true;
  },

  getReports() {
    return [...this.reports];
  }
};

window.SecuritySystem = SecuritySystem;
