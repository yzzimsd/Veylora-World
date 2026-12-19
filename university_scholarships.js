class UniversityScholarshipsSystem {
    constructor() {
        this.scholarships = [
            {
                id: "academic_excellence",
                name: "Academic Excellence Scholarship",
                description: "For students with outstanding academic performance.",
                minimumAverage: 95,
                assistance: 50000,
                type: "Academic"
            },
            {
                id: "university_merit",
                name: "University Merit Scholarship",
                description: "For students with excellent academic standing.",
                minimumAverage: 90,
                assistance: 30000,
                type: "Academic"
            },
            {
                id: "student_assistance",
                name: "Student Financial Assistance",
                description: "Financial support for eligible students.",
                minimumAverage: 75,
                assistance: 15000,
                type: "Financial"
            },
            {
                id: "leadership",
                name: "Student Leadership Scholarship",
                description: "For students who demonstrate leadership and service.",
                minimumAverage: 85,
                assistance: 20000,
                type: "Leadership"
            }
        ];

        this.applications = {};
    }

    getScholarships() {
        return this.scholarships.map(item => ({ ...item }));
    }

    getScholarship(scholarshipId) {
        const scholarship = this.scholarships.find(
            item => item.id === scholarshipId
        );

        return scholarship ? { ...scholarship } : null;
    }

    apply(studentId, scholarshipId, studentData = {}) {
        const scholarship = this.getScholarship(scholarshipId);

        if (!studentId || !scholarship) {
            return { success: false, message: "Invalid application details." };
        }

        if (!this.applications[studentId]) {
            this.applications[studentId] = [];
        }

        const existing = this.applications[studentId].find(
            application => application.scholarshipId === scholarshipId &&
                application.status !== "Rejected"
        );

        if (existing) {
            return { success: false, message: "An application already exists." };
        }

        const average = Number(studentData.average);

        if (!Number.isFinite(average) || average < 0 || average > 100) {
            return { success: false, message: "A valid academic average is required." };
        }

        if (average < scholarship.minimumAverage) {
            return {
                success: false,
                message: "You do not meet the academic requirement."
            };
        }

        const application = {
            id: `application_${Date.now()}`,
            studentId,
            scholarshipId,
            scholarshipName: scholarship.name,
            average,
            status: "Pending",
            assistance: scholarship.assistance,
            appliedAt: new Date().toISOString()
        };

        this.applications[studentId].push(application);

        return {
            success: true,
            message: "Scholarship application submitted.",
            application: { ...application }
        };
    }

    reviewApplication(studentId, applicationId, decision) {
        const applications = this.applications[studentId] || [];

        const application = applications.find(
            item => item.id === applicationId
        );

        if (!application || application.status !== "Pending") {
            return { success: false, message: "Pending application not found." };
        }

        if (!["Approved", "Rejected"].includes(decision)) {
            return { success: false, message: "Invalid review decision." };
        }

        application.status = decision;
        application.reviewedAt = new Date().toISOString();

        return {
            success: true,
            application: { ...application }
        };
    }

    claimScholarship(studentId, applicationId) {
        const applications = this.applications[studentId] || [];

        const application = applications.find(
            item => item.id === applicationId
        );

        if (!application || application.status !== "Approved") {
            return { success: false, message: "Scholarship is not approved." };
        }

        if (application.claimed) {
            return { success: false, message: "Scholarship already claimed." };
        }

        const bank = window.BankSystem;

        if (!bank || typeof bank.receiveIncome !== "function") {
            return { success: false, message: "MyBank is currently unavailable." };
        }

        const result = bank.receiveIncome(
            studentId,
            application.assistance,
            `Scholarship: ${application.scholarshipName}`
        );

        if (result && result.success === false) {
            return { success: false, message: "Scholarship payment failed." };
        }

        application.claimed = true;
        application.claimedAt = new Date().toISOString();

        return {
            success: true,
            amount: application.assistance,
            message: "Scholarship assistance deposited into MyBank."
        };
    }

    getStudentApplications(studentId) {
        return (this.applications[studentId] || [])
            .map(application => ({ ...application }));
    }

    getApplicationStatus(studentId, applicationId) {
        const application = (this.applications[studentId] || []).find(
            item => item.id === applicationId
        );

        return application ? application.status : "Not Found";
    }
}

window.UniversityScholarshipsSystem = UniversityScholarshipsSystem;
