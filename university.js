/* =====================================
   VEYLORA WORLD
   UNIVERSITY SYSTEM
   Developer: @yzzimsd
===================================== */

const UniversitySystem = {
  university: {
    name: "Veylora University",
    location: "University District",
    motto: "Explore. Learn. Become.",
    floors: 4
  },

  student: {
    name: "New Student",
    studentId: null,
    department: null,
    yearLevel: 1,
    semester: 1,
    status: "Not Enrolled"
  },

  departments: [
    "Information Technology",
    "Computer Science",
    "Business Administration",
    "Accountancy",
    "Psychology",
    "Education",
    "Architecture",
    "Engineering",
    "Hospitality Management",
    "Arts and Design"
  ],

  courses: [],

  schedule: [],

  attendance: [],

  grades: [],

  announcements: [],

  enroll(name, department) {
    if (!this.departments.includes(department)) {
      return false;
    }

    this.student.name = name || "New Student";
    this.student.studentId =
      "VYU-" + Math.floor(100000 + Math.random() * 900000);

    this.student.department = department;
    this.student.status = "Enrolled";

    return this.student;
  },

  addCourse(name, code, units = 3) {
    if (!name || !code) return false;

    const exists = this.courses.some(
      course => course.code === code
    );

    if (exists) return false;

    this.courses.push({
      name,
      code,
      units,
      grade: null
    });

    return true;
  },

  setSchedule(courseCode, day, start, end, room) {
    const course = this.courses.find(
      item => item.code === courseCode
    );

    if (!course) return false;

    this.schedule.push({
      courseCode,
      courseName: course.name,
      day,
      start,
      end,
      room
    });

    return true;
  },

  recordAttendance(courseCode, status = "Present") {
    const validStatuses = [
      "Present",
      "Late",
      "Absent",
      "Excused"
    ];

    if (!validStatuses.includes(status)) return false;

    this.attendance.push({
      courseCode,
      status,
      date: new Date().toISOString()
    });

    return true;
  },

  addGrade(courseCode, assessment, score, maxScore = 100) {
    if (
      !this.courses.some(course => course.code === courseCode) ||
      maxScore <= 0 ||
      score < 0 ||
      score > maxScore
    ) {
      return false;
    }

    this.grades.push({
      courseCode,
      assessment,
      score,
      maxScore,
      percentage: Number(
        ((score / maxScore) * 100).toFixed(2)
      )
    });

    return true;
  },

  getCourseGrades(courseCode) {
    return this.grades.filter(
      grade => grade.courseCode === courseCode
    );
  },

  getAverageGrade() {
    if (this.grades.length === 0) return null;

    const total = this.grades.reduce(
      (sum, grade) => sum + grade.percentage,
      0
    );

    return Number(
      (total / this.grades.length).toFixed(2)
    );
  },

  getAttendance(courseCode) {
    return this.attendance.filter(
      item => item.courseCode === courseCode
    );
  },

  addAnnouncement(title, message) {
    this.announcements.push({
      title,
      message,
      date: new Date().toISOString()
    });
  },

  getAnnouncements() {
    return [...this.announcements].reverse();
  },

  getSchedule(day = null) {
    if (!day) return [...this.schedule];

    return this.schedule.filter(
      item => item.day === day
    );
  },

  getStudentInfo() {
    return { ...this.student };
  }
};

window.UniversitySystem = UniversitySystem;
