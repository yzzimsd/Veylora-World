class UniversityResearchSystem {
    constructor() {
        this.researchProjects = {};
    }

    createResearch(data) {
        if (!data || !data.id || !data.title ||
            !data.courseCode || !data.ownerId || !data.description) {
            return { success: false, message: "Complete all research details." };
        }

        if (this.researchProjects[data.id]) {
            return { success: false, message: "Research project already exists." };
        }

        this.researchProjects[data.id] = {
            id: data.id,
            title: data.title,
            courseCode: data.courseCode,
            description: data.description,
            ownerId: data.ownerId,
            members: [data.ownerId],
            researchQuestion: "",
            objectives: [],
            references: [],
            chapters: [],
            progress: 0,
            status: "Planning",
            finalSubmission: null,
            createdAt: new Date().toISOString()
        };

        return { success: true, research: this.getResearch(data.id) };
    }

    getResearch(id) {
        const project = this.researchProjects[id];

        return project ? JSON.parse(JSON.stringify(project)) : null;
    }

    isMember(project, studentId) {
        return project && project.members.includes(studentId);
    }

    addMember(researchId, requesterId, studentId) {
        const project = this.researchProjects[researchId];

        if (!project || project.ownerId !== requesterId || !studentId) {
            return { success: false, message: "Not authorized or invalid student." };
        }

        if (project.status === "Completed") {
            return { success: false, message: "Research is already completed." };
        }

        if (project.members.includes(studentId)) {
            return { success: false, message: "Student is already a member." };
        }

        project.members.push(studentId);

        return { success: true };
    }

    setResearchQuestion(researchId, studentId, question) {
        const project = this.researchProjects[researchId];

        if (!this.isMember(project, studentId) || !question?.trim()) {
            return { success: false, message: "Invalid research question." };
        }

        project.researchQuestion = question.trim();
        return { success: true };
    }

    addObjective(researchId, studentId, objective) {
        const project = this.researchProjects[researchId];

        if (!this.isMember(project, studentId) || !objective?.trim()) {
            return { success: false, message: "Invalid objective." };
        }

        project.objectives.push({
            id: `objective_${Date.now()}_${project.objectives.length}`,
            description: objective.trim(),
            completed: false
        });

        return { success: true };
    }

    completeObjective(researchId, studentId, objectiveId) {
        const project = this.researchProjects[researchId];

        if (!this.isMember(project, studentId)) {
            return { success: false, message: "Not a research member." };
        }

        const objective = project.objectives.find(
            item => item.id === objectiveId
        );

        if (!objective) {
            return { success: false, message: "Objective not found." };
        }

        objective.completed = true;
        this.updateProgress(project);

        return { success: true };
    }

    addReference(researchId, studentId, reference) {
        const project = this.researchProjects[researchId];

        if (!this.isMember(project, studentId) || !reference?.title) {
            return { success: false, message: "Invalid reference." };
        }

        project.references.push({
            title: reference.title,
            author: reference.author || "Unknown",
            year: reference.year || null,
            url: reference.url || "",
            addedBy: studentId
        });

        return { success: true };
    }

    addChapter(researchId, studentId, chapter) {
        const project = this.researchProjects[researchId];

        if (!this.isMember(project, studentId) ||
            !chapter?.title || !chapter.content?.trim()) {
            return { success: false, message: "Invalid chapter." };
        }

        const existing = project.chapters.find(
            item => item.title === chapter.title
        );

        if (existing) {
            return { success: false, message: "Chapter already exists." };
        }

        project.chapters.push({
            title: chapter.title,
            content: chapter.content,
            submittedBy: studentId,
            submittedAt: new Date().toISOString()
        });

        this.updateProgress(project);

        return { success: true };
    }

    updateProgress(project) {
        const objectiveProgress = project.objectives.length
            ? project.objectives.filter(item => item.completed).length /
              project.objectives.length
            : 0;

        const chapterProgress = Math.min(project.chapters.length / 5, 1);

        project.progress = Math.round(
            (objectiveProgress * 50) + (chapterProgress * 50)
        );
    }

    submitFinalResearch(researchId, studentId, finalPaper) {
        const project = this.researchProjects[researchId];

        if (!this.isMember(project, studentId) ||
            !finalPaper?.trim()) {
            return { success: false, message: "Invalid final submission." };
        }

        if (project.chapters.length < 5) {
            return { success: false, message: "Complete all five chapters first." };
        }

        if (project.status === "Completed") {
            return { success: false, message: "Research already completed." };
        }

        project.finalSubmission = {
            content: finalPaper,
            submittedBy: studentId,
            submittedAt: new Date().toISOString()
        };

        project.status = "Submitted";
        project.progress = 100;

        return { success: true };
    }

    getStudentResearch(studentId) {
        return Object.values(this.researchProjects)
            .filter(project => this.isMember(project, studentId))
            .map(project => this.getResearch(project.id));
    }
}

window.UniversityResearchSystem = UniversityResearchSystem;
