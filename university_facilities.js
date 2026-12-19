class UniversityFacilitiesSystem {
    constructor() {
        this.facilities = [
            {
                id: "main_building",
                name: "Main University Building",
                floor: 1,
                category: "Academic",
                opening: "06:00",
                closing: "20:00",
                activities: ["Reception", "Student Information", "Hallway"]
            },
            {
                id: "classrooms",
                name: "Classrooms",
                floor: 2,
                category: "Academic",
                opening: "07:00",
                closing: "18:00",
                activities: ["Attend Classes", "Group Discussions", "Presentations"]
            },
            {
                id: "computer_lab",
                name: "Computer Laboratory",
                floor: 3,
                category: "Academic",
                opening: "07:00",
                closing: "19:00",
                activities: ["Programming", "Computer Activities", "Practical Exams"]
            },
            {
                id: "science_lab",
                name: "Science Laboratory",
                floor: 3,
                category: "Academic",
                opening: "08:00",
                closing: "17:00",
                activities: ["Experiments", "Laboratory Classes"]
            },
            {
                id: "faculty_room",
                name: "Faculty Room",
                floor: 2,
                category: "Administration",
                opening: "07:00",
                closing: "17:00",
                activities: ["Meet Teachers", "Ask Questions"]
            },
            {
                id: "registrar",
                name: "Registrar's Office",
                floor: 1,
                category: "Administration",
                opening: "08:00",
                closing: "17:00",
                activities: ["Enrollment", "Student Records", "Scholarship Assistance"]
            },
            {
                id: "guidance",
                name: "Guidance Office",
                floor: 1,
                category: "Student Services",
                opening: "08:00",
                closing: "17:00",
                activities: ["Student Counseling", "Personal Guidance"]
            },
            {
                id: "library",
                name: "University Library",
                floor: 2,
                category: "Academic",
                opening: "07:00",
                closing: "20:00",
                activities: ["Read Books", "Study", "Research"]
            },
            {
                id: "cafeteria",
                name: "University Cafeteria",
                floor: 1,
                category: "Food",
                opening: "07:00",
                closing: "18:00",
                activities: ["Buy Food", "Eat", "Meet Friends"]
            },
            {
                id: "gymnasium",
                name: "University Gymnasium",
                floor: 1,
                category: "Sports",
                opening: "06:00",
                closing: "20:00",
                activities: ["Basketball", "Volleyball", "Badminton", "Events"]
            },
            {
                id: "swimming_pool",
                name: "University Swimming Pool",
                floor: 1,
                category: "Sports",
                opening: "07:00",
                closing: "18:00",
                activities: ["Swimming Lessons", "PE Classes", "Swimming Practice"]
            },
            {
                id: "club_hall",
                name: "Student Club Hall",
                floor: 4,
                category: "Student Life",
                opening: "08:00",
                closing: "19:00",
                activities: ["Club Meetings", "Club Activities", "Student Events"]
            },
            {
                id: "student_lounge",
                name: "Student Lounge",
                floor: 1,
                category: "Student Life",
                opening: "07:00",
                closing: "21:00",
                activities: ["Relax", "Socialize", "Play Games"]
            },
            {
                id: "dormitory",
                name: "University Dormitory",
                floor: 1,
                category: "Housing",
                opening: "00:00",
                closing: "23:59",
                activities: ["Rest", "Study", "Socialize"]
            }
        ];
    }

    getFacilities() {
        return this.facilities.map(item => ({
            ...item,
            activities: [...item.activities]
        }));
    }

    getFacility(facilityId) {
        const facility = this.facilities.find(
            item => item.id === facilityId
        );

        return facility
            ? { ...facility, activities: [...facility.activities] }
            : null;
    }

    getFacilitiesByFloor(floor) {
        return this.getFacilities().filter(
            item => item.floor === floor
        );
    }

    getFacilitiesByCategory(category) {
        return this.getFacilities().filter(
            item => item.category === category
        );
    }

    isOpen(facilityId, time) {
        const facility = this.getFacility(facilityId);

        if (!facility || !/^\d{2}:\d{2}$/.test(time)) {
            return false;
        }

        const [hour, minute] = time.split(":").map(Number);

        if (hour > 23 || minute > 59) return false;

        const currentMinutes = hour * 60 + minute;
        const [openHour, openMinute] = facility.opening.split(":").map(Number);
        const [closeHour, closeMinute] = facility.closing.split(":").map(Number);

        const openingMinutes = openHour * 60 + openMinute;
        const closingMinutes = closeHour * 60 + closeMinute;

        return currentMinutes >= openingMinutes &&
            currentMinutes <= closingMinutes;
    }

    searchFacilities(query) {
        const term = String(query).toLowerCase().trim();

        if (!term) return this.getFacilities();

        return this.getFacilities().filter(facility =>
            facility.name.toLowerCase().includes(term) ||
            facility.category.toLowerCase().includes(term) ||
            facility.activities.some(activity =>
                activity.toLowerCase().includes(term)
            )
        );
    }

    getFloorCount() {
        return 4;
    }

    getCategories() {
        return [...new Set(
            this.facilities.map(item => item.category)
        )];
    }
}

window.UniversityFacilitiesSystem = UniversityFacilitiesSystem;
