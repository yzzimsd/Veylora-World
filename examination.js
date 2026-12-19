/* =====================================
   VEYLORA WORLD
   UNIVERSITY EXAMINATION SYSTEM
   Developer: @yzzimsd
===================================== */

const ExaminationSystem = {
  exams: {},
  results: {},

  createExam(data = {}) {
    if (
      !data.id ||
      !data.title ||
      !Array.isArray(data.questions) ||
      !data.questions.length ||
      this.exams[data.id]
    ) {
      return false;
    }

    const questions = data.questions.map(question => ({
      question: String(question.question || ""),
      type: question.type || "Multiple Choice",
      options: Array.isArray(question.options)
        ? [...question.options]
        : [],
      answer: question.answer,
      difficulty: question.difficulty || "Beginner",
      points: Math.max(1, Number(question.points) || 1)
    }));

    if (questions.some(q => !q.question || q.answer === undefined)) {
      return false;
    }

    this.exams[data.id] = {
      id: data.id,
      title: data.title,
      courseCode: data.courseCode || "GENERAL",
      examType: data.examType || "Quiz",
      duration: Math.max(1, Number(data.duration) || 30),
      questions,
      createdAt: new Date().toISOString()
    };

    return true;
  },

  startExam(playerId, examId) {
    const exam = this.exams[examId];

    if (!playerId || !exam) return false;

    if (!this.results[playerId]) {
      this.results[playerId] = [];
    }

    const existing = this.results[playerId].find(
      result =>
        result.examId === examId &&
        result.status === "In Progress"
    );

    if (existing) return existing;

    const attempt = {
      id: "ATTEMPT-" + Date.now(),
      examId,
      playerId,
      answers: {},
      status: "In Progress",
      startedAt: new Date().toISOString(),
      deadline: Date.now() + exam.duration * 60 * 1000
    };

    this.results[playerId].push(attempt);

    return {
      ...attempt,
      questions: exam.questions.map((q, index) => ({
        index,
        question: q.question,
        type: q.type,
        options: [...q.options],
        difficulty: q.difficulty,
        points: q.points
      }))
    };
  },

  submitAnswer(playerId, attemptId, questionIndex, answer) {
    const attempt = (this.results[playerId] || []).find(
      item => item.id === attemptId
    );

    if (!attempt || attempt.status !== "In Progress") {
      return false;
    }

    const exam = this.exams[attempt.examId];

    if (
      !exam ||
      Date.now() > attempt.deadline ||
      !Number.isInteger(questionIndex) ||
      questionIndex < 0 ||
      questionIndex >= exam.questions.length
    ) {
      return false;
    }

    attempt.answers[questionIndex] = answer;

    return true;
  },

  finishExam(playerId, attemptId) {
    const attempt = (this.results[playerId] || []).find(
      item => item.id === attemptId
    );

    if (!attempt || attempt.status !== "In Progress") {
      return false;
    }

    const exam = this.exams[attempt.examId];

    if (!exam) return false;

    let earnedPoints = 0;
    let totalPoints = 0;
    let correctAnswers = 0;

    exam.questions.forEach((question, index) => {
      totalPoints += question.points;

      const submitted = attempt.answers[index];

      if (
        submitted !== undefined &&
        String(submitted).trim().toLowerCase() ===
        String(question.answer).trim().toLowerCase()
      ) {
        earnedPoints += question.points;
        correctAnswers++;
      }
    });

    const percentage = totalPoints
      ? Number((earnedPoints / totalPoints * 100).toFixed(2))
      : 0;

    attempt.status = "Completed";
    attempt.finishedAt = new Date().toISOString();
    attempt.earnedPoints = earnedPoints;
    attempt.totalPoints = totalPoints;
    attempt.correctAnswers = correctAnswers;
    attempt.percentage = percentage;
    attempt.passed = percentage >= 75;

    return {
      success: true,
      score: earnedPoints,
      total: totalPoints,
      percentage,
      correctAnswers,
      totalQuestions: exam.questions.length,
      passed: attempt.passed
    };
  },

  getHistory(playerId) {
    return [...(this.results[playerId] || [])];
  },

  getExam(examId) {
    const exam = this.exams[examId];

    if (!exam) return null;

    return {
      ...exam,
      questions: exam.questions.map(q => ({
        ...q,
        answer: undefined
      }))
    };
  }
};

window.ExaminationSystem = ExaminationSystem;
