class UniversityGraduationSystem {
    constructor() {
        this.students = {};
        this.graduationCeremonies = [];
    }

    registerStudent(studentId, name, program) {
        if (!studentId || !name || !program) {
            return { success: false, message: "Student details are required." };
        }

        if (this.students[studentId]) {
            return { success: false, message: "Student already registered." };
        }

        this.students[studentId] = {
            studentId,
            name,
            program,
            completedUnits: 0,
            requiredUnits: 120,
            completedCourses: [],
            failedCourses: [],
            disciplinaryHold: false,
            eligible: false,
            graduated: false,
            diploma: null
        };

        return { success: true };
    }

    updateAcademicProgress(studentId, data = {}) {
        const student = this.students[studentId];

        if (!student) {
            return { success: false, message: "Student not found." };
        }

        if (data.completedUnits !== undefined) {
            if (!Number.isFinite(data.completedUnits) || data.completedUnits < 0) {
                return { success: false, message: "Invalid completed units." };
            }

            student.completedUnits = data.completedUnits;
        }

        if (Array.isArray(data.completedCourses)) {
            student.completedCourses = [...new Set(data.completedCourses)];
        }

        if (Array.isArray(data.failedCourses)) {
            student.failedCourses = [...new Set(data.failedCourses)];
        }

        if (data.disciplinaryHold !== undefined) {
            student.disciplinaryHold = Boolean(data.disciplinaryHold);
        }

        return {
            success: true,
            student: this.getStudent(studentId)
        };
    }

    checkEligibility(studentId) {
        const student = this.students[studentId];

        if (!student) {
            return { eligible: false, message: "Student not found." };
        }

        const requirements = {
            completedUnits: student.completedUnits >= student.requiredUnits,
            noFailedCourses: student.failedCourses.length === 0,
            noDisciplinaryHold: !student.disciplinaryHold,
            notAlreadyGraduated: !student.graduated
        };

        const eligible = Object.values(requirements).every(Boolean);

        student.eligible = eligible;

        return {
            eligible,
            requirements,
            message: eligible
                ? "Student meets the game's graduation requirements."
                : "Some graduation requirements remain incomplete."
        };
    }

    scheduleCeremony(ceremonyId, date, venue) {
        if (!ceremonyId || !date || !venue) {
            return { success: false, message: "Ceremony details are required." };
        }

        if (this.graduationCeremonies.some(item => item.id === ceremonyId)) {
            return { success: false, message: "Ceremony already exists." };
        }

        const ceremony = {
            id: ceremonyId,
            date,
            venue,
            graduates: [],
            status: "Scheduled"
        };

        this.graduationCeremonies.push(ceremony);

        return { success: true, ceremony: { ...ceremony } };
    }

    addGraduateToCeremony(studentId, ceremonyId) {
        const student = this.students[studentId];

        const ceremony = this.graduationCeremonies.find(
            item => item.id === ceremonyId
        );

        if (!student || !ceremony) {
            return { success: false, message: "Student or ceremony not found." };
        }

        const eligibility = this.checkEligibility(studentId);

        if (!eligibility.eligible) {
            return { success: false, message: "Student is not eligible." };
        }

        if (ceremony.graduates.includes(studentId)) {
            return { success: false, message: "Student already registered." };
        }

        ceremony.graduates.push(studentId);

        return { success: true };
    }

    graduateStudent(studentId, ceremonyId) {
        const student = this.students[studentId];

        const ceremony = this.graduationCeremonies.find(
            item => item.id === ceremonyId
        );

        if (!student || !ceremony) {
            return { success: false, message: "Student or ceremony not found." };
        }

        if (!ceremony.graduates.includes(studentId)) {
            return { success: false, message: "Student is not registered for this ceremony." };
        }

        const eligibility = this.checkEligibility(studentId);

        if (!eligibility.eligible) {
            return { success: false, message: "Graduation requirements are incomplete." };
        }

        student.graduated = true;
        student.diploma = {
            studentName: student.name,
            program: student.program,
            university: "Veylora University",
            ceremonyDate: ceremony.date,
            issuedAt: new Date().toISOString()
        };

        return {
            success: true,
            diploma: { ...student.diploma }
        };
    }

    getStudent(studentId) {
        const student = this.students[studentId];

        return student
            ? {
                ...student,
                completedCourses: [...student.completedCourses],
                failedCourses: [...student.failedCourses],
                diploma: student.diploma ? { ...student.diploma } : null
            }
            : null;
    }

    getCeremonies() {
        return this.graduationCeremonies.map(ceremony => ({
            ...ceremony,
            graduates: [...ceremony.graduates]
        }));
    }
}

window.UniversityGraduationSystem = UniversityGraduationSystem;
