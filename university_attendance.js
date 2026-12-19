class UniversityAttendanceSystem {
    constructor() {
        this.records = {};
        this.sessions = {};
    }

    createSession(sessionId, courseCode, date, startTime) {
        if (!sessionId || !courseCode || !date || !startTime) {
            return { success: false, message: "Session details are required." };
        }

        if (this.sessions[sessionId]) {
            return { success: false, message: "Session already exists." };
        }

        this.sessions[sessionId] = {
            sessionId,
            courseCode,
            date,
            startTime,
            status: "Open",
            createdAt: new Date().toISOString()
        };

        return { success: true, session: { ...this.sessions[sessionId] } };
    }

    markAttendance(studentId, sessionId, arrivalTime) {
        const session = this.sessions[sessionId];

        if (!studentId || !session) {
            return { success: false, message: "Student or session not found." };
        }

        if (session.status !== "Open") {
            return { success: false, message: "Attendance session is closed." };
        }

        if (!/^\d{2}:\d{2}$/.test(arrivalTime)) {
            return { success: false, message: "Invalid arrival time." };
        }

        const [hour, minute] = arrivalTime.split(":").map(Number);

        if (hour > 23 || minute > 59) {
            return { success: false, message: "Invalid arrival time." };
        }

        if (!this.records[studentId]) {
            this.records[studentId] = {};
        }

        if (this.records[studentId][sessionId]) {
            return { success: false, message: "Attendance already recorded." };
        }

        const arrivalMinutes = hour * 60 + minute;
        const [startHour, startMinute] = session.startTime.split(":").map(Number);
        const startMinutes = startHour * 60 + startMinute;

        const status = arrivalMinutes <= startMinutes + 15
            ? "Present"
            : "Late";

        const record = {
            studentId,
            sessionId,
            courseCode: session.courseCode,
            date: session.date,
            arrivalTime,
            status,
            recordedAt: new Date().toISOString()
        };

        this.records[studentId][sessionId] = record;

        return { success: true, record: { ...record } };
    }

    markAbsent(studentId, sessionId) {
        const session = this.sessions[sessionId];

        if (!studentId || !session || session.status !== "Closed") {
            return {
                success: false,
                message: "Close the session before marking absences."
            };
        }

        if (!this.records[studentId]) {
            this.records[studentId] = {};
        }

        if (this.records[studentId][sessionId]) {
            return { success: false, message: "Attendance already recorded." };
        }

        const record = {
            studentId,
            sessionId,
            courseCode: session.courseCode,
            date: session.date,
            arrivalTime: null,
            status: "Absent",
            recordedAt: new Date().toISOString()
        };

        this.records[studentId][sessionId] = record;

        return { success: true, record: { ...record } };
    }

    closeSession(sessionId) {
        const session = this.sessions[sessionId];

        if (!session) {
            return { success: false, message: "Session not found." };
        }

        session.status = "Closed";

        return { success: true };
    }

    getStudentAttendance(studentId, courseCode = null) {
        const studentRecords = Object.values(
            this.records[studentId] || {}
        );

        return studentRecords
            .filter(record =>
                !courseCode || record.courseCode === courseCode
            )
            .map(record => ({ ...record }));
    }

    getAttendanceSummary(studentId, courseCode = null) {
        const records = this.getStudentAttendance(studentId, courseCode);

        const present = records.filter(r => r.status === "Present").length;
        const late = records.filter(r => r.status === "Late").length;
        const absent = records.filter(r => r.status === "Absent").length;

        const total = records.length;

        return {
            total,
            present,
            late,
            absent,
            percentage: total
                ? Number(((present + late) / total * 100).toFixed(2))
                : 0
        };
    }

    getSessions(courseCode = null) {
        return Object.values(this.sessions)
            .filter(session =>
                !courseCode || session.courseCode === courseCode
            )
            .map(session => ({ ...session }));
    }
}

window.UniversityAttendanceSystem = UniversityAttendanceSystem;
