class UniversityStudentCouncilSystem {
    constructor() {
        this.councils = {};
        this.proposals = {};
        this.complaints = {};
        this.meetings = {};
        this.announcements = {};
    }

    createCouncil(data) {
        if (!data || !data.id || !data.name || !data.founderId) {
            return { success: false, message: "Complete council details." };
        }

        if (this.councils[data.id]) {
            return { success: false, message: "Council already exists." };
        }

        this.councils[data.id] = {
            id: data.id,
            name: data.name,
            founderId: data.founderId,
            officers: [{
                studentId: data.founderId,
                position: "President"
            }],
            representatives: [],
            status: "Active"
        };

        return { success: true };
    }

    getCouncil(id) {
        const council = this.councils[id];

        return council ? JSON.parse(JSON.stringify(council)) : null;
    }

    isOfficer(council, studentId) {
        return council && council.officers.some(
            officer => officer.studentId === studentId
        );
    }

    appointOfficer(councilId, requesterId, studentId, position) {
        const council = this.councils[councilId];

        const allowed = [
            "President",
            "Vice President",
            "Secretary",
            "Treasurer",
            "Auditor",
            "Public Relations Officer"
        ];

        if (!council || council.founderId !== requesterId ||
            !allowed.includes(position)) {
            return { success: false, message: "Not authorized or invalid position." };
        }

        if (council.officers.some(item => item.studentId === studentId)) {
            return { success: false, message: "Student is already an officer." };
        }

        if (council.officers.some(item => item.position === position)) {
            return { success: false, message: "Position is already occupied." };
        }

        council.officers.push({ studentId, position });

        return { success: true };
    }

    addRepresentative(councilId, requesterId, studentId, className) {
        const council = this.councils[councilId];

        if (!council || !this.isOfficer(council, requesterId) ||
            !studentId || !className) {
            return { success: false, message: "Invalid request or permissions." };
        }

        if (council.representatives.some(item => item.studentId === studentId)) {
            return { success: false, message: "Representative already registered." };
        }

        council.representatives.push({
            studentId,
            className
        });

        return { success: true };
    }

    submitProposal(data) {
        if (!data || !data.id || !data.studentId ||
            !data.title || !data.description) {
            return { success: false, message: "Complete proposal details." };
        }

        if (this.proposals[data.id]) {
            return { success: false, message: "Proposal already exists." };
        }

        this.proposals[data.id] = {
            id: data.id,
            studentId: data.studentId,
            title: data.title,
            description: data.description,
            category: data.category || "Campus Improvement",
            status: "Pending",
            submittedAt: new Date().toISOString(),
            reviewedBy: null
        };

        return { success: true };
    }

    reviewProposal(proposalId, councilId, officerId, decision, notes = "") {
        const proposal = this.proposals[proposalId];
        const council = this.councils[councilId];

        if (!proposal || !this.isOfficer(council, officerId)) {
            return { success: false, message: "Proposal not found or unauthorized." };
        }

        if (!["Approved", "Rejected"].includes(decision)) {
            return { success: false, message: "Invalid decision." };
        }

        if (proposal.status !== "Pending") {
            return { success: false, message: "Proposal already reviewed." };
        }

        proposal.status = decision;
        proposal.reviewedBy = officerId;
        proposal.notes = notes;
        proposal.reviewedAt = new Date().toISOString();

        return { success: true };
    }

    submitComplaint(data) {
        if (!data || !data.id || !data.studentId ||
            !data.category || !data.description) {
            return { success: false, message: "Complete complaint details." };
        }

        if (this.complaints[data.id]) {
            return { success: false, message: "Complaint already exists." };
        }

        this.complaints[data.id] = {
            id: data.id,
            studentId: data.studentId,
            category: data.category,
            description: data.description,
            status: "Received",
            submittedAt: new Date().toISOString()
        };

        return { success: true };
    }

    updateComplaint(complaintId, councilId, officerId, status, response = "") {
        const complaint = this.complaints[complaintId];
        const council = this.councils[councilId];

        const allowed = ["Received", "Under Review", "Resolved", "Closed"];

        if (!complaint || !this.isOfficer(council, officerId) ||
            !allowed.includes(status)) {
            return { success: false, message: "Invalid request." };
        }

        complaint.status = status;
        complaint.response = response;
        complaint.updatedAt = new Date().toISOString();

        return { success: true };
    }

    scheduleMeeting(data) {
        if (!data || !data.id || !data.councilId ||
            !data.title || !data.date) {
            return { success: false, message: "Complete meeting details." };
        }

        if (!this.councils[data.councilId] || this.meetings[data.id]) {
            return { success: false, message: "Invalid council or duplicate meeting." };
        }

        this.meetings[data.id] = {
            id: data.id,
            councilId: data.councilId,
            title: data.title,
            date: data.date,
            agenda: data.agenda || [],
            status: "Scheduled"
        };

        return { success: true };
    }

    createAnnouncement(data) {
        const council = this.councils[data?.councilId];

        if (!council || !this.isOfficer(council, data.officerId) ||
            !data.title || !data.message) {
            return { success: false, message: "Invalid announcement or permissions." };
        }

        const id = `announcement_${Date.now()}`;

        this.announcements[id] = {
            id,
            councilId: data.councilId,
            title: data.title,
            message: data.message,
            createdAt: new Date().toISOString()
        };

        return { success: true, announcement: { ...this.announcements[id] } };
    }

    getStudentProposals(studentId) {
        return Object.values(this.proposals)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getStudentComplaints(studentId) {
        return Object.values(this.complaints)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getAnnouncements(councilId) {
        return Object.values(this.announcements)
            .filter(item => item.councilId === councilId)
            .map(item => ({ ...item }));
    }
}

window.UniversityStudentCouncilSystem = UniversityStudentCouncilSystem;
