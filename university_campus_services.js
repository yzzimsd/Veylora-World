class UniversityCampusServicesSystem {
    constructor() {
        this.requests = {};
        this.lostItems = {};
        this.serviceTypes = [
            "Student ID Replacement",
            "Certificate of Enrollment",
            "Transcript of Records",
            "Enrollment Assistance",
            "Campus Maintenance",
            "Dormitory Maintenance",
            "Lost and Found"
        ];
    }

    createRequest(data) {
        if (!data || !data.id || !data.studentId ||
            !data.type || !data.description) {
            return { success: false, message: "Complete all request details." };
        }

        if (!this.serviceTypes.includes(data.type)) {
            return { success: false, message: "Invalid service type." };
        }

        if (this.requests[data.id]) {
            return { success: false, message: "Request already exists." };
        }

        this.requests[data.id] = {
            id: data.id,
            studentId: data.studentId,
            type: data.type,
            description: data.description,
            status: "Submitted",
            response: "",
            submittedAt: new Date().toISOString()
        };

        return { success: true, request: { ...this.requests[data.id] } };
    }

    getRequest(requestId) {
        const request = this.requests[requestId];
        return request ? { ...request } : null;
    }

    updateRequest(requestId, staffId, status, response = "") {
        const request = this.requests[requestId];

        const allowed = [
            "Submitted",
            "Under Review",
            "Processing",
            "Ready for Collection",
            "Completed",
            "Rejected"
        ];

        if (!request || !staffId || !allowed.includes(status)) {
            return { success: false, message: "Invalid request update." };
        }

        request.status = status;
        request.response = response;
        request.updatedBy = staffId;
        request.updatedAt = new Date().toISOString();

        return { success: true };
    }

    submitLostItem(data) {
        if (!data || !data.id || !data.reporterId ||
            !data.itemName || !data.location || !data.date) {
            return { success: false, message: "Complete lost item details." };
        }

        if (this.lostItems[data.id]) {
            return { success: false, message: "Report already exists." };
        }

        this.lostItems[data.id] = {
            id: data.id,
            reporterId: data.reporterId,
            itemName: data.itemName,
            description: data.description || "",
            location: data.location,
            date: data.date,
            status: "Reported",
            claimedBy: null,
            createdAt: new Date().toISOString()
        };

        return { success: true };
    }

    reportFoundItem(data) {
        if (!data || !data.id || !data.reporterId ||
            !data.itemName || !data.location) {
            return { success: false, message: "Complete found item details." };
        }

        if (this.lostItems[data.id]) {
            return { success: false, message: "Report already exists." };
        }

        this.lostItems[data.id] = {
            id: data.id,
            reporterId: data.reporterId,
            itemName: data.itemName,
            description: data.description || "",
            location: data.location,
            date: data.date || new Date().toISOString(),
            status: "Found",
            claimedBy: null,
            createdAt: new Date().toISOString()
        };

        return { success: true };
    }

    claimFoundItem(itemId, studentId) {
        const item = this.lostItems[itemId];

        if (!item || item.status !== "Found" || !studentId) {
            return { success: false, message: "Item cannot be claimed." };
        }

        item.status = "Claim Pending Verification";
        item.claimedBy = studentId;

        return {
            success: true,
            message: "Visit the Lost and Found Office to verify ownership."
        };
    }

    verifyClaim(itemId, staffId, approved) {
        const item = this.lostItems[itemId];

        if (!item || item.status !== "Claim Pending Verification" || !staffId) {
            return { success: false, message: "No pending claim found." };
        }

        item.status = approved ? "Returned to Owner" : "Found";
        item.verifiedBy = staffId;

        if (!approved) {
            item.claimedBy = null;
        }

        return { success: true };
    }

    getStudentRequests(studentId) {
        return Object.values(this.requests)
            .filter(request => request.studentId === studentId)
            .map(request => ({ ...request }));
    }

    getLostAndFoundItems() {
        return Object.values(this.lostItems)
            .filter(item =>
                ["Found", "Claim Pending Verification"].includes(item.status)
            )
            .map(item => ({ ...item }));
    }
}

window.UniversityCampusServicesSystem = UniversityCampusServicesSystem;
