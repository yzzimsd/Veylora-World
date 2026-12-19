/* =====================================
   VEYLORA WORLD
   CLASSROOM SYSTEM
   Developer: @yzzimsd
===================================== */

const ClassroomSystem = {
  classrooms: [],
  currentClass: null,

  createClassroom(data = {}) {
    if (!data.name) return null;

    const classroom = {
      id: crypto.randomUUID(),
      name: data.name,
      room: data.room || "Room 101",
      teacher: data.teacher || "Unknown Teacher",
      subject: data.subject || "General Studies",

      students: [],
      lessons: [],
      questions: [],
      assignments: [],
      activities: [],

      isActive: false
    };

    this.classrooms.push(classroom);

    return classroom;
  },

  findClassroom(id) {
    return this.classrooms.find(
      room => room.id === id
    ) || null;
  },

  enterClassroom(id) {
    const classroom = this.findClassroom(id);

    if (!classroom) return false;

    if (this.currentClass) {
      this.leaveClassroom();
    }

    this.currentClass = classroom;
    classroom.isActive = true;

    return classroom;
  },

  leaveClassroom() {
    if (!this.currentClass) return false;

    this.currentClass.isActive = false;
    this.currentClass = null;

    return true;
  },

  addStudent(npcId) {
    if (!this.currentClass) return false;

    const npc = NPCSystem.findNPC(npcId);

    if (!npc) return false;

    if (!this.currentClass.students.includes(npcId)) {
      this.currentClass.students.push(npcId);
    }

    return true;
  },

  addLesson(title, explanation) {
    if (!this.currentClass || !title) return false;

    const lesson = {
      id: crypto.randomUUID(),
      title,
      explanation: explanation || "",
      completed: false
    };

    this.currentClass.lessons.push(lesson);

    return lesson;
  },

  completeLesson(lessonId) {
    if (!this.currentClass) return false;

    const lesson = this.currentClass.lessons.find(
      item => item.id === lessonId
    );

    if (!lesson) return false;

    lesson.completed = true;

    return true;
  },

  askQuestion(question, answer) {
    if (!this.currentClass || !question) return false;

    const item = {
      id: crypto.randomUUID(),
      question,
      answer: answer || "",
      asked: false
    };

    this.currentClass.questions.push(item);

    return item;
  },

  participate(questionId) {
    if (!this.currentClass) return false;

    const question = this.currentClass.questions.find(
      item => item.id === questionId
    );

    if (!question) return false;

    question.asked = true;

    return {
      question: question.question,
      answer: question.answer
    };
  },

  addAssignment(title, description, dueDate) {
    if (!this.currentClass || !title) return false;

    const assignment = {
      id: crypto.randomUUID(),
      title,
      description: description || "",
      dueDate: dueDate || null,
      submitted: false,
      score: null
    };

    this.currentClass.assignments.push(assignment);

    return assignment;
  },

  submitAssignment(assignmentId) {
    if (!this.currentClass) return false;

    const assignment = this.currentClass.assignments.find(
      item => item.id === assignmentId
    );

    if (!assignment) return false;

    assignment.submitted = true;

    return true;
  },

  addActivity(title, type = "Individual") {
    if (!this.currentClass || !title) return false;

    const activity = {
      id: crypto.randomUUID(),
      title,
      type,
      participants: [],
      completed: false
    };

    this.currentClass.activities.push(activity);

    return activity;
  },

  getCurrentClass() {
    return this.currentClass;
  },

  getClassrooms() {
    return [...this.classrooms];
  }
};

window.ClassroomSystem = ClassroomSystem;
