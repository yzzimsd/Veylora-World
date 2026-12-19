class UniversityCampusEventsSystem {
    constructor() {
        this.events = {};
        this.registrations = {};
        this.awards = {};
    }

    createEvent(data) {
        if (!data || !data.id || !data.title ||
            !data.category || !data.date || !data.location) {
            return { success: false, message: "Complete event details." };
        }

        if (this.events[data.id]) {
            return { success: false, message: "Event already exists." };
        }

        this.events[data.id] = {
            id: data.id,
            title: data.title,
            category: data.category,
            description: data.description || "",
            date: data.date,
            location: data.location,
            capacity: Number.isInteger(data.capacity) && data.capacity > 0
                ? data.capacity : 100,
            participants: [],
            status: "Upcoming"
        };

        return { success: true };
    }

    getEvents(category = null) {
        return Object.values(this.events)
            .filter(event =>
                !category || event.category === category
            )
            .map(event => ({
                ...event,
                participants: [...event.participants]
            }));
    }

    registerParticipant(eventId, studentId) {
        const event = this.events[eventId];

        if (!event || event.status !== "Upcoming" || !studentId) {
            return { success: false, message: "Event unavailable." };
        }

        if (event.participants.includes(studentId)) {
            return { success: false, message: "Already registered." };
        }

        if (event.participants.length >= event.capacity) {
            return { success: false, message: "Event is full." };
        }

        event.participants.push(studentId);

        this.registrations[`${eventId}_${studentId}`] = {
            eventId,
            studentId,
            status: "Registered",
            registeredAt: new Date().toISOString()
        };

        return { success: true };
    }

    cancelRegistration(eventId, studentId) {
        const event = this.events[eventId];
        const key = `${eventId}_${studentId}`;

        if (!event || !event.participants.includes(studentId) ||
            !this.registrations[key] ||
            this.registrations[key].status !== "Registered") {
            return { success: false, message: "Registration not found." };
        }

        event.participants = event.participants.filter(id =>
            id !== studentId
        );

        this.registrations[key].status = "Cancelled";

        return { success: true };
    }

    markAttendance(eventId, studentId, staffId) {
        const event = this.events[eventId];
        const key = `${eventId}_${studentId}`;
        const registration = this.registrations[key];

        if (!event || !staffId || !registration ||
            registration.status !== "Registered") {
            return { success: false, message: "Invalid attendance record." };
        }

        registration.status = "Attended";
        registration.checkedInBy = staffId;
        registration.checkedInAt = new Date().toISOString();

        return { success: true };
    }

    updateEventStatus(eventId, status) {
        const event = this.events[eventId];

        const allowed = [
            "Upcoming",
            "Ongoing",
            "Completed",
            "Cancelled"
        ];

        if (!event || !allowed.includes(status)) {
            return { success: false, message: "Invalid event status." };
        }

        event.status = status;

        return { success: true };
    }

    giveAward(data) {
        if (!data || !data.id || !data.eventId ||
            !data.studentId || !data.title) {
            return { success: false, message: "Complete award details." };
        }

        const event = this.events[data.eventId];

        if (!event || event.status !== "Completed" ||
            !event.participants.includes(data.studentId)) {
            return { success: false, message: "Student is not eligible for this award." };
        }

        if (this.awards[data.id]) {
            return { success: false, message: "Award already exists." };
        }

        this.awards[data.id] = {
            id: data.id,
            eventId: data.eventId,
            studentId: data.studentId,
            title: data.title,
            description: data.description || "",
            awardedAt: new Date().toISOString()
        };

        return { success: true };
    }

    getStudentEvents(studentId) {
        return Object.values(this.registrations)
            .filter(item => item.studentId === studentId)
            .map(item => ({
                ...item,
                event: this.events[item.eventId]?.title || "Unknown Event"
            }));
    }

    getStudentAwards(studentId) {
        return Object.values(this.awards)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getEventSummary(eventId) {
        const event = this.events[eventId];

        if (!event) return null;

        const attended = event.participants.filter(studentId =>
            this.registrations[`${eventId}_${studentId}`]?.status === "Attended"
        ).length;

        return {
            title: event.title,
            status: event.status,
            registered: event.participants.length,
            attended,
            remainingSlots: event.capacity - event.participants.length
        };
    }
}

window.UniversityCampusEventsSystem = UniversityCampusEventsSystem;
