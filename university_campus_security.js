class UniversityCampusSecuritySystem {
    constructor() {
        this.officers = {};
        this.patrols = {};
        this.emergencyRequests = {};
        this.incidents = {};
        this.announcements = [];
    }

    registerOfficer(data) {
        if (!data || !data.id || !data.name || !data.shift) {
            return { success: false, message: "Complete officer details." };
        }

        if (this.officers[data.id]) {
            return { success: false, message: "Officer already registered." };
        }

        this.officers[data.id] = {
            id: data.id,
            name: data.name,
            shift: data.shift,
            available: true
        };

        return { success: true };
    }

    createPatrol(data) {
        if (!data || !data.id || !data.officerId ||
            !Array.isArray(data.locations) || !data.date) {
            return { success: false, message: "Complete patrol details." };
        }

        const officer = this.officers[data.officerId];

        if (!officer || !officer.available || this.patrols[data.id]) {
            return { success: false, message: "Officer unavailable or patrol already exists." };
        }

        this.patrols[data.id] = {
            id: data.id,
            officerId: data.officerId,
            locations: [...data.locations],
            date: data.date,
            status: "Scheduled",
            completedLocations: []
        };

        return { success: true };
    }

    updatePatrol(patrolId, officerId, location) {
        const patrol = this.patrols[patrolId];

        if (!patrol || patrol.officerId !== officerId ||
            patrol.status === "Completed" ||
            !patrol.locations.includes(location)) {
            return { success: false, message: "Invalid patrol update." };
        }

        if (!patrol.completedLocations.includes(location)) {
            patrol.completedLocations.push(location);
        }

        patrol.status = "In Progress";

        if (patrol.completedLocations.length === patrol.locations.length) {
            patrol.status = "Completed";
        }

        return { success: true };
    }

    requestEmergencyAssistance(data) {
        if (!data || !data.id || !data.studentId ||
            !data.location || !data.description) {
            return { success: false, message: "Complete emergency details." };
        }

        if (this.emergencyRequests[data.id]) {
            return { success: false, message: "Request already exists." };
        }

        this.emergencyRequests[data.id] = {
            id: data.id,
            studentId: data.studentId,
            location: data.location,
            description: data.description,
            status: "Pending",
            requestedAt: new Date().toISOString()
        };

        return { success: true };
    }

    updateEmergencyRequest(requestId, officerId, status) {
        const request = this.emergencyRequests[requestId];

        const allowed = [
            "Acknowledged",
            "Assistance Dispatched",
            "Resolved",
            "Cancelled"
        ];

        if (!request || !this.officers[officerId] ||
            !allowed.includes(status)) {
            return { success: false, message: "Invalid emergency update." };
        }

        request.status = status;
        request.assignedOfficer = officerId;
        request.updatedAt = new Date().toISOString();

        return { success: true };
    }

    reportIncident(data) {
        if (!data || !data.id || !data.reporterId ||
            !data.location || !data.description || !data.category) {
            return { success: false, message: "Complete incident details." };
        }

        if (this.incidents[data.id]) {
            return { success: false, message: "Incident already reported." };
        }

        this.incidents[data.id] = {
            id: data.id,
            reporterId: data.reporterId,
            location: data.location,
            category: data.category,
            description: data.description,
            status: "Submitted",
            reportedAt: new Date().toISOString()
        };

        return { success: true };
    }

    updateIncident(incidentId, officerId, status) {
        const incident = this.incidents[incidentId];

        const allowed = [
            "Under Review",
            "Investigating",
            "Resolved",
            "Closed"
        ];

        if (!incident || !this.officers[officerId] ||
            !allowed.includes(status)) {
            return { success: false, message: "Invalid incident update." };
        }

        incident.status = status;
        incident.reviewedBy = officerId;
        incident.updatedAt = new Date().toISOString();

        return { success: true };
    }

    addAnnouncement(data) {
        if (!data || !data.title || !data.message) {
            return { success: false, message: "Complete announcement details." };
        }

        this.announcements.push({
            id: data.id || `safety_${Date.now()}`,
            title: data.title,
            message: data.message,
            createdAt: new Date().toISOString()
        });

        return { success: true };
    }

    getStudentEmergencyRequests(studentId) {
        return Object.values(this.emergencyRequests)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getAnnouncements() {
        return this.announcements.map(item => ({ ...item }));
    }
}

window.UniversityCampusSecuritySystem = UniversityCampusSecuritySystem;
