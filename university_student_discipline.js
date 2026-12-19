class UniversityStudentDisciplineSystem {
    constructor() {
        this.records = {};
        this.appeals = {};
    }

    createRecord(data) {
        if (!data || !data.id || !data.studentId ||
            !data.reportedBy || !data.category || !data.description) {
            return { success: false, message: "Complete all report details." };
        }

        if (this.records[data.id]) {
            return { success: false, message: "Record already exists." };
        }

        this.records[data.id] = {
            id: data.id,
            studentId: data.studentId,
            reportedBy: data.reportedBy,
            category: data.category,
            severity: data.severity || "Minor",
            description: data.description,
            studentExplanation: "",
            status: "Under Investigation",
            decision: null,
            createdAt: new Date().toISOString()
        };

        return { success: true, record: this.getRecord(data.id) };
    }

    getRecord(recordId) {
        const record = this.records[recordId];

        return record ? { ...record } : null;
    }

    submitExplanation(recordId, studentId, explanation) {
        const record = this.records[recordId];

        if (!record || record.studentId !== studentId ||
            record.status !== "Under Investigation" ||
            !explanation?.trim()) {
            return { success: false, message: "Unable to submit explanation." };
        }

        record.studentExplanation = explanation.trim();
        record.explanationSubmittedAt = new Date().toISOString();

        return { success: true };
    }

    makeDecision(recordId, authorizedStaffId, decision, notes = "") {
        const record = this.records[recordId];

        const allowed = [
            "No Violation",
            "Verbal Warning",
            "Written Warning",
            "Disciplinary Action"
        ];

        if (!record || !authorizedStaffId || !allowed.includes(decision)) {
            return { success: false, message: "Invalid disciplinary decision." };
        }

        if (record.status !== "Under Investigation") {
            return { success: false, message: "Record already reviewed." };
        }

        record.status = "Resolved";
        record.decision = decision;
        record.reviewedBy = authorizedStaffId;
        record.notes = notes;
        record.resolvedAt = new Date().toISOString();

        return { success: true };
    }

    submitAppeal(recordId, studentId, reason) {
        const record = this.records[recordId];

        if (!record || record.studentId !== studentId ||
            record.status !== "Resolved" ||
            !reason?.trim() ||
            record.decision === "No Violation") {
            return { success: false, message: "Appeal cannot be submitted." };
        }

        const existing = Object.values(this.appeals).find(
            appeal => appeal.recordId === recordId &&
                appeal.status === "Pending"
        );

        if (existing) {
            return { success: false, message: "An appeal is already pending." };
        }

        const id = `appeal_${Date.now()}`;

        this.appeals[id] = {
            id,
            recordId,
            studentId,
            reason: reason.trim(),
            status: "Pending",
            submittedAt: new Date().toISOString()
        };

        return { success: true, appeal: { ...this.appeals[id] } };
    }

    reviewAppeal(appealId, reviewerId, decision, notes = "") {
        const appeal = this.appeals[appealId];

        if (!appeal || !reviewerId ||
            !["Accepted", "Rejected"].includes(decision) ||
            appeal.status !== "Pending") {
            return { success: false, message: "Invalid appeal review." };
        }

        appeal.status = decision;
        appeal.reviewedBy = reviewerId;
        appeal.notes = notes;
        appeal.reviewedAt = new Date().toISOString();

        if (decision === "Accepted") {
            const record = this.records[appeal.recordId];
            record.decision = "Under Appeal";
            record.status = "Reopened";
        }

        return { success: true };
    }

    getStudentRecords(studentId) {
        return Object.values(this.records)
            .filter(record => record.studentId === studentId)
            .map(record => ({ ...record }));
    }

    getStudentAppeals(studentId) {
        return Object.values(this.appeals)
            .filter(appeal => appeal.studentId === studentId)
            .map(appeal => ({ ...appeal }));
    }

    getConductSummary(studentId) {
        const records = this.getStudentRecords(studentId);

        return {
            totalReports: records.length,
            resolved: records.filter(item => item.status === "Resolved").length,
            underInvestigation: records.filter(
                item => item.status === "Under Investigation"
            ).length,
            disciplinaryActions: records.filter(
                item => item.decision === "Disciplinary Action"
            ).length
        };
    }
}

window.UniversityStudentDisciplineSystem = UniversityStudentDisciplineSystem;
