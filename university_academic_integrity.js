class UniversityAcademicIntegritySystem {
    constructor() {
        this.reports = {};
        this.warnings = {};
        this.appeals = {};
        this.rules = [
            "Submit original work.",
            "Give credit to sources and references.",
            "Do not copy another student's work.",
            "Do not impersonate another student.",
            "Follow examination instructions.",
            "Respect group project contributions."
        ];
    }

    getRules() {
        return [...this.rules];
    }

    reportIncident(data) {
        if (!data || !data.id || !data.studentId ||
            !data.reporterId || !data.category ||
            !data.description) {
            return { success: false, message: "Complete incident details." };
        }

        if (this.reports[data.id]) {
            return { success: false, message: "Report already exists." };
        }

        this.reports[data.id] = {
            id: data.id,
            studentId: data.studentId,
            reporterId: data.reporterId,
            category: data.category,
            description: data.description,
            studentExplanation: "",
            status: "Under Review",
            createdAt: new Date().toISOString()
        };

        return { success: true };
    }

    submitExplanation(reportId, studentId, explanation) {
        const report = this.reports[reportId];

        if (!report || report.studentId !== studentId ||
            report.status !== "Under Review" ||
            !explanation?.trim()) {
            return { success: false, message: "Unable to submit explanation." };
        }

        report.studentExplanation = explanation.trim();
        report.explanationSubmittedAt = new Date().toISOString();

        return { success: true };
    }

    reviewReport(reportId, staffId, decision, notes = "") {
        const report = this.reports[reportId];

        const allowed = [
            "No Violation",
            "Warning Issued",
            "Further Review Required"
        ];

        if (!report || !staffId || !allowed.includes(decision) ||
            report.status !== "Under Review") {
            return { success: false, message: "Invalid review." };
        }

        report.status = decision;
        report.reviewedBy = staffId;
        report.reviewNotes = notes;
        report.reviewedAt = new Date().toISOString();

        return { success: true };
    }

    issueWarning(data) {
        if (!data || !data.id || !data.studentId ||
            !data.reportId || !data.reason || !data.staffId) {
            return { success: false, message: "Complete warning details." };
        }

        if (this.warnings[data.id]) {
            return { success: false, message: "Warning already exists." };
        }

        this.warnings[data.id] = {
            id: data.id,
            studentId: data.studentId,
            reportId: data.reportId,
            reason: data.reason,
            issuedBy: data.staffId,
            issuedAt: new Date().toISOString()
        };

        return { success: true };
    }

    submitAppeal(data) {
        if (!data || !data.id || !data.studentId ||
            !data.warningId || !data.reason) {
            return { success: false, message: "Complete appeal details." };
        }

        const warning = this.warnings[data.warningId];

        if (!warning || warning.studentId !== data.studentId) {
            return { success: false, message: "Warning not found." };
        }

        if (this.appeals[data.id]) {
            return { success: false, message: "Appeal already exists." };
        }

        this.appeals[data.id] = {
            id: data.id,
            studentId: data.studentId,
            warningId: data.warningId,
            reason: data.reason,
            status: "Pending",
            submittedAt: new Date().toISOString()
        };

        return { success: true };
    }

    reviewAppeal(appealId, staffId, decision, notes = "") {
        const appeal = this.appeals[appealId];

        if (!appeal || !staffId ||
            !["Accepted", "Rejected"].includes(decision) ||
            appeal.status !== "Pending") {
            return { success: false, message: "Invalid appeal review." };
        }

        appeal.status = decision;
        appeal.reviewedBy = staffId;
        appeal.notes = notes;
        appeal.reviewedAt = new Date().toISOString();

        return { success: true };
    }

    getStudentWarnings(studentId) {
        return Object.values(this.warnings)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getStudentAppeals(studentId) {
        return Object.values(this.appeals)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }
}

window.UniversityAcademicIntegritySystem = UniversityAcademicIntegritySystem;
