/* =====================================
   VEYLORA WORLD
   UNIVERSITY HONORS SYSTEM
   Developer: @yzzimsd
===================================== */

const HonorsSystem = {
  records: [],

  categories: [
    {
      name: "President's Lister",
      minimum: 98
    },
    {
      name: "Dean's Lister",
      minimum: 95
    },
    {
      name: "First Honors",
      minimum: 90
    },
    {
      name: "Academic Excellence",
      minimum: 85
    }
  ],

  calculateAverage(courseGrades) {
    if (!Array.isArray(courseGrades) || !courseGrades.length) {
      return null;
    }

    const validGrades = courseGrades.filter(course =>
      Number.isFinite(Number(course.grade)) &&
      Number(course.grade) >= 0 &&
      Number(course.grade) <= 100
    );

    if (validGrades.length !== courseGrades.length) {
      return null;
    }

    let totalWeightedGrade = 0;
    let totalUnits = 0;

    for (const course of validGrades) {
      const units = Number(course.units) || 1;

      if (units <= 0) return null;

      totalWeightedGrade += Number(course.grade) * units;
      totalUnits += units;
    }

    return totalUnits
      ? Number((totalWeightedGrade / totalUnits).toFixed(2))
      : null;
  },

  getCategory(average) {
    if (!Number.isFinite(average)) return "Not Qualified";

    const category = this.categories.find(
      item => average >= item.minimum
    );

    return category ? category.name : "Not Qualified";
  },

  publishSemester(semester, schoolYear, students = []) {
    if (
      !semester ||
      !schoolYear ||
      !Array.isArray(students)
    ) {
      return {
        success: false,
        message: "Invalid semester information."
      };
    }

    const evaluated = students
      .map(student => {
        const average = this.calculateAverage(
          student.courseGrades
        );

        return {
          studentId: student.id,
          name: student.name || "Unknown Student",
          department: student.department || "Undeclared",
          yearLevel: student.yearLevel || "Unknown",
          average,
          award: this.getCategory(average)
        };
      })
      .filter(student => student.average !== null)
      .sort((a, b) =>
        b.average - a.average ||
        a.name.localeCompare(b.name)
      );

    const ranked = evaluated.map((student, index) => ({
      ...student,
      rank: index + 1,
      topTen: index < 10
    }));

    const bulletin = {
      semester,
      schoolYear,
      publishedAt: new Date().toISOString(),
      totalStudents: ranked.length,
      topTen: ranked.slice(0, 10),
      students: ranked
    };

    this.records.push(bulletin);

    return {
      success: true,
      bulletin
    };
  },

  getBulletin(semester, schoolYear) {
    return this.records.find(record =>
      record.semester === semester &&
      record.schoolYear === schoolYear
    ) || null;
  },

  getHistory() {
    return [...this.records].reverse();
  },

  getStudentAwards(studentId) {
    const awards = [];

    for (const record of this.records) {
      const student = record.students.find(
        item => item.studentId === studentId
      );

      if (student && student.award !== "Not Qualified") {
        awards.push({
          semester: record.semester,
          schoolYear: record.schoolYear,
          award: student.award,
          average: student.average,
          rank: student.rank
        });
      }
    }

    return awards;
  },

  getCertificate(studentId, semester, schoolYear) {
    const bulletin = this.getBulletin(semester, schoolYear);

    if (!bulletin) return null;

    const student = bulletin.students.find(
      item => item.studentId === studentId
    );

    if (!student || student.award === "Not Qualified") {
      return null;
    }

    return {
      title: "Certificate of Academic Recognition",
      university: "Veylora University",
      studentName: student.name,
      award: student.award,
      average: student.average,
      rank: student.rank,
      semester,
      schoolYear,
      issuedAt: bulletin.publishedAt
    };
  }
};

window.HonorsSystem = HonorsSystem;
