class UniversityTimetableSystem {
    constructor() {
        this.timetables = {};
        this.days = [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ];
    }

    createTimetable(studentId) {
        if (!studentId) {
            return { success: false, message: "Student ID required." };
        }

        if (this.timetables[studentId]) {
            return { success: false, message: "Timetable already exists." };
        }

        this.timetables[studentId] = [];

        return { success: true };
    }

    validateTime(time) {
        if (!/^\d{2}:\d{2}$/.test(time)) return false;

        const [hour, minute] = time.split(":").map(Number);

        return hour >= 7 && hour <= 21 && minute >= 0 && minute <= 59;
    }

    toMinutes(time) {
        const [hour, minute] = time.split(":").map(Number);
        return hour * 60 + minute;
    }

    addClass(studentId, classData) {
        const timetable = this.timetables[studentId];

        if (!timetable) {
            return { success: false, message: "Create a timetable first." };
        }

        if (!classData || !classData.courseCode || !classData.courseName ||
            !classData.day || !classData.startTime || !classData.endTime ||
            !classData.room || !classData.instructor) {
            return { success: false, message: "Complete all class details." };
        }

        if (!this.days.includes(classData.day) ||
            !this.validateTime(classData.startTime) ||
            !this.validateTime(classData.endTime) ||
            this.toMinutes(classData.endTime) <= this.toMinutes(classData.startTime)) {
            return { success: false, message: "Invalid class schedule." };
        }

        const newStart = this.toMinutes(classData.startTime);
        const newEnd = this.toMinutes(classData.endTime);

        const conflict = timetable.find(existing => {
            if (existing.day !== classData.day) return false;

            const oldStart = this.toMinutes(existing.startTime);
            const oldEnd = this.toMinutes(existing.endTime);

            return newStart < oldEnd && newEnd > oldStart;
        });

        if (conflict) {
            return {
                success: false,
                message: `Schedule conflict with ${conflict.courseName}.`
            };
        }

        const newClass = {
            id: `class_${Date.now()}_${timetable.length}`,
            courseCode: classData.courseCode,
            courseName: classData.courseName,
            day: classData.day,
            startTime: classData.startTime,
            endTime: classData.endTime,
            room: classData.room,
            instructor: classData.instructor,
            type: classData.type || "Lecture"
        };

        timetable.push(newClass);

        timetable.sort((a, b) => {
            const dayDifference =
                this.days.indexOf(a.day) - this.days.indexOf(b.day);

            return dayDifference ||
                this.toMinutes(a.startTime) - this.toMinutes(b.startTime);
        });

        return { success: true, class: { ...newClass } };
    }

    removeClass(studentId, classId) {
        const timetable = this.timetables[studentId];

        if (!timetable) {
            return { success: false, message: "Timetable not found." };
        }

        const index = timetable.findIndex(item => item.id === classId);

        if (index === -1) {
            return { success: false, message: "Class not found." };
        }

        timetable.splice(index, 1);

        return { success: true };
    }

    getTimetable(studentId) {
        return (this.timetables[studentId] || [])
            .map(item => ({ ...item }));
    }

    getClassesByDay(studentId, day) {
        return this.getTimetable(studentId)
            .filter(item => item.day === day);
    }

    getNextClass(studentId, day, currentTime) {
        if (!this.days.includes(day) || !this.validateTime(currentTime)) {
            return null;
        }

        const currentMinutes = this.toMinutes(currentTime);

        return this.getClassesByDay(studentId, day)
            .filter(item => this.toMinutes(item.startTime) > currentMinutes)
            .sort((a, b) =>
                this.toMinutes(a.startTime) - this.toMinutes(b.startTime)
            )[0] || null;
    }

    getWeeklyOverview(studentId) {
        const timetable = this.getTimetable(studentId);

        return this.days.map(day => ({
            day,
            classes: timetable.filter(item => item.day === day),
            totalClasses: timetable.filter(item => item.day === day).length
        }));
    }

    clearTimetable(studentId) {
        if (!this.timetables[studentId]) return false;

        this.timetables[studentId] = [];

        return true;
    }
}

window.UniversityTimetableSystem = UniversityTimetableSystem;
