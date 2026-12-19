class UniversityCouncilApplicationsSystem {
    constructor() {
        this.applications = {};
        this.positions = [
            "President",
            "Vice President",
            "Secretary",
            "Treasurer",
            "Auditor",
            "Public Relations Officer",
            "Class Representative"
        ];
    }

    submitApplication(data) {
        if (!data || !data.id || !data.studentId ||
            !data.position || !data.introduction ||
            !data.qualifications || !data.reason) {
            return { success: false, message: "Complete all application fields." };
        }

        if (!this.positions.includes(data.position)) {
            return { success: false, message: "Invalid council position." };
        }

        if (this.applications[data.id]) {
            return { success: false, message: "Application ID already exists." };
        }

        const duplicate = Object.values(this.applications).some(application =>
            application.studentId === data.studentId &&
            application.position === data.position &&
            !["Rejected", "Withdrawn"].includes(application.status)
        );

        if (duplicate) {
            return { success: false, message: "You already have an active application for this position." };
        }

        const application = {
            id: data.id,
            studentId: data.studentId,
            position: data.position,
            introduction: data.introduction,
            qualifications: data.qualifications,
            reason: data.reason,
            previousExperience: data.previousExperience || "",
            status: "Under Review",
            interview: null,
            submittedAt: new Date().toISOString()
        };

        this.applications[data.id] = application;

        return { success: true, application: { ...application } };
    }

    getApplication(applicationId) {
        const application = this.applications[applicationId];

        return application ? { ...application } : null;
    }

    getStudentApplications(studentId) {
        return Object.values(this.applications)
            .filter(application => application.studentId === studentId)
            .map(application => ({ ...application }));
    }

    scheduleInterview(applicationId, interviewerId, date, location) {
        const application = this.applications[applicationId];

        if (!application || !interviewerId || !date || !location) {
            return { success: false, message: "Invalid interview details." };
        }

        if (application.status !== "Under Review") {
            return { success: false, message: "Application is not under review." };
        }

        if (Number.isNaN(new Date(date).getTime())) {
            return { success: false, message: "Invalid interview date." };
        }

        application.interview = {
            interviewerId,
            date,
            location,
            status: "Scheduled",
            score: null,
            feedback: ""
        };

        application.status = "Interview Scheduled";

        return { success: true };
    }

    completeInterview(applicationId, interviewerId, score, feedback = "") {
        const application = this.applications[applicationId];

        if (!application || !application.interview ||
            application.interview.interviewerId !== interviewerId ||
            application.interview.status !== "Scheduled") {
            return { success: false, message: "Interview not found or unauthorized." };
        }

        if (!Number.isFinite(score) || score < 0 || score > 100) {
            return { success: false, message: "Interview score must be between 0 and 100." };
        }

        application.interview.status = "Completed";
        application.interview.score = score;
        application.interview.feedback = feedback;
        application.status = score >= 70
            ? "Qualified for Election"
            : "Not Qualified";

        return {
            success: true,
            status: application.status
        };
    }

    reviewApplication(applicationId, reviewerId, decision, notes = "") {
        const application = this.applications[applicationId];

        if (!application || !reviewerId ||
            !["Approved", "Rejected"].includes(decision)) {
            return { success: false, message: "Invalid review." };
        }

        if (!["Under Review", "Interview Scheduled", "Not Qualified"].includes(application.status)) {
            return { success: false, message: "Application cannot be reviewed at this stage." };
        }

        application.status = decision;
        application.reviewedBy = reviewerId;
        application.reviewNotes = notes;
        application.reviewedAt = new Date().toISOString();

        return { success: true };
    }

    withdrawApplication(applicationId, studentId) {
        const application = this.applications[applicationId];

        if (!application || application.studentId !== studentId) {
            return { success: false, message: "Application not found or unauthorized." };
        }

        if (["Approved", "Rejected", "Elected"].includes(application.status)) {
            return { success: false, message: "Application can no longer be withdrawn." };
        }

        application.status = "Withdrawn";

        return { success: true };
    }

    getQualifiedCandidates(position) {
        return Object.values(this.applications)
            .filter(application =>
                application.position === position &&
                ["Qualified for Election", "Approved"].includes(application.status)
            )
            .map(application => ({ ...application }));
    }

    markElected(applicationId, authorizedBy) {
        const application = this.applications[applicationId];

        if (!application || !authorizedBy ||
            !["Qualified for Election", "Approved"].includes(application.status)) {
            return { success: false, message: "Candidate is not eligible." };
        }

        application.status = "Elected";
        application.confirmedBy = authorizedBy;
        application.electedAt = new Date().toISOString();

        return { success: true };
    }
}

window.UniversityCouncilApplicationsSystem = UniversityCouncilApplicationsSystem;
