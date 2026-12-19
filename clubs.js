/* =====================================
   VEYLORA WORLD
   UNIVERSITY CLUBS SYSTEM
   Developer: @yzzimsd
===================================== */

const ClubSystem = {
  clubs: [
    {
      id: "CLUB001",
      name: "Music Club",
      category: "Arts",
      description: "Explore music, singing and instruments.",
      members: [],
      officers: [],
      events: []
    },
    {
      id: "CLUB002",
      name: "Dance Society",
      category: "Arts",
      description: "Learn choreography and perform together.",
      members: [],
      officers: [],
      events: []
    },
    {
      id: "CLUB003",
      name: "Sports Club",
      category: "Sports",
      description: "Participate in sports and competitions.",
      members: [],
      officers: [],
      events: []
    },
    {
      id: "CLUB004",
      name: "Technology Club",
      category: "Academic",
      description: "Explore programming, computers and technology.",
      members: [],
      officers: [],
      events: []
    },
    {
      id: "CLUB005",
      name: "Photography Club",
      category: "Arts",
      description: "Practice photography and creative editing.",
      members: [],
      officers: [],
      events: []
    },
    {
      id: "CLUB006",
      name: "Volunteer Organization",
      category: "Community",
      description: "Help organize community activities and projects.",
      members: [],
      officers: [],
      events: []
    },
    {
      id: "CLUB007",
      name: "Drama Club",
      category: "Arts",
      description: "Practice acting and participate in performances.",
      members: [],
      officers: [],
      events: []
    },
    {
      id: "CLUB008",
      name: "Student Publication",
      category: "Academic",
      description: "Write articles, report campus news and create publications.",
      members: [],
      officers: [],
      events: []
    }
  ],

  applications: [],

  getClubs() {
    return this.clubs;
  },

  findClub(clubId) {
    return this.clubs.find(
      club => club.id === clubId
    ) || null;
  },

  apply(clubId, student) {
    const club = this.findClub(clubId);

    if (!club || !student || !student.id) {
      return false;
    }

    if (club.members.some(
      member => member.id === student.id
    )) {
      return false;
    }

    const alreadyApplied = this.applications.some(
      application =>
        application.clubId === clubId &&
        application.studentId === student.id &&
        application.status === "Pending"
    );

    if (alreadyApplied) return false;

    const application = {
      id: crypto.randomUUID(),
      clubId,
      studentId: student.id,
      studentName: student.name,
      status: "Pending",
      appliedAt: new Date().toISOString()
    };

    this.applications.push(application);

    return application;
  },

  reviewApplication(applicationId, approved) {
    const application = this.applications.find(
      item => item.id === applicationId
    );

    if (!application || application.status !== "Pending") {
      return false;
    }

    const club = this.findClub(application.clubId);

    if (!club) return false;

    application.status = approved
      ? "Approved"
      : "Rejected";

    if (approved) {
      club.members.push({
        id: application.studentId,
        name: application.studentName,
        role: "Member",
        joinedAt: new Date().toISOString()
      });
    }

    return application;
  },

  leaveClub(clubId, studentId) {
    const club = this.findClub(clubId);

    if (!club) return false;

    club.members = club.members.filter(
      member => member.id !== studentId
    );

    club.officers = club.officers.filter(
      officer => officer.id !== studentId
    );

    return true;
  },

  appointOfficer(clubId, studentId, position) {
    const club = this.findClub(clubId);

    if (!club) return false;

    const member = club.members.find(
      item => item.id === studentId
    );

    if (!member) return false;

    club.officers = club.officers.filter(
      officer => officer.id !== studentId
    );

    member.role = position;

    club.officers.push({
      id: studentId,
      name: member.name,
      position
    });

    return true;
  },

  createEvent(clubId, eventData) {
    const club = this.findClub(clubId);

    if (!club || !eventData || !eventData.title) {
      return false;
    }

    const event = {
      id: crypto.randomUUID(),
      title: eventData.title,
      description: eventData.description || "",
      date: eventData.date || null,
      location: eventData.location || "Campus",
      attendees: []
    };

    club.events.push(event);

    return event;
  },

  attendEvent(clubId, eventId, studentId) {
    const club = this.findClub(clubId);

    if (!club) return false;

    const event = club.events.find(
      item => item.id === eventId
    );

    if (!event) return false;

    if (!event.attendees.includes(studentId)) {
      event.attendees.push(studentId);
    }

    return true;
  },

  getStudentClubs(studentId) {
    return this.clubs.filter(
      club => club.members.some(
        member => member.id === studentId
      )
    );
  },

  getApplications(studentId) {
    return this.applications.filter(
      application => application.studentId === studentId
    );
  }
};

window.ClubSystem = ClubSystem;
