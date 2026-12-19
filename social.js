/* =====================================
   VEYLORA WORLD
   SOCIAL INTERACTION SYSTEM
   Developer: @yzzimsd
===================================== */

const SocialSystem = {
  groups: [],
  invitations: [],
  events: [],

  createGroup(name, leaderId) {
    const leader = NPCSystem.findNPC(leaderId);

    if (!leader || !name.trim()) return null;

    const group = {
      id: crypto.randomUUID(),
      name: name.trim(),
      leaderId,
      members: [leaderId],
      createdAt: new Date().toISOString()
    };

    this.groups.push(group);
    return group;
  },

  joinGroup(groupId, npcId) {
    const group = this.groups.find(
      item => item.id === groupId
    );

    const npc = NPCSystem.findNPC(npcId);

    if (!group || !npc) return false;

    if (!group.members.includes(npcId)) {
      group.members.push(npcId);
    }

    return true;
  },

  leaveGroup(groupId, npcId) {
    const group = this.groups.find(
      item => item.id === groupId
    );

    if (!group) return false;

    if (group.leaderId === npcId) return false;

    group.members = group.members.filter(
      id => id !== npcId
    );

    return true;
  },

  getGroupMembers(groupId) {
    const group = this.groups.find(
      item => item.id === groupId
    );

    if (!group) return [];

    return group.members
      .map(id => NPCSystem.findNPC(id))
      .filter(Boolean);
  },

  sendInvitation(fromId, toId, activity, location) {
    if (!NPCSystem.findNPC(toId)) return null;

    const invitation = {
      id: crypto.randomUUID(),
      fromId,
      toId,
      activity,
      location,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    this.invitations.push(invitation);
    return invitation;
  },

  respondInvitation(invitationId, accepted) {
    const invitation = this.invitations.find(
      item => item.id === invitationId
    );

    if (!invitation || invitation.status !== "pending") {
      return false;
    }

    invitation.status = accepted ? "accepted" : "declined";

    return invitation;
  },

  createEvent(name, location, date) {
    if (!name.trim() || !location) return null;

    const event = {
      id: crypto.randomUUID(),
      name: name.trim(),
      location,
      date,
      attendees: [],
      status: "scheduled"
    };

    this.events.push(event);
    return event;
  },

  attendEvent(eventId, npcId) {
    const event = this.events.find(
      item => item.id === eventId
    );

    if (!event || !NPCSystem.findNPC(npcId)) {
      return false;
    }

    if (!event.attendees.includes(npcId)) {
      event.attendees.push(npcId);
    }

    return true;
  },

  getUpcomingEvents() {
    return this.events.filter(
      event => event.status === "scheduled"
    );
  },

  getInvitations(npcId) {
    return this.invitations.filter(
      invitation => invitation.toId === npcId
    );
  },

  reset() {
    this.groups = [];
    this.invitations = [];
    this.events = [];
  }
};

window.SocialSystem = SocialSystem;
