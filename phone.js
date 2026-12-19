/* =====================================
   VEYLORA WORLD
   MYPHONE SYSTEM
   Developer: @yzzimsd
===================================== */

const PhoneSystem = {
  apps: [
    { id: "bank", name: "MyBank", icon: "💳" },
    { id: "contacts", name: "Contacts", icon: "👥" },
    { id: "messages", name: "Messages", icon: "💬" },
    { id: "calls", name: "Calls", icon: "📞" },
    { id: "camera", name: "Camera", icon: "📷" },
    { id: "gallery", name: "Gallery", icon: "🖼️" },
    { id: "shop", name: "MyShop", icon: "🛍️" },
    { id: "schedule", name: "University", icon: "🎓" },
    { id: "calendar", name: "Calendar", icon: "📅" },
    { id: "map", name: "City Map", icon: "🗺️" },
    { id: "jobs", name: "MyCareer", icon: "💼" },
    { id: "property", name: "Real Estate", icon: "🏠" },
    { id: "settings", name: "Settings", icon: "⚙️" }
  ],

  contacts: [],
  conversations: [],
  callHistory: [],
  notifications: [],
  gallery: [],

  getApps() {
    return this.apps;
  },

  openApp(appId) {
    const app = this.apps.find(
      item => item.id === appId
    );

    if (!app) return false;

    return {
      opened: true,
      app
    };
  },

  addContact(contact) {
    if (!contact || !contact.id || !contact.name) {
      return false;
    }

    if (this.contacts.some(
      item => item.id === contact.id
    )) {
      return false;
    }

    this.contacts.push({
      id: contact.id,
      name: contact.name,
      phoneNumber: contact.phoneNumber || "",
      relationship: contact.relationship || "Contact",
      favorite: false
    });

    return true;
  },

  removeContact(contactId) {
    this.contacts = this.contacts.filter(
      contact => contact.id !== contactId
    );

    return true;
  },

  getContacts() {
    return this.contacts;
  },

  sendMessage(senderId, receiverId, message) {
    if (!senderId || !receiverId || !message?.trim()) {
      return false;
    }

    const conversationId = [senderId, receiverId]
      .sort()
      .join("_");

    let conversation = this.conversations.find(
      item => item.id === conversationId
    );

    if (!conversation) {
      conversation = {
        id: conversationId,
        participants: [senderId, receiverId],
        messages: []
      };

      this.conversations.push(conversation);
    }

    const newMessage = {
      id: crypto.randomUUID(),
      senderId,
      receiverId,
      text: message.trim(),
      sentAt: new Date().toISOString(),
      read: false
    };

    conversation.messages.push(newMessage);

    return newMessage;
  },

  getMessages(conversationId) {
    const conversation = this.conversations.find(
      item => item.id === conversationId
    );

    return conversation ? conversation.messages : [];
  },

  markMessagesRead(conversationId, receiverId) {
    const conversation = this.conversations.find(
      item => item.id === conversationId
    );

    if (!conversation) return false;

    conversation.messages.forEach(message => {
      if (message.receiverId === receiverId) {
        message.read = true;
      }
    });

    return true;
  },

  recordCall(callerId, receiverId, status = "Completed") {
    const call = {
      id: crypto.randomUUID(),
      callerId,
      receiverId,
      status,
      date: new Date().toISOString()
    };

    this.callHistory.push(call);

    return call;
  },

  getCallHistory() {
    return this.callHistory;
  },

  addPhoto(photo) {
    const entry = {
      id: crypto.randomUUID(),
      photo,
      createdAt: new Date().toISOString()
    };

    this.gallery.push(entry);

    return entry;
  },

  deletePhoto(photoId) {
    this.gallery = this.gallery.filter(
      item => item.id !== photoId
    );

    return true;
  },

  getGallery() {
    return this.gallery;
  },

  addNotification(title, message, type = "General") {
    const notification = {
      id: crypto.randomUUID(),
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };

    this.notifications.unshift(notification);

    return notification;
  },

  markNotificationRead(notificationId) {
    const notification = this.notifications.find(
      item => item.id === notificationId
    );

    if (!notification) return false;

    notification.read = true;

    return true;
  },

  getNotifications() {
    return this.notifications;
  },

  getUnreadCount() {
    return this.notifications.filter(
      item => !item.read
    ).length;
  }
};

window.PhoneSystem = PhoneSystem;
