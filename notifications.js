/* =====================================
   VEYLORA WORLD
   NOTIFICATION SYSTEM
   Developer: @yzzimsd
===================================== */

const NotificationSystem = {
  notifications: {},
  nextId: 1,

  send(playerId, data = {}) {
    if (!playerId || !data.message) {
      return {
        success: false,
        message: "Invalid notification."
      };
    }

    if (!this.notifications[playerId]) {
      this.notifications[playerId] = [];
    }

    const notification = {
      id: this.nextId++,
      title: data.title || "Notification",
      message: String(data.message).slice(0, 300),
      category: data.category || "General",
      senderId: data.senderId || null,
      read: false,
      createdAt: new Date().toISOString()
    };

    this.notifications[playerId].unshift(notification);

    return {
      success: true,
      notification
    };
  },

  getAll(playerId) {
    return [...(this.notifications[playerId] || [])];
  },

  getUnread(playerId) {
    return this.getAll(playerId).filter(
      notification => !notification.read
    );
  },

  getUnreadCount(playerId) {
    return this.getUnread(playerId).length;
  },

  markAsRead(playerId, notificationId) {
    const notification = (
      this.notifications[playerId] || []
    ).find(item => item.id === notificationId);

    if (!notification) return false;

    notification.read = true;
    return true;
  },

  markAllAsRead(playerId) {
    (this.notifications[playerId] || []).forEach(
      notification => {
        notification.read = true;
      }
    );

    return true;
  },

  deleteNotification(playerId, notificationId) {
    const list = this.notifications[playerId];

    if (!list) return false;

    const previousLength = list.length;

    this.notifications[playerId] = list.filter(
      item => item.id !== notificationId
    );

    return list.length !== previousLength;
  },

  clearAll(playerId) {
    this.notifications[playerId] = [];
    return true;
  },

  getByCategory(playerId, category) {
    return this.getAll(playerId).filter(
      notification => notification.category === category
    );
  }
};

window.NotificationSystem = NotificationSystem;
