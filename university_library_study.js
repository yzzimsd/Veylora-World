class UniversityLibraryStudySystem {
    constructor() {
        this.rooms = {};
        this.sessions = {};
        this.studyRecords = {};
        
        this.roomCatalog = [
            { id: "study_01", name: "Quiet Study Room", capacity: 2 },
            { id: "study_02", name: "Group Study Room A", capacity: 6 },
            { id: "study_03", name: "Group Study Room B", capacity: 8 },
            { id: "study_04", name: "Presentation Room", capacity: 12 }
        ];
    }

    reserveRoom(data) {
        if (!data || !data.studentId || !data.roomId ||
            !data.date || !data.startTime || !data.endTime) {
            return { success: false, message: "Complete reservation details." };
        }

        const room = this.roomCatalog.find(item => item.id === data.roomId);

        if (!room) {
            return { success: false, message: "Study room not found." };
        }

        const start = new Date(`${data.date}T${data.startTime}`);
        const end = new Date(`${data.date}T${data.endTime}`);

        if (Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end <= start) {
            return { success: false, message: "Invalid reservation time." };
        }

        const conflict = Object.values(this.rooms).some(reservation => {
            if (reservation.roomId !== data.roomId ||
                reservation.status !== "Confirmed" ||
                reservation.date !== data.date) return false;

            const oldStart = new Date(`${reservation.date}T${reservation.startTime}`);
            const oldEnd = new Date(`${reservation.date}T${reservation.endTime}`);

            return start < oldEnd && end > oldStart;
        });

        if (conflict) {
            return { success: false, message: "Room is already reserved." };
        }

        const reservation = {
            id: `reservation_${Date.now()}`,
            studentId: data.studentId,
            roomId: data.roomId,
            roomName: room.name,
            date: data.date,
            startTime: data.startTime,
            endTime: data.endTime,
            status: "Confirmed"
        };

        this.rooms[reservation.id] = reservation;

        return { success: true, reservation: { ...reservation } };
    }

    cancelReservation(reservationId, studentId) {
        const reservation = this.rooms[reservationId];

        if (!reservation || reservation.studentId !== studentId) {
            return { success: false, message: "Reservation not found or unauthorized." };
        }

        reservation.status = "Cancelled";

        return { success: true };
    }

    createStudySession(data) {
        if (!data || !data.id || !data.title || !data.hostId ||
            !data.date || !data.startTime) {
            return { success: false, message: "Complete session details." };
        }

        if (this.sessions[data.id]) {
            return { success: false, message: "Session already exists." };
        }

        this.sessions[data.id] = {
            id: data.id,
            title: data.title,
            subject: data.subject || "General Study",
            hostId: data.hostId,
            date: data.date,
            startTime: data.startTime,
            participants: [data.hostId],
            maxParticipants: data.maxParticipants || 6,
            status: "Open"
        };

        return { success: true, session: this.getSession(data.id) };
    }

    getSession(sessionId) {
        const session = this.sessions[sessionId];

        return session ? JSON.parse(JSON.stringify(session)) : null;
    }

    joinSession(sessionId, studentId) {
        const session = this.sessions[sessionId];

        if (!session || !studentId || session.status !== "Open") {
            return { success: false, message: "Session unavailable." };
        }

        if (session.participants.includes(studentId)) {
            return { success: false, message: "Already joined." };
        }

        if (session.participants.length >= session.maxParticipants) {
            return { success: false, message: "Study session is full." };
        }

        session.participants.push(studentId);

        return { success: true };
    }

    leaveSession(sessionId, studentId) {
        const session = this.sessions[sessionId];

        if (!session) {
            return { success: false, message: "Session not found." };
        }

        if (session.hostId === studentId) {
            session.status = "Closed";
            return { success: true, message: "Host closed the session." };
        }

        session.participants = session.participants.filter(
            id => id !== studentId
        );

        return { success: true };
    }

    recordStudy(studentId, subject, minutes) {
        if (!studentId || !subject ||
            !Number.isFinite(minutes) || minutes <= 0) {
            return { success: false, message: "Invalid study record." };
        }

        if (!this.studyRecords[studentId]) {
            this.studyRecords[studentId] = [];
        }

        const record = {
            subject,
            minutes,
            date: new Date().toISOString()
        };

        this.studyRecords[studentId].push(record);

        return { success: true, record: { ...record } };
    }

    getStudySummary(studentId) {
        const records = this.studyRecords[studentId] || [];

        const totalMinutes = records.reduce(
            (sum, record) => sum + record.minutes, 0
        );

        return {
            totalSessions: records.length,
            totalMinutes,
            totalHours: Math.round(totalMinutes / 60 * 100) / 100
        };
    }

    getOpenSessions() {
        return Object.values(this.sessions)
            .filter(session => session.status === "Open")
            .map(session => this.getSession(session.id));
    }

    getStudentReservations(studentId) {
        return Object.values(this.rooms)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }
}

window.UniversityLibraryStudySystem = UniversityLibraryStudySystem;
