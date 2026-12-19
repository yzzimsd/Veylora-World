class UniversityCareerServicesSystem {
    constructor() {
        this.opportunities = {};
        this.applications = {};
        this.workshops = {};
        this.sessions = {};
    }

    addOpportunity(data) {
        if (!data || !data.id || !data.title || !data.company ||
            !data.type || !data.description) {
            return { success: false, message: "Complete opportunity details." };
        }

        if (this.opportunities[data.id]) {
            return { success: false, message: "Opportunity already exists." };
        }

        this.opportunities[data.id] = {
            id: data.id,
            title: data.title,
            company: data.company,
            type: data.type,
            description: data.description,
            requirements: data.requirements || [],
            available: true
        };

        return { success: true };
    }

    getOpportunities(type = null) {
        return Object.values(this.opportunities)
            .filter(item =>
                item.available && (!type || item.type === type)
            )
            .map(item => ({ ...item }));
    }

    applyForOpportunity(data) {
        if (!data || !data.id || !data.studentId ||
            !data.opportunityId || !data.resume) {
            return { success: false, message: "Complete your application." };
        }

        const opportunity = this.opportunities[data.opportunityId];

        if (!opportunity || !opportunity.available) {
            return { success: false, message: "Opportunity unavailable." };
        }

        if (this.applications[data.id]) {
            return { success: false, message: "Application already exists." };
        }

        const duplicate = Object.values(this.applications).some(item =>
            item.studentId === data.studentId &&
            item.opportunityId === data.opportunityId &&
            item.status !== "Withdrawn"
        );

        if (duplicate) {
            return { success: false, message: "You already applied." };
        }

        this.applications[data.id] = {
            id: data.id,
            studentId: data.studentId,
            opportunityId: data.opportunityId,
            resume: data.resume,
            status: "Submitted",
            feedback: "",
            submittedAt: new Date().toISOString()
        };

        return { success: true };
    }

    updateApplication(applicationId, staffId, status, feedback = "") {
        const application = this.applications[applicationId];

        const allowed = [
            "Under Review",
            "Interview",
            "Accepted",
            "Rejected"
        ];

        if (!application || !staffId || !allowed.includes(status)) {
            return { success: false, message: "Invalid application update." };
        }

        application.status = status;
        application.feedback = feedback;
        application.reviewedBy = staffId;
        application.updatedAt = new Date().toISOString();

        return { success: true };
    }

    withdrawApplication(applicationId, studentId) {
        const application = this.applications[applicationId];

        if (!application || application.studentId !== studentId ||
            ["Accepted", "Rejected", "Withdrawn"].includes(application.status)) {
            return { success: false, message: "Cannot withdraw application." };
        }

        application.status = "Withdrawn";

        return { success: true };
    }

    createWorkshop(data) {
        if (!data || !data.id || !data.title ||
            !data.date || !data.location) {
            return { success: false, message: "Complete workshop details." };
        }

        if (this.workshops[data.id]) {
            return { success: false, message: "Workshop already exists." };
        }

        this.workshops[data.id] = {
            id: data.id,
            title: data.title,
            date: data.date,
            location: data.location,
            description: data.description || "",
            participants: [],
            status: "Scheduled"
        };

        return { success: true };
    }

    joinWorkshop(workshopId, studentId) {
        const workshop = this.workshops[workshopId];

        if (!workshop || workshop.status !== "Scheduled" || !studentId) {
            return { success: false, message: "Workshop unavailable." };
        }

        if (workshop.participants.includes(studentId)) {
            return { success: false, message: "Already registered." };
        }

        workshop.participants.push(studentId);

        return { success: true };
    }

    createCareerSession(data) {
        if (!data || !data.id || !data.studentId ||
            !data.type || !data.date || !data.time) {
            return { success: false, message: "Complete session details." };
        }

        if (!["Career Counseling", "Resume Review", "Mock Interview"].includes(data.type)) {
            return { success: false, message: "Invalid session type." };
        }

        if (this.sessions[data.id]) {
            return { success: false, message: "Session already exists." };
        }

        this.sessions[data.id] = {
            id: data.id,
            studentId: data.studentId,
            type: data.type,
            date: data.date,
            time: data.time,
            status: "Requested"
        };

        return { success: true };
    }

    getStudentApplications(studentId) {
        return Object.values(this.applications)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getStudentSessions(studentId) {
        return Object.values(this.sessions)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getWorkshops() {
        return Object.values(this.workshops)
            .map(item => ({ ...item, participants: [...item.participants] }));
    }
}

window.UniversityCareerServicesSystem = UniversityCareerServicesSystem;
