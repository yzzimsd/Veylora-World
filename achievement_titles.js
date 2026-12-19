class AchievementTitlesSystem {
    constructor() {
        this.players = {};

        this.titles = [
            {
                id: "newcomer",
                name: "Newcomer",
                description: "Welcome to Veylora World.",
                requirement: "Start your adventure.",
                category: "General"
            },
            {
                id: "social_butterfly",
                name: "Social Butterfly",
                description: "A friendly face around campus.",
                requirement: "Make 20 friends.",
                category: "Social"
            },
            {
                id: "campus_star",
                name: "Campus Star",
                description: "Known throughout the university.",
                requirement: "Attend 15 university events.",
                category: "University"
            },
            {
                id: "top_student",
                name: "Top Student",
                description: "An outstanding academic achiever.",
                requirement: "Earn a semester average of at least 95.",
                category: "Academic"
            },
            {
                id: "fashion_icon",
                name: "Fashion Icon",
                description: "A creative sense of style.",
                requirement: "Save 10 character outfits.",
                category: "Fashion"
            },
            {
                id: "world_traveler",
                name: "World Traveler",
                description: "Always discovering new places.",
                requirement: "Visit 10 destinations.",
                category: "Adventure"
            },
            {
                id: "entrepreneur",
                name: "Entrepreneur",
                description: "A talented business owner.",
                requirement: "Own a successful business.",
                category: "Business"
            },
            {
                id: "pet_lover",
                name: "Pet Lover",
                description: "A caring friend to animals.",
                requirement: "Adopt and care for a pet.",
                category: "Lifestyle"
            },
            {
                id: "creative_soul",
                name: "Creative Soul",
                description: "Express yourself through creativity.",
                requirement: "Complete 10 creative activities.",
                category: "Lifestyle"
            },
            {
                id: "legend_of_veylora",
                name: "Legend of Veylora",
                description: "A remarkable journey worth remembering.",
                requirement: "Complete 50 achievements.",
                category: "Special"
            }
        ];
    }

    registerPlayer(playerId) {
        if (!playerId) {
            return { success: false, message: "Player ID required." };
        }

        if (!this.players[playerId]) {
            this.players[playerId] = {
                unlockedTitles: ["newcomer"],
                equippedTitle: "newcomer",
                history: []
            };
        }

        return {
            success: true,
            profile: this.getPlayerTitles(playerId)
        };
    }

    unlockTitle(playerId, titleId) {
        const player = this.players[playerId];
        const title = this.titles.find(item => item.id === titleId);

        if (!player || !title) {
            return { success: false, message: "Player or title not found." };
        }

        if (player.unlockedTitles.includes(titleId)) {
            return { success: false, message: "Title already unlocked." };
        }

        player.unlockedTitles.push(titleId);

        player.history.push({
            titleId,
            unlockedAt: new Date().toISOString()
        });

        return {
            success: true,
            message: `${title.name} unlocked!`,
            title
        };
    }

    equipTitle(playerId, titleId) {
        const player = this.players[playerId];

        if (!player || !player.unlockedTitles.includes(titleId)) {
            return { success: false, message: "Title is not unlocked." };
        }

        player.equippedTitle = titleId;

        return {
            success: true,
            equippedTitle: this.getTitle(titleId)
        };
    }

    getTitle(titleId) {
        return this.titles.find(item => item.id === titleId) || null;
    }

    getPlayerTitles(playerId) {
        const player = this.players[playerId];

        if (!player) return null;

        return {
            unlockedTitles: player.unlockedTitles.map(id =>
                this.getTitle(id)
            ),
            equippedTitle: this.getTitle(player.equippedTitle),
            totalUnlocked: player.unlockedTitles.length,
            history: [...player.history]
        };
    }

    getAvailableTitles(playerId) {
        const player = this.players[playerId];

        if (!player) return [];

        return this.titles.map(title => ({
            ...title,
            unlocked: player.unlockedTitles.includes(title.id)
        }));
    }

    getTitlesByCategory(category) {
        return this.titles.filter(title => title.category === category);
    }

    getCategories() {
        return [...new Set(this.titles.map(title => title.category))];
    }
}

window.AchievementTitlesSystem = AchievementTitlesSystem;
