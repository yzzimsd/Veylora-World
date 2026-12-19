class UniversityStudentWellbeingSystem {
    constructor() {
        this.checkIns = {};
        this.reminders = {};
        this.activities = [
            {
                id: "study_break",
                name: "Take a Study Break",
                description: "Step away from studying for a little while."
            },
            {
                id: "drink_water",
                name: "Drink Water",
                description: "Remember to stay hydrated."
            },
            {
                id: "rest",
                name: "Get Some Rest",
                description: "Give yourself time to recharge."
            },
            {
                id: "walk",
                name: "Take a Short Walk",
                description: "Enjoy some fresh air and movement."
            },
            {
                id: "socialize",
                name: "Connect with Friends",
                description: "Spend some time with people you trust."
            }
        ];
    }

    createCheckIn(data) {
        if (!data || !data.id || !data.studentId ||
            !data.mood || !data.stressLevel) {
            return { success: false, message: "Complete your check-in." };
        }

        const moods = [
            "Happy",
            "Calm",
            "Excited",
            "Okay",
            "Tired",
            "Worried",
            "Sad",
            "Overwhelmed"
        ];

        if (!moods.includes(data.mood)) {
            return { success: false, message: "Invalid mood selection." };
        }

        if (!Number.isInteger(data.stressLevel) ||
            data.stressLevel < 1 || data.stressLevel > 5) {
            return { success: false, message: "Stress level must be between 1 and 5." };
        }

        if (this.checkIns[data.id]) {
            return { success: false, message: "Check-in already exists." };
        }

        const checkIn = {
            id: data.id,
            studentId: data.studentId,
            mood: data.mood,
            stressLevel: data.stressLevel,
            note: data.note || "",
            createdAt: new Date().toISOString()
        };

        this.checkIns[data.id] = checkIn;

        return { success: true, checkIn: { ...checkIn } };
    }

    getStudentCheckIns(studentId) {
        return Object.values(this.checkIns)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getLatestCheckIn(studentId) {
        const entries = this.getStudentCheckIns(studentId);

        entries.sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        return entries[0] || null;
    }

    getWellbeingSuggestions(studentId) {
        const latest = this.getLatestCheckIn(studentId);

        if (!latest) {
            return {
                message: "Your wellbeing matters. You can start with a check-in whenever you're ready.",
                activities: [...this.activities]
            };
        }

        if (latest.stressLevel >= 4 ||
            ["Worried", "Sad", "Overwhelmed"].includes(latest.mood)) {
            return {
                message: "You deserve support. Consider taking a break or talking with someone you trust or a guidance counselor.",
                activities: [...this.activities]
            };
        }

        if (latest.mood === "Tired") {
            return {
                message: "Remember to make time for rest between your activities.",
                activities: this.activities.filter(item =>
                    ["rest", "study_break", "drink_water"].includes(item.id)
                )
            };
        }

        return {
            message: "Keep making time for the things that help you feel well.",
            activities: [...this.activities]
        };
    }

    addReminder(data) {
        if (!data || !data.id || !data.studentId ||
            !data.title || !data.date) {
            return { success: false, message: "Complete reminder details." };
        }

        if (this.reminders[data.id]) {
            return { success: false, message: "Reminder already exists." };
        }

        this.reminders[data.id] = {
            id: data.id,
            studentId: data.studentId,
            title: data.title,
            date: data.date,
            completed: false
        };

        return { success: true };
    }

    completeReminder(reminderId, studentId) {
        const reminder = this.reminders[reminderId];

        if (!reminder || reminder.studentId !== studentId) {
            return { success: false, message: "Reminder not found." };
        }

        reminder.completed = true;

        return { success: true };
    }

    getStudentReminders(studentId) {
        return Object.values(this.reminders)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getActivities() {
        return this.activities.map(item => ({ ...item }));
    }
}

window.UniversityStudentWellbeingSystem = UniversityStudentWellbeingSystem;
