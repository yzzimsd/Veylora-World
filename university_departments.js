class UniversityDepartmentsSystem {
    constructor() {
        this.departments = [
            {
                id: "computing",
                name: "College of Computing and Information Technology",
                abbreviation: "CCIT",
                programs: [
                    "BS Information Technology",
                    "BS Computer Science",
                    "BS Information Systems"
                ]
            },
            {
                id: "business",
                name: "College of Business and Management",
                abbreviation: "CBM",
                programs: [
                    "BS Business Administration",
                    "BS Accountancy",
                    "BS Entrepreneurship"
                ]
            },
            {
                id: "engineering",
                name: "College of Engineering",
                abbreviation: "COE",
                programs: [
                    "BS Civil Engineering",
                    "BS Electrical Engineering",
                    "BS Computer Engineering"
                ]
            },
            {
                id: "education",
                name: "College of Education",
                abbreviation: "CED",
                programs: [
                    "Bachelor of Elementary Education",
                    "Bachelor of Secondary Education"
                ]
            },
            {
                id: "arts",
                name: "College of Arts and Sciences",
                abbreviation: "CAS",
                programs: [
                    "BA Communication",
                    "BA Psychology",
                    "BS Biology"
                ]
            },
            {
                id: "hospitality",
                name: "College of Hospitality and Tourism",
                abbreviation: "CHTM",
                programs: [
                    "BS Hospitality Management",
                    "BS Tourism Management"
                ]
            },
            {
                id: "health",
                name: "College of Health Sciences",
                abbreviation: "CHS",
                programs: [
                    "BS Nursing",
                    "BS Medical Technology"
                ]
            }
        ];

        this.enrollments = {};
        this.courseCatalog = {};
    }

    getDepartments() {
        return this.departments.map(department => ({
            ...department,
            programs: [...department.programs]
        }));
    }

    getDepartment(departmentId) {
        const department = this.departments.find(
            item => item.id === departmentId
        );

        return department
            ? { ...department, programs: [...department.programs] }
            : null;
    }

    getPrograms(departmentId) {
        const department = this.getDepartment(departmentId);
        return department ? department.programs : [];
    }

    addCourse(departmentId, course) {
        if (!this.getDepartment(departmentId)) {
            return { success: false, message: "Department not found." };
        }

        if (!course || !course.code || !course.name) {
            return { success: false, message: "Invalid course details." };
        }

        if (!this.courseCatalog[departmentId]) {
            this.courseCatalog[departmentId] = [];
        }

        const exists = this.courseCatalog[departmentId].some(
            item => item.code === course.code
        );

        if (exists) {
            return { success: false, message: "Course already exists." };
        }

        const newCourse = {
            code: course.code,
            name: course.name,
            units: course.units ?? 3,
            yearLevel: course.yearLevel ?? 1,
            semester: course.semester ?? 1
        };

        this.courseCatalog[departmentId].push(newCourse);

        return { success: true, course: newCourse };
    }

    getCourses(departmentId) {
        return [...(this.courseCatalog[departmentId] || [])];
    }

    enrollStudent(studentId, departmentId, program) {
        const department = this.getDepartment(departmentId);

        if (!studentId || !department) {
            return { success: false, message: "Invalid enrollment details." };
        }

        if (!department.programs.includes(program)) {
            return { success: false, message: "Program does not belong to this department." };
        }

        if (this.enrollments[studentId]) {
            return { success: false, message: "Student is already enrolled." };
        }

        this.enrollments[studentId] = {
            studentId,
            departmentId,
            departmentName: department.name,
            program,
            yearLevel: 1,
            semester: 1,
            status: "Enrolled",
            enrolledAt: new Date().toISOString()
        };

        return {
            success: true,
            enrollment: this.getEnrollment(studentId)
        };
    }

    getEnrollment(studentId) {
        const enrollment = this.enrollments[studentId];

        return enrollment ? { ...enrollment } : null;
    }

    advanceAcademicYear(studentId) {
        const enrollment = this.enrollments[studentId];

        if (!enrollment) {
            return { success: false, message: "Student enrollment not found." };
        }

        if (enrollment.yearLevel >= 4) {
            enrollment.status = "Graduation Eligible";

            return {
                success: true,
                message: "The student has completed the available year levels.",
                enrollment: this.getEnrollment(studentId)
            };
        }

        enrollment.yearLevel += 1;
        enrollment.semester = 1;

        return {
            success: true,
            enrollment: this.getEnrollment(studentId)
        };
    }

    advanceSemester(studentId) {
        const enrollment = this.enrollments[studentId];

        if (!enrollment) {
            return { success: false, message: "Student enrollment not found." };
        }

        enrollment.semester =
            enrollment.semester === 1 ? 2 : 1;

        return {
            success: true,
            enrollment: this.getEnrollment(studentId)
        };
    }
}

window.UniversityDepartmentsSystem = UniversityDepartmentsSystem;
