/* =====================================
   VEYLORA WORLD
   COOKING SYSTEM
   Developer: @yzzimsd
===================================== */

const CookingSystem = {
  recipes: [
    {
      id: "FOOD001",
      name: "Fried Rice",
      cuisine: "Filipino",
      ingredients: ["Rice", "Egg", "Garlic"],
      cookingTime: 15,
      hunger: 35,
      skillRequired: 0
    },
    {
      id: "FOOD002",
      name: "Chicken Adobo",
      cuisine: "Filipino",
      ingredients: ["Chicken", "Soy Sauce", "Vinegar", "Garlic"],
      cookingTime: 40,
      hunger: 55,
      skillRequired: 2
    },
    {
      id: "FOOD003",
      name: "Sushi",
      cuisine: "Japanese",
      ingredients: ["Rice", "Seaweed", "Fish"],
      cookingTime: 35,
      hunger: 45,
      skillRequired: 4
    },
    {
      id: "FOOD004",
      name: "Ramen",
      cuisine: "Japanese",
      ingredients: ["Noodles", "Egg", "Broth"],
      cookingTime: 30,
      hunger: 55,
      skillRequired: 3
    },
    {
      id: "FOOD005",
      name: "Kimchi Fried Rice",
      cuisine: "Korean",
      ingredients: ["Rice", "Kimchi", "Egg"],
      cookingTime: 20,
      hunger: 40,
      skillRequired: 2
    },
    {
      id: "FOOD006",
      name: "Pancakes",
      cuisine: "Western",
      ingredients: ["Flour", "Milk", "Egg"],
      cookingTime: 20,
      hunger: 30,
      skillRequired: 1
    },
    {
      id: "FOOD007",
      name: "Spaghetti",
      cuisine: "Italian",
      ingredients: ["Pasta", "Tomato Sauce", "Cheese"],
      cookingTime: 30,
      hunger: 50,
      skillRequired: 2
    },
    {
      id: "FOOD008",
      name: "Vegetable Salad",
      cuisine: "Healthy",
      ingredients: ["Lettuce", "Tomato", "Cucumber"],
      cookingTime: 10,
      hunger: 25,
      skillRequired: 0
    }
  ],

  playerData: {},

  getRecipes() {
    return this.recipes;
  },

  getRecipe(recipeId) {
    return this.recipes.find(
      recipe => recipe.id === recipeId
    ) || null;
  },

  getPlayerData(playerId) {
    if (!this.playerData[playerId]) {
      this.playerData[playerId] = {
        skill: 0,
        experience: 0,
        mealsCooked: 0,
        preparedMeals: []
      };
    }

    return this.playerData[playerId];
  },

  cook(playerId, recipeId) {
    const recipe = this.getRecipe(recipeId);

    if (!recipe || !playerId) {
      return {
        success: false,
        message: "Invalid recipe."
      };
    }

    const player = this.getPlayerData(playerId);

    if (player.skill < recipe.skillRequired) {
      return {
        success: false,
        message: "Your cooking skill is too low."
      };
    }

    if (!window.InventorySystem) {
      return {
        success: false,
        message: "Inventory system is unavailable."
      };
    }

    const inventory = window.InventorySystem;

    const missing = recipe.ingredients.filter(
      ingredient => {
        const item = inventory.items.find(
          entry => entry.name === ingredient
        );

        return !item || item.quantity < 1;
      }
    );

    if (missing.length > 0) {
      return {
        success: false,
        message: "Missing ingredients.",
        missing
      };
    }

    for (const ingredient of recipe.ingredients) {
      inventory.removeItem(ingredient, 1);
    }

    const experience = 10;

    player.experience += experience;
    player.mealsCooked += 1;

    if (player.experience >= (player.skill + 1) * 50) {
      player.experience = 0;
      player.skill += 1;
    }

    const meal = {
      id: crypto.randomUUID(),
      name: recipe.name,
      cuisine: recipe.cuisine,
      hunger: recipe.hunger,
      cookedAt: new Date().toISOString()
    };

    player.preparedMeals.push(meal);

    inventory.addItem({
      name: recipe.name,
      category: "Food",
      quantity: 1,
      value: 0
    });

    return {
      success: true,
      meal,
      skill: player.skill
    };
  },

  eatMeal(playerId, mealId) {
    const player = this.getPlayerData(playerId);

    const meal = player.preparedMeals.find(
      item => item.id === mealId
    );

    if (!meal) return false;

    if (window.NeedsSystem) {
      window.NeedsSystem.eat(meal.hunger);
    }

    player.preparedMeals = player.preparedMeals.filter(
      item => item.id !== mealId
    );

    return true;
  },

  getSkill(playerId) {
    return this.getPlayerData(playerId).skill;
  },

  getPreparedMeals(playerId) {
    return this.getPlayerData(playerId).preparedMeals;
  },

  reset() {
    this.playerData = {};
  }
};

window.CookingSystem = CookingSystem;
