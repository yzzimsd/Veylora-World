/* =====================================
   VEYLORA WORLD
   BUSINESS MANAGEMENT SYSTEM
   Developer: @yzzimsd
===================================== */

const BusinessSystem = {
  catalog: [
    {
      id: "BIZ001",
      name: "Little Bloom",
      type: "Flower Shop",
      price: 350000,
      reputation: 50
    },
    {
      id: "BIZ002",
      name: "Cloud Nine Cafe",
      type: "Cafe",
      price: 650000,
      reputation: 50
    },
    {
      id: "BIZ003",
      name: "Sweet Moments",
      type: "Dessert Shop",
      price: 500000,
      reputation: 50
    },
    {
      id: "BIZ004",
      name: "Veylora Boutique",
      type: "Clothing Store",
      price: 1200000,
      reputation: 50
    },
    {
      id: "BIZ005",
      name: "Golden Spoon",
      type: "Restaurant",
      price: 1800000,
      reputation: 50
    },
    {
      id: "BIZ006",
      name: "Fresh Market",
      type: "Supermarket",
      price: 2500000,
      reputation: 50
    }
  ],

  ownedBusinesses: {},

  getCatalog() {
    return this.catalog;
  },

  findBusiness(businessId) {
    return this.catalog.find(
      business => business.id === businessId
    ) || null;
  },

  purchaseBusiness(playerId, businessId) {
    const business = this.findBusiness(businessId);

    if (!business || !playerId) return {
      success: false,
      message: "Business not found."
    };

    if (!window.BankSystem) return {
      success: false,
      message: "Bank system unavailable."
    };

    const payment = window.BankSystem.pay(
      playerId,
      business.price,
      "Business purchase: " + business.name
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    const owned = {
      id: crypto.randomUUID(),
      businessId,
      ownerId: playerId,
      name: business.name,
      type: business.type,
      reputation: business.reputation,
      employees: [],
      products: [],
      sales: [],
      expenses: [],
      level: 1,
      open: false,
      balance: 0
    };

    if (!this.ownedBusinesses[playerId]) {
      this.ownedBusinesses[playerId] = [];
    }

    this.ownedBusinesses[playerId].push(owned);

    return {
      success: true,
      business: owned
    };
  },

  getOwnedBusinesses(playerId) {
    return this.ownedBusinesses[playerId] || [];
  },

  getOwnedBusiness(playerId, businessId) {
    return this.getOwnedBusinesses(playerId).find(
      business => business.id === businessId
    ) || null;
  },

  openBusiness(playerId, businessId) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business) return false;

    business.open = true;
    return true;
  },

  closeBusiness(playerId, businessId) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business) return false;

    business.open = false;
    return true;
  },

  hireEmployee(playerId, businessId, employee) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business || !employee || !employee.id) {
      return false;
    }

    if (business.employees.some(
      person => person.id === employee.id
    )) {
      return false;
    }

    business.employees.push({
      ...employee,
      salary: employee.salary || 500,
      hiredAt: new Date().toISOString()
    });

    return true;
  },

  fireEmployee(playerId, businessId, employeeId) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business) return false;

    business.employees = business.employees.filter(
      employee => employee.id !== employeeId
    );

    return true;
  },

  addProduct(playerId, businessId, product) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business || !product || !product.name) {
      return false;
    }

    business.products.push({
      id: crypto.randomUUID(),
      name: product.name,
      price: Number(product.price) || 0,
      stock: Number(product.stock) || 0
    });

    return true;
  },

  recordSale(playerId, businessId, productId, quantity) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business || !business.open || quantity <= 0) {
      return false;
    }

    const product = business.products.find(
      item => item.id === productId
    );

    if (!product || product.stock < quantity) {
      return false;
    }

    const total = product.price * quantity;

    product.stock -= quantity;
    business.balance += total;

    const sale = {
      id: crypto.randomUUID(),
      product: product.name,
      quantity,
      total,
      date: new Date().toISOString()
    };

    business.sales.push(sale);

    return {
      success: true,
      sale
    };
  },

  recordExpense(playerId, businessId, description, amount) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business || amount <= 0 ||
        business.balance < amount) {
      return false;
    }

    business.balance -= amount;

    business.expenses.push({
      description,
      amount,
      date: new Date().toISOString()
    });

    return true;
  },

  getFinancialReport(playerId, businessId) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business) return null;

    const revenue = business.sales.reduce(
      (sum, sale) => sum + sale.total,
      0
    );

    const expenses = business.expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    return {
      revenue,
      expenses,
      balance: business.balance,
      netProfit: revenue - expenses
    };
  },

  upgradeBusiness(playerId, businessId) {
    const business = this.getOwnedBusiness(
      playerId,
      businessId
    );

    if (!business) return false;

    business.level += 1;
    business.reputation = Math.min(
      100,
      business.reputation + 5
    );

    return true;
  }
};

window.BusinessSystem = BusinessSystem;
