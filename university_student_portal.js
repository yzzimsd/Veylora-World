class UniversityStudentPortalSystem {
    constructor() {
        this.students = {};
        this.announcements = [];
    }

    registerStudent(studentId, name, program, yearLevel = 1) {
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
            yearLevel,
            semester: 1,
            courses: [],
            grades: [],
            schedule: [],
            attendance: [],
            notifications: []
        };

        return { success: true };
    }

    getStudent(studentId) {
        const student = this.students[studentId];

        return student ? {
            ...student,
            courses: [...student.courses],
            grades: [...student.grades],
            schedule: [...student.schedule],
            attendance: [...student.attendance],
            notifications: [...student.notifications]
        } : null;
    }

    addCourse(studentId, course) {
        const student = this.students[studentId];

        if (!student || !course || !course.code || !course.name) {
            return { success: false, message: "Invalid course details." };
        }

        if (student.courses.some(item => item.code === course.code)) {
            return { success: false, message: "Course already enrolled." };
        }

        student.courses.push({
            code: course.code,
            name: course.name,
            units: course.units ?? 3,
            instructor: course.instructor ?? "TBA"
        });

        return { success: true };
    }

    addGrade(studentId, courseCode, assessment, score, maxScore) {
        const student = this.students[studentId];

        if (!student) {
            return { success: false, message: "Student not found." };
        }

        const course = student.courses.find(
            item => item.code === courseCode
        );

        if (!course || !assessment ||
            !Number.isFinite(score) ||
            !Number.isFinite(maxScore) ||
            maxScore <= 0 ||
            score < 0 ||
            score > maxScore) {
            return { success: false, message: "Invalid grade details." };
        }

        const percentage = Number((score / maxScore * 100).toFixed(2));

        student.grades.push({
            courseCode,
            assessment,
            score,
            maxScore,
            percentage,
            recordedAt: new Date().toISOString()
        });

        return { success: true, percentage };
    }

    setSchedule(studentId, schedule) {
        const student = this.students[studentId];

        if (!student || !Array.isArray(schedule)) {
            return { success: false, message: "Invalid schedule." };
        }

        student.schedule = schedule.map(item => ({ ...item }));

        return { success: true };
    }

    recordAttendance(studentId, courseCode, date, status) {
        const student = this.students[studentId];

        const validStatuses = ["Present", "Late", "Absent", "Excused"];

        if (!student || !student.courses.some(c => c.code === courseCode)) {
            return { success: false, message: "Student or course not found." };
        }

        if (!validStatuses.includes(status)) {
            return { success: false, message: "Invalid attendance status." };
        }

        student.attendance.push({
            courseCode,
            date,
            status,
            recordedAt: new Date().toISOString()
        });

        return { success: true };
    }

    getGrades(studentId) {
        const student = this.students[studentId];
        return student ? [...student.grades] : [];
    }

    getAverageGrade(studentId) {
        const grades = this.getGrades(studentId);

        if (!grades.length) return null;

        const average = grades.reduce(
            (sum, grade) => sum + grade.percentage, 0
        ) / grades.length;

        return Number(average.toFixed(2));
    }

    getSchedule(studentId, day = null) {
        const student = this.students[studentId];

        if (!student) return [];

        return student.schedule
            .filter(item => !day || item.day === day)
            .map(item => ({ ...item }));
    }

    getAttendanceSummary(studentId, courseCode = null) {
        const student = this.students[studentId];

        if (!student) return null;

        const records = student.attendance.filter(
            item => !courseCode || item.courseCode === courseCode
        );

        const present = records.filter(
            item => item.status === "Present"
        ).length;

        const late = records.filter(
            item => item.status === "Late"
        ).length;

        const absent = records.filter(
            item => item.status === "Absent"
        ).length;

        return {
            total: records.length,
            present,
            late,
            absent
        };
    }

    postAnnouncement(title, message, category = "General") {
        if (!title || !message) {
            return { success: false, message: "Announcement details required." };
        }

        const announcement = {
            id: `announcement_${Date.now()}`,
            title,
            message,
            category,
            date: new Date().toISOString()
        };

        this.announcements.unshift(announcement);

        return { success: true, announcement };
    }

    getAnnouncements(category = null) {
        return this.announcements
            .filter(item => !category || item.category === category)
            .map(item => ({ ...item }));
    }

    addNotification(studentId, message) {
        const student = this.students[studentId];

        if (!student || !message) {
            return { success: false, message: "Invalid notification." };
        }

        student.notifications.push({
            message,
            read: false,
            createdAt: new Date().toISOString()
        });

        return { success: true };
    }

    getNotifications(studentId) {
        const student = this.students[studentId];

        return student ? [...student.notifications] : [];
    }

    markNotificationsRead(studentId) {
        const student = this.students[studentId];

        if (!student) return false;

        student.notifications.forEach(item => {
            item.read = true;
        });

        return true;
    }
}

window.UniversityStudentPortalSystem = UniversityStudentPortalSystem;
