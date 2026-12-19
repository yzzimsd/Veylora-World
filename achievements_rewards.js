/* =====================================
   VEYLORA WORLD
   ACHIEVEMENT REWARDS SYSTEM
   Developer: @yzzimsd
===================================== */

const AchievementRewardsSystem = {
  balances: {},

  catalog: [
    {
      id: "reward_001",
      name: "Pastel Hoodie",
      category: "Clothing",
      price: 100,
      description: "A cozy pastel hoodie."
    },
    {
      id: "reward_002",
      name: "Star Hair Clip",
      category: "Accessory",
      price: 75,
      description: "A cute star-shaped hair clip."
    },
    {
      id: "reward_003",
      name: "Lavender Room Set",
      category: "Furniture",
      price: 250,
      description: "A lavender-themed dorm decoration set."
    },
    {
      id: "reward_004",
      name: "Golden Name Frame",
      category: "Profile",
      price: 150,
      description: "A special profile frame."
    },
    {
      id: "reward_005",
      name: "Campus Celebrity Title",
      category: "Title",
      price: 300,
      description: "Show off your campus reputation."
    },
    {
      id: "reward_006",
      name: "Flower Garden Decor",
      category: "Furniture",
      price: 200,
      description: "A decorative flower garden."
    }
  ],

  getAccount(playerId) {
    if (!this.balances[playerId]) {
      this.balances[playerId] = {
        points: 0,
        ownedRewards: [],
        history: []
      };
    }

    return this.balances[playerId];
  },

  getPoints(playerId) {
    return this.getAccount(playerId).points;
  },

  addPoints(playerId, amount, reason = "Activity Reward") {
    amount = Number(amount);

    if (
      !playerId ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return false;
    }

    const account = this.getAccount(playerId);

    account.points += amount;

    account.history.push({
      type: "Earned",
      amount,
      reason,
      date: new Date().toISOString()
    });

    return account.points;
  },

  getCatalog(category = null) {
    return this.catalog.filter(item =>
      !category || item.category === category
    );
  },

  redeem(playerId, rewardId) {
    const account = this.getAccount(playerId);

    const reward = this.catalog.find(
      item => item.id === rewardId
    );

    if (!reward) {
      return {
        success: false,
        message: "Reward not found."
      };
    }

    if (account.ownedRewards.includes(rewardId)) {
      return {
        success: false,
        message: "You already own this reward."
      };
    }

    if (account.points < reward.price) {
      return {
        success: false,
        message: "Not enough Loop Points."
      };
    }

    account.points -= reward.price;
    account.ownedRewards.push(rewardId);

    account.history.push({
      type: "Redeemed",
      rewardId,
      rewardName: reward.name,
      amount: reward.price,
      date: new Date().toISOString()
    });

    return {
      success: true,
      reward,
      remainingPoints: account.points
    };
  },

  getOwnedRewards(playerId) {
    const account = this.getAccount(playerId);

    return this.catalog.filter(item =>
      account.ownedRewards.includes(item.id)
    );
  },

  getHistory(playerId) {
    return [...this.getAccount(playerId).history];
  }
};

window.AchievementRewardsSystem = AchievementRewardsSystem;
