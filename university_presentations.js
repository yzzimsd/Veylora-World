class UniversityPresentationsSystem {
    constructor() {
        this.presentations = {};
    }

    createPresentation(data) {
        if (!data || !data.id || !data.title ||
            !data.courseCode || !data.groupId ||
            !data.scheduledDate) {
            return { success: false, message: "Complete all presentation details." };
        }

        if (this.presentations[data.id]) {
            return { success: false, message: "Presentation already exists." };
        }

        const date = new Date(data.scheduledDate);

        if (Number.isNaN(date.getTime())) {
            return { success: false, message: "Invalid presentation date." };
        }

        this.presentations[data.id] = {
            id: data.id,
            title: data.title,
            courseCode: data.courseCode,
            groupId: data.groupId,
            scheduledDate: data.scheduledDate,
            topic: data.topic || "",
            presenters: [],
            questions: [],
            feedback: [],
            evaluations: [],
            status: "Scheduled"
        };

        return { success: true, presentation: this.getPresentation(data.id) };
    }

    getPresentation(id) {
        const item = this.presentations[id];
        return item ? JSON.parse(JSON.stringify(item)) : null;
    }

    addPresenter(presentationId, studentId) {
        const presentation = this.presentations[presentationId];

        if (!presentation || !studentId) {
            return { success: false, message: "Invalid presenter." };
        }

        if (presentation.status !== "Scheduled") {
            return { success: false, message: "Presentation has already started." };
        }

        if (presentation.presenters.includes(studentId)) {
            return { success: false, message: "Student already added." };
        }

        presentation.presenters.push(studentId);

        return { success: true };
    }

    startPresentation(presentationId) {
        const presentation = this.presentations[presentationId];

        if (!presentation || presentation.presenters.length === 0) {
            return { success: false, message: "Add presenters first." };
        }

        if (presentation.status !== "Scheduled") {
            return { success: false, message: "Cannot start presentation." };
        }

        presentation.status = "In Progress";
        presentation.startedAt = new Date().toISOString();

        return { success: true };
    }

    askQuestion(presentationId, studentId, question) {
        const presentation = this.presentations[presentationId];

        if (!presentation || presentation.status !== "In Progress" ||
            !studentId || !question || !question.trim()) {
            return { success: false, message: "Question cannot be submitted." };
        }

        const entry = {
            id: `question_${Date.now()}_${presentation.questions.length}`,
            studentId,
            question: question.trim(),
            askedAt: new Date().toISOString()
        };

        presentation.questions.push(entry);

        return { success: true, question: { ...entry } };
    }

    addFeedback(presentationId, studentId, rating, comment = "") {
        const presentation = this.presentations[presentationId];

        if (!presentation || !studentId ||
            !Number.isInteger(rating) || rating < 1 || rating > 5) {
            return { success: false, message: "Invalid feedback." };
        }

        if (presentation.feedback.some(item => item.studentId === studentId)) {
            return { success: false, message: "Feedback already submitted." };
        }

        const entry = {
            studentId,
            rating,
            comment: String(comment).slice(0, 500),
            submittedAt: new Date().toISOString()
        };

        presentation.feedback.push(entry);

        return { success: true };
    }

    evaluatePresentation(presentationId, instructorId, criteria) {
        const presentation = this.presentations[presentationId];

        if (!presentation || !instructorId ||
            presentation.status !== "In Progress" ||
            !criteria || typeof criteria !== "object") {
            return { success: false, message: "Invalid evaluation." };
        }

        const required = ["content", "organization", "delivery", "visuals"];

        for (const key of required) {
            if (!Number.isFinite(criteria[key]) ||
                criteria[key] < 0 || criteria[key] > 100) {
                return { success: false, message: `Invalid ${key} score.` };
            }
        }

        const total = required.reduce(
            (sum, key) => sum + criteria[key], 0
        );

        const evaluation = {
            instructorId,
            criteria: { ...criteria },
            average: Math.round(total / required.length * 100) / 100,
            evaluatedAt: new Date().toISOString()
        };

        presentation.evaluations.push(evaluation);

        return { success: true, evaluation: { ...evaluation } };
    }

    finishPresentation(presentationId) {
        const presentation = this.presentations[presentationId];

        if (!presentation || presentation.status !== "In Progress") {
            return { success: false, message: "Presentation is not active." };
        }

        presentation.status = "Completed";
        presentation.finishedAt = new Date().toISOString();

        return { success: true };
    }

    getAllPresentations(courseCode = null) {
        return Object.values(this.presentations)
            .filter(item => !courseCode || item.courseCode === courseCode)
            .map(item => this.getPresentation(item.id));
    }
}

window.UniversityPresentationsSystem = UniversityPresentationsSystem;
