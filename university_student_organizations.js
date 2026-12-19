class UniversityStudentOrganizationsSystem {
    constructor() {
        this.organizations = {};
        this.elections = {};
    }

    createOrganization(data) {
        if (!data || !data.id || !data.name || !data.founderId) {
            return { success: false, message: "Complete organization details." };
        }

        if (this.organizations[data.id]) {
            return { success: false, message: "Organization already exists." };
        }

        this.organizations[data.id] = {
            id: data.id,
            name: data.name,
            description: data.description || "",
            category: data.category || "Student Organization",
            founderId: data.founderId,
            members: [{
                studentId: data.founderId,
                position: "President",
                joinedAt: new Date().toISOString()
            }],
            activities: [],
            status: "Active"
        };

        return { success: true, organization: this.getOrganization(data.id) };
    }

    getOrganization(id) {
        const organization = this.organizations[id];

        return organization
            ? JSON.parse(JSON.stringify(organization))
            : null;
    }

    joinOrganization(organizationId, studentId) {
        const organization = this.organizations[organizationId];

        if (!organization || !studentId || organization.status !== "Active") {
            return { success: false, message: "Organization unavailable." };
        }

        if (organization.members.some(member => member.studentId === studentId)) {
            return { success: false, message: "Already a member." };
        }

        organization.members.push({
            studentId,
            position: "Member",
            joinedAt: new Date().toISOString()
        });

        return { success: true };
    }

    leaveOrganization(organizationId, studentId) {
        const organization = this.organizations[organizationId];

        if (!organization) {
            return { success: false, message: "Organization not found." };
        }

        if (organization.founderId === studentId) {
            return { success: false, message: "The founder cannot leave without transferring ownership." };
        }

        const index = organization.members.findIndex(
            member => member.studentId === studentId
        );

        if (index === -1) {
            return { success: false, message: "Student is not a member." };
        }

        organization.members.splice(index, 1);

        return { success: true };
    }

    appointOfficer(organizationId, requesterId, studentId, position) {
        const organization = this.organizations[organizationId];

        const allowedPositions = [
            "President",
            "Vice President",
            "Secretary",
            "Treasurer",
            "Auditor",
            "Public Relations Officer",
            "Member"
        ];

        if (!organization || organization.founderId !== requesterId ||
            !allowedPositions.includes(position)) {
            return { success: false, message: "Not authorized or invalid position." };
        }

        const member = organization.members.find(
            item => item.studentId === studentId
        );

        if (!member) {
            return { success: false, message: "Student is not a member." };
        }

        member.position = position;

        return { success: true };
    }

    createElection(data) {
        if (!data || !data.id || !data.organizationId ||
            !data.createdBy || !Array.isArray(data.positions) ||
            data.positions.length === 0) {
            return { success: false, message: "Invalid election details." };
        }

        const organization = this.organizations[data.organizationId];

        if (!organization ||
            !organization.members.some(member => member.studentId === data.createdBy)) {
            return { success: false, message: "Organization membership required." };
        }

        if (this.elections[data.id]) {
            return { success: false, message: "Election already exists." };
        }

        this.elections[data.id] = {
            id: data.id,
            organizationId: data.organizationId,
            positions: data.positions,
            candidates: [],
            votes: {},
            status: "Open"
        };

        return { success: true };
    }

    nominateCandidate(electionId, studentId, position) {
        const election = this.elections[electionId];

        if (!election || election.status !== "Open") {
            return { success: false, message: "Election unavailable." };
        }

        const organization = this.organizations[election.organizationId];

        if (!organization.members.some(member => member.studentId === studentId)) {
            return { success: false, message: "Only members can be candidates." };
        }

        if (!election.positions.includes(position)) {
            return { success: false, message: "Invalid position." };
        }

        const duplicate = election.candidates.some(
            candidate => candidate.studentId === studentId &&
                candidate.position === position
        );

        if (duplicate) {
            return { success: false, message: "Already nominated." };
        }

        election.candidates.push({ studentId, position });

        return { success: true };
    }

    vote(electionId, voterId, candidateId, position) {
        const election = this.elections[electionId];

        if (!election || election.status !== "Open") {
            return { success: false, message: "Election is closed." };
        }

        const organization = this.organizations[election.organizationId];

        if (!organization.members.some(member => member.studentId === voterId)) {
            return { success: false, message: "Only members can vote." };
        }

        const key = `${voterId}_${position}`;

        if (election.votes[key]) {
            return { success: false, message: "You already voted for this position." };
        }

        const candidate = election.candidates.find(
            item => item.studentId === candidateId &&
                item.position === position
        );

        if (!candidate) {
            return { success: false, message: "Candidate not found." };
        }

        election.votes[key] = {
            candidateId,
            position,
            votedAt: new Date().toISOString()
        };

        return { success: true };
    }

    closeElection(electionId, requesterId) {
        const election = this.elections[electionId];

        if (!election) {
            return { success: false, message: "Election not found." };
        }

        const organization = this.organizations[election.organizationId];

        if (organization.founderId !== requesterId) {
            return { success: false, message: "Not authorized." };
        }

        election.status = "Closed";

        return { success: true, results: this.getElectionResults(electionId) };
    }

    getElectionResults(electionId) {
        const election = this.elections[electionId];

        if (!election) return null;

        return election.positions.map(position => {
            const candidates = election.candidates
                .filter(candidate => candidate.position === position)
                .map(candidate => ({
                    studentId: candidate.studentId,
                    votes: Object.values(election.votes).filter(
                        vote => vote.position === position &&
                            vote.candidateId === candidate.studentId
                    ).length
                }))
                .sort((a, b) => b.votes - a.votes);

            return { position, candidates };
        });
    }

    addActivity(organizationId, requesterId, activity) {
        const organization = this.organizations[organizationId];

        if (!organization || !organization.members.some(
            member => member.studentId === requesterId &&
                ["President", "Vice President", "Secretary"].includes(member.position)
        )) {
            return { success: false, message: "Officer permission required." };
        }

        if (!activity || !activity.title || !activity.date) {
            return { success: false, message: "Invalid activity details." };
        }

        organization.activities.push({
            id: `activity_${Date.now()}`,
            title: activity.title,
            description: activity.description || "",
            date: activity.date
        });

        return { success: true };
    }

    getStudentOrganizations(studentId) {
        return Object.values(this.organizations)
            .filter(organization =>
                organization.members.some(member => member.studentId === studentId)
            )
            .map(organization => this.getOrganization(organization.id));
    }
}

window.UniversityStudentOrganizationsSystem = UniversityStudentOrganizationsSystem;
