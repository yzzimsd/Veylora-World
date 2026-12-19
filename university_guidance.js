class UniversityGuidanceSystem {
    constructor() {
        this.counselors = {};
        this.appointments = {};
        this.sessions = {};
    }

    registerCounselor(data) {
        if (!data || !data.id || !data.name || !data.specialty) {
            return { success: false, message: "Complete counselor details." };
        }

        if (this.counselors[data.id]) {
            return { success: false, message: "Counselor already registered." };
        }

        this.counselors[data.id] = {
            id: data.id,
            name: data.name,
            specialty: data.specialty,
            available: true
        };

        return { success: true };
    }

    getCounselors() {
        return Object.values(this.counselors)
            .filter(item => item.available)
            .map(item => ({ ...item }));
    }

    bookAppointment(data) {
        if (!data || !data.id || !data.studentId ||
            !data.counselorId || !data.date || !data.time ||
            !data.reason) {
            return { success: false, message: "Complete appointment details." };
        }

        if (this.appointments[data.id]) {
            return { success: false, message: "Appointment already exists." };
        }

        const counselor = this.counselors[data.counselorId];

        if (!counselor || !counselor.available) {
            return { success: false, message: "Counselor unavailable." };
        }

        const appointmentDate = new Date(`${data.date}T${data.time}`);

        if (Number.isNaN(appointmentDate.getTime()) ||
            appointmentDate.getTime() <= Date.now()) {
            return { success: false, message: "Choose a future appointment time." };
        }

        const conflict = Object.values(this.appointments).some(item =>
            item.counselorId === data.counselorId &&
            item.date === data.date &&
            item.time === data.time &&
            item.status === "Confirmed"
        );

        if (conflict) {
            return { success: false, message: "That appointment time is already booked." };
        }

        this.appointments[data.id] = {
            id: data.id,
            studentId: data.studentId,
            counselorId: data.counselorId,
            date: data.date,
            time: data.time,
            reason: data.reason,
            status: "Confirmed",
            createdAt: new Date().toISOString()
        };

        return { success: true, appointment: { ...this.appointments[data.id] } };
    }

    cancelAppointment(appointmentId, studentId) {
        const appointment = this.appointments[appointmentId];

        if (!appointment || appointment.studentId !== studentId ||
            appointment.status !== "Confirmed") {
            return { success: false, message: "Cannot cancel appointment." };
        }

        appointment.status = "Cancelled";

        return { success: true };
    }

    startSession(appointmentId, counselorId) {
        const appointment = this.appointments[appointmentId];

        if (!appointment || appointment.counselorId !== counselorId ||
            appointment.status !== "Confirmed") {
            return { success: false, message: "Invalid appointment." };
        }

        appointment.status = "In Progress";

        this.sessions[appointmentId] = {
            appointmentId,
            studentId: appointment.studentId,
            counselorId,
            notes: [],
            startedAt: new Date().toISOString(),
            status: "In Progress"
        };

        return { success: true };
    }

    addSessionNote(appointmentId, counselorId, note) {
        const session = this.sessions[appointmentId];

        if (!session || session.counselorId !== counselorId ||
            session.status !== "In Progress" || !note?.trim()) {
            return { success: false, message: "Unable to add session note." };
        }

        session.notes.push({
            note: note.trim(),
            createdAt: new Date().toISOString()
        });

        return { success: true };
    }

    finishSession(appointmentId, counselorId) {
        const session = this.sessions[appointmentId];

        if (!session || session.counselorId !== counselorId ||
            session.status !== "In Progress") {
            return { success: false, message: "Session not found." };
        }

        session.status = "Completed";
        session.finishedAt = new Date().toISOString();

        this.appointments[appointmentId].status = "Completed";

        return { success: true };
    }

    getStudentAppointments(studentId) {
        return Object.values(this.appointments)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }
}

window.UniversityGuidanceSystem = UniversityGuidanceSystem;
