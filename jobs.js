/* =====================================
   VEYLORA WORLD
   JOB AND CAREER SYSTEM
   Developer: @yzzimsd
===================================== */

const JobSystem = {
  availableJobs: [
    {
      id: "JOB001",
      title: "Barista",
      workplace: "Coffee Shop",
      salary: 550,
      schedule: "Part-time",
      requirements: ["Customer Service"]
    },
    {
      id: "JOB002",
      title: "Cashier",
      workplace: "Supermarket",
      salary: 500,
      schedule: "Part-time",
      requirements: ["Basic Mathematics"]
    },
    {
      id: "JOB003",
      title: "Sales Assistant",
      workplace: "Shopping Mall",
      salary: 520,
      schedule: "Part-time",
      requirements: ["Communication"]
    },
    {
      id: "JOB004",
      title: "Restaurant Staff",
      workplace: "Restaurant",
      salary: 530,
      schedule: "Part-time",
      requirements: ["Customer Service"]
    },
    {
      id: "JOB005",
      title: "Office Assistant",
      workplace: "Business Office",
      salary: 700,
      schedule: "Part-time",
      requirements: ["Computer Skills"]
    },
    {
      id: "JOB006",
      title: "Graphic Designer",
      workplace: "Design Studio",
      salary: 850,
      schedule: "Freelance",
      requirements: ["Design Skills"]
    },
    {
      id: "JOB007",
      title: "IT Assistant",
      workplace: "Technology Company",
      salary: 900,
      schedule: "Part-time",
      requirements: ["Programming Basics"]
    }
  ],

  applications: [],
  employment: [],

  getAvailableJobs() {
    return this.availableJobs;
  },

  findJob(jobId) {
    return this.availableJobs.find(
      job => job.id === jobId
    ) || null;
  },

  apply(jobId, applicant) {
    const job = this.findJob(jobId);

    if (!job || !applicant || !applicant.id) {
      return false;
    }

    const alreadyApplied = this.applications.some(
      application =>
        application.jobId === jobId &&
        application.applicantId === applicant.id &&
        application.status === "Pending"
    );

    if (alreadyApplied) return false;

    const application = {
      id: crypto.randomUUID(),
      jobId,
      applicantId: applicant.id,
      applicantName: applicant.name,
      status: "Pending",
      appliedAt: new Date().toISOString()
    };

    this.applications.push(application);

    return application;
  },

  reviewApplication(applicationId, accepted) {
    const application = this.applications.find(
      item => item.id === applicationId
    );

    if (!application || application.status !== "Pending") {
      return false;
    }

    const job = this.findJob(application.jobId);

    if (!job) return false;

    application.status = accepted
      ? "Accepted"
      : "Rejected";

    if (accepted) {
      this.employment.push({
        id: crypto.randomUUID(),
        jobId: job.id,
        jobTitle: job.title,
        workplace: job.workplace,
        employeeId: application.applicantId,
        employeeName: application.applicantName,
        salary: job.salary,
        schedule: job.schedule,
        position: job.title,
        experience: 0,
        level: 1,
        status: "Employed",
        hiredAt: new Date().toISOString(),
        shiftsCompleted: 0
      });
    }

    return application;
  },

  getEmployment(employeeId) {
    return this.employment.filter(
      job => job.employeeId === employeeId &&
      job.status === "Employed"
    );
  },

  completeShift(employmentId) {
    const job = this.employment.find(
      item => item.id === employmentId
    );

    if (!job || job.status !== "Employed") {
      return false;
    }

    job.shiftsCompleted += 1;
    job.experience += 1;

    return {
      shiftsCompleted: job.shiftsCompleted,
      experience: job.experience,
      salaryEarned: job.salary
    };
  },

  promote(employmentId, newPosition) {
    const job = this.employment.find(
      item => item.id === employmentId
    );

    if (!job || job.status !== "Employed") {
      return false;
    }

    job.level += 1;
    job.position = newPosition;

    return job;
  },

  resign(employmentId) {
    const job = this.employment.find(
      item => item.id === employmentId
    );

    if (!job || job.status !== "Employed") {
      return false;
    }

    job.status = "Resigned";
    job.resignedAt = new Date().toISOString();

    return true;
  },

  dismiss(employmentId, reason = "Employment ended") {
    const job = this.employment.find(
      item => item.id === employmentId
    );

    if (!job || job.status !== "Employed") {
      return false;
    }

    job.status = "Dismissed";
    job.dismissalReason = reason;

    return true;
  },

  getApplications(applicantId) {
    return this.applications.filter(
      application => application.applicantId === applicantId
    );
  }
};

window.JobSystem = JobSystem;
