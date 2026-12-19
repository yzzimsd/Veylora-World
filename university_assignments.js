class UniversityAssignmentsSystem {
    constructor() {
        this.assignments = {};
        this.submissions = {};
    }

    createAssignment(data) {
        if (!data || !data.id || !data.courseCode ||
            !data.title || !data.description || !data.dueDate) {
            return { success: false, message: "Complete all assignment details." };
        }

        if (this.assignments[data.id]) {
            return { success: false, message: "Assignment already exists." };
        }

        const assignment = {
            id: data.id,
            courseCode: data.courseCode,
            title: data.title,
            description: data.description,
            type: data.type || "Homework",
            dueDate: data.dueDate,
            maxScore: data.maxScore ?? 100,
            createdAt: new Date().toISOString()
        };

        if (!Number.isFinite(assignment.maxScore) || assignment.maxScore <= 0) {
            return { success: false, message: "Invalid maximum score." };
        }

        this.assignments[data.id] = assignment;
        this.submissions[data.id] = {};

        return { success: true, assignment: { ...assignment } };
    }

    getAssignment(assignmentId) {
        const assignment = this.assignments[assignmentId];
        return assignment ? { ...assignment } : null;
    }

    getAssignments(courseCode = null) {
        return Object.values(this.assignments)
            .filter(item => !courseCode || item.courseCode === courseCode)
            .map(item => ({ ...item }));
    }

    submitAssignment(assignmentId, studentId, content) {
        const assignment = this.assignments[assignmentId];

        if (!assignment || !studentId || !content) {
            return { success: false, message: "Invalid submission." };
        }

        const deadline = new Date(assignment.dueDate);

        if (Number.isNaN(deadline.getTime())) {
            return { success: false, message: "Invalid assignment deadline." };
        }

        if (Date.now() > deadline.getTime()) {
            return { success: false, message: "Submission deadline has passed." };
        }

        const existing = this.submissions[assignmentId][studentId];

        if (existing && existing.status === "Submitted") {
            return { success: false, message: "Assignment already submitted." };
        }

        const submission = {
            assignmentId,
            studentId,
            content,
            status: "Submitted",
            score: null,
            feedback: "",
            submittedAt: new Date().toISOString()
        };

        this.submissions[assignmentId][studentId] = submission;

        return { success: true, submission: { ...submission } };
    }

    gradeSubmission(assignmentId, studentId, score, feedback = "") {
        const assignment = this.assignments[assignmentId];

        const submission = this.submissions[assignmentId]?.[studentId];

        if (!assignment || !submission) {
            return { success: false, message: "Submission not found." };
        }

        if (!Number.isFinite(score) ||
            score < 0 ||
            score > assignment.maxScore) {
            return { success: false, message: "Invalid grade." };
        }

        submission.score = score;
        submission.feedback = feedback;
        submission.status = "Graded";
        submission.gradedAt = new Date().toISOString();

        return { success: true, submission: { ...submission } };
    }

    getStudentSubmission(assignmentId, studentId) {
        const submission = this.submissions[assignmentId]?.[studentId];

        return submission ? { ...submission } : null;
    }

    getStudentAssignments(studentId, courseCode = null) {
        return this.getAssignments(courseCode).map(assignment => ({
            ...assignment,
            submission: this.getStudentSubmission(assignment.id, studentId)
        }));
    }

    getPendingAssignments(studentId) {
        return this.getStudentAssignments(studentId)
            .filter(item => !item.submission);
    }

    getGradedAssignments(studentId) {
        return this.getStudentAssignments(studentId)
            .filter(item =>
                item.submission && item.submission.status === "Graded"
            );
    }

    deleteAssignment(assignmentId) {
        if (!this.assignments[assignmentId]) {
            return { success: false, message: "Assignment not found." };
        }

        delete this.assignments[assignmentId];
        delete this.submissions[assignmentId];

        return { success: true };
    }
}

window.UniversityAssignmentsSystem = UniversityAssignmentsSystem;
