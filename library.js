/* =====================================
   VEYLORA WORLD
   LIBRARY SYSTEM
   Developer: @yzzimsd
===================================== */

const LibrarySystem = {
  books: [
    {
      id: "BOOK001",
      title: "Introduction to Computing",
      author: "University Library",
      category: "Technology",
      available: true
    },
    {
      id: "BOOK002",
      title: "Programming Fundamentals",
      author: "University Library",
      category: "Programming",
      available: true
    },
    {
      id: "BOOK003",
      title: "Human Anatomy",
      author: "University Library",
      category: "Science",
      available: true
    },
    {
      id: "BOOK004",
      title: "Business Management",
      author: "University Library",
      category: "Business",
      available: true
    },
    {
      id: "BOOK005",
      title: "Creative Writing",
      author: "University Library",
      category: "Arts",
      available: true
    }
  ],

  borrowedBooks: [],
  studySessions: [],

  searchBooks(query) {
    const search = query.toLowerCase();

    return this.books.filter(book =>
      book.title.toLowerCase().includes(search) ||
      book.author.toLowerCase().includes(search) ||
      book.category.toLowerCase().includes(search)
    );
  },

  getAvailableBooks() {
    return this.books.filter(book => book.available);
  },

  borrowBook(bookId, studentId) {
    const book = this.books.find(
      item => item.id === bookId
    );

    if (!book || !book.available) return false;

    const borrowedDate = new Date();
    const dueDate = new Date(borrowedDate);

    dueDate.setDate(dueDate.getDate() + 7);

    book.available = false;

    const record = {
      bookId,
      studentId,
      borrowedDate: borrowedDate.toISOString(),
      dueDate: dueDate.toISOString(),
      returned: false
    };

    this.borrowedBooks.push(record);

    return record;
  },

  returnBook(bookId, studentId) {
    const record = this.borrowedBooks.find(
      item =>
        item.bookId === bookId &&
        item.studentId === studentId &&
        !item.returned
    );

    if (!record) return false;

    record.returned = true;
    record.returnedDate = new Date().toISOString();

    const book = this.books.find(
      item => item.id === bookId
    );

    if (book) book.available = true;

    return true;
  },

  getBorrowedBooks(studentId) {
    return this.borrowedBooks.filter(
      item =>
        item.studentId === studentId &&
        !item.returned
    );
  },

  getOverdueBooks() {
    const now = Date.now();

    return this.borrowedBooks.filter(
      item =>
        !item.returned &&
        new Date(item.dueDate).getTime() < now
    );
  },

  startStudySession(studentId, subject) {
    const session = {
      id: crypto.randomUUID(),
      studentId,
      subject,
      startedAt: new Date().toISOString(),
      completed: false
    };

    this.studySessions.push(session);

    return session;
  },

  finishStudySession(sessionId) {
    const session = this.studySessions.find(
      item => item.id === sessionId
    );

    if (!session || session.completed) return false;

    session.completed = true;
    session.finishedAt = new Date().toISOString();

    return session;
  },

  getStudySessions(studentId) {
    return this.studySessions.filter(
      item => item.studentId === studentId
    );
  }
};

window.LibrarySystem = LibrarySystem;
