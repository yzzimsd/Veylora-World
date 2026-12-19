class UniversityGroupProjectsSystem {
    constructor() {
        this.projects = {};
    }

    createProject(data) {
        if (!data || !data.id || !data.title || !data.courseCode ||
            !data.description || !data.deadline || !data.ownerId) {
            return { success: false, message: "Complete all project details." };
        }

        if (this.projects[data.id]) {
            return { success: false, message: "Project already exists." };
        }

        const deadline = new Date(data.deadline);

        if (Number.isNaN(deadline.getTime())) {
            return { success: false, message: "Invalid project deadline." };
        }

        this.projects[data.id] = {
            id: data.id,
            title: data.title,
            courseCode: data.courseCode,
            description: data.description,
            deadline: data.deadline,
            ownerId: data.ownerId,
            members: [{
                studentId: data.ownerId,
                role: "Project Leader"
            }],
            tasks: [],
            status: "Planning",
            createdAt: new Date().toISOString()
        };

        return {
            success: true,
            project: this.getProject(data.id)
        };
    }

    getProject(projectId) {
        const project = this.projects[projectId];

        return project ? JSON.parse(JSON.stringify(project)) : null;
    }

    addMember(projectId, requesterId, studentId, role = "Member") {
        const project = this.projects[projectId];

        if (!project || project.ownerId !== requesterId || !studentId) {
            return { success: false, message: "Not authorized or invalid member." };
        }

        if (project.members.some(member => member.studentId === studentId)) {
            return { success: false, message: "Student is already in the group." };
        }

        project.members.push({ studentId, role });

        return { success: true };
    }

    removeMember(projectId, requesterId, studentId) {
        const project = this.projects[projectId];

        if (!project || project.ownerId !== requesterId) {
            return { success: false, message: "Not authorized." };
        }

        if (studentId === project.ownerId) {
            return { success: false, message: "The project leader cannot be removed." };
        }

        const index = project.members.findIndex(
            member => member.studentId === studentId
        );

        if (index === -1) {
            return { success: false, message: "Member not found." };
        }

        project.members.splice(index, 1);

        return { success: true };
    }

    addTask(projectId, requesterId, title, assignedTo = null) {
        const project = this.projects[projectId];

        if (!project || !title) {
            return { success: false, message: "Invalid task." };
        }

        const isMember = project.members.some(
            member => member.studentId === requesterId
        );

        if (!isMember) {
            return { success: false, message: "You are not in this group." };
        }

        if (assignedTo && !project.members.some(
            member => member.studentId === assignedTo
        )) {
            return { success: false, message: "Assigned student is not a member." };
        }

        const task = {
            id: `task_${Date.now()}_${project.tasks.length}`,
            title,
            assignedTo,
            completed: false,
            createdBy: requesterId
        };

        project.tasks.push(task);

        return { success: true, task: { ...task } };
    }

    completeTask(projectId, studentId, taskId) {
        const project = this.projects[projectId];

        if (!project || !project.members.some(
            member => member.studentId === studentId
        )) {
            return { success: false, message: "Not a project member." };
        }

        const task = project.tasks.find(item => item.id === taskId);

        if (!task) {
            return { success: false, message: "Task not found." };
        }

        if (task.assignedTo && task.assignedTo !== studentId) {
            return { success: false, message: "This task is assigned to another member." };
        }

        task.completed = true;
        task.completedBy = studentId;
        task.completedAt = new Date().toISOString();

        return { success: true };
    }

    updateStatus(projectId, requesterId, status) {
        const project = this.projects[projectId];

        const allowed = ["Planning", "In Progress", "For Review", "Completed"];

        if (!project || project.ownerId !== requesterId || !allowed.includes(status)) {
            return { success: false, message: "Invalid request." };
        }

        project.status = status;

        return { success: true };
    }

    getProjectProgress(projectId) {
        const project = this.projects[projectId];

        if (!project) return null;

        const total = project.tasks.length;
        const completed = project.tasks.filter(task => task.completed).length;

        return {
            totalTasks: total,
            completedTasks: completed,
            percentage: total === 0 ? 0 : Math.round(completed / total * 100)
        };
    }

    getStudentProjects(studentId) {
        return Object.values(this.projects)
            .filter(project =>
                project.members.some(member => member.studentId === studentId)
            )
            .map(project => this.getProject(project.id));
    }
}

window.UniversityGroupProjectsSystem = UniversityGroupProjectsSystem;
