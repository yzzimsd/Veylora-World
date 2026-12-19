/* =====================================
   VEYLORA WORLD
   SHOPPING SYSTEM
   Developer: @yzzimsd
===================================== */

const ShoppingSystem = {
  stores: [
    {
      id: "STORE001",
      name: "Veylora Supermarket",
      category: "Supermarket",
      products: [
        { id: "P001", name: "Bread", price: 55, category: "Food" },
        { id: "P002", name: "Milk", price: 85, category: "Food" },
        { id: "P003", name: "Rice", price: 65, category: "Food" },
        { id: "P004", name: "Eggs", price: 110, category: "Food" },
        { id: "P005", name: "Shampoo", price: 120, category: "Personal Care" },
        { id: "P006", name: "Toothpaste", price: 75, category: "Personal Care" }
      ]
    },
    {
      id: "STORE002",
      name: "Veylora Fashion",
      category: "Clothing",
      products: [
        { id: "P007", name: "Casual Shirt", price: 450, category: "Clothing" },
        { id: "P008", name: "Jeans", price: 750, category: "Clothing" },
        { id: "P009", name: "Summer Dress", price: 950, category: "Clothing" },
        { id: "P010", name: "Sneakers", price: 1200, category: "Shoes" },
        { id: "P011", name: "Handbag", price: 1500, category: "Accessories" }
      ]
    },
    {
      id: "STORE003",
      name: "Beauty Corner",
      category: "Cosmetics",
      products: [
        { id: "P012", name: "Lip Tint", price: 180, category: "Makeup" },
        { id: "P013", name: "Face Cleanser", price: 250, category: "Skincare" },
        { id: "P014", name: "Perfume", price: 650, category: "Fragrance" }
      ]
    },
    {
      id: "STORE004",
      name: "Campus Bookstore",
      category: "Books",
      products: [
        { id: "P015", name: "Notebook", price: 45, category: "School Supplies" },
        { id: "P016", name: "Ballpen", price: 15, category: "School Supplies" },
        { id: "P017", name: "Programming Book", price: 550, category: "Books" }
      ]
    },
    {
      id: "STORE005",
      name: "Tech Haven",
      category: "Electronics",
      products: [
        { id: "P018", name: "Headphones", price: 850, category: "Gadgets" },
        { id: "P019", name: "Keyboard", price: 950, category: "Gadgets" },
        { id: "P020", name: "Smartphone", price: 12000, category: "Gadgets" }
      ]
    }
  ],

  carts: {},
  orders: [],

  getStores() {
    return this.stores;
  },

  findStore(storeId) {
    return this.stores.find(
      store => store.id === storeId
    ) || null;
  },

  getProducts(storeId) {
    const store = this.findStore(storeId);

    return store ? store.products : [];
  },

  findProduct(storeId, productId) {
    const store = this.findStore(storeId);

    if (!store) return null;

    return store.products.find(
      product => product.id === productId
    ) || null;
  },

  addToCart(playerId, storeId, productId, quantity = 1) {
    const product = this.findProduct(storeId, productId);

    if (!product || !playerId || !Number.isInteger(quantity) || quantity <= 0) {
      return false;
    }

    if (!this.carts[playerId]) {
      this.carts[playerId] = {};
    }

    if (!this.carts[playerId][storeId]) {
      this.carts[playerId][storeId] = [];
    }

    const cart = this.carts[playerId][storeId];

    const existing = cart.find(
      item => item.productId === productId
    );

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        productId,
        name: product.name,
        price: product.price,
        quantity
      });
    }

    return true;
  },

  getCart(playerId, storeId) {
    return this.carts[playerId]?.[storeId] || [];
  },

  getCartTotal(playerId, storeId) {
    return this.getCart(playerId, storeId).reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  },

  removeFromCart(playerId, storeId, productId) {
    const cart = this.getCart(playerId, storeId);

    if (!cart.length) return false;

    this.carts[playerId][storeId] = cart.filter(
      item => item.productId !== productId
    );

    return true;
  },

  checkout(playerId, storeId) {
    const cart = this.getCart(playerId, storeId);

    if (!cart.length) {
      return {
        success: false,
        message: "Your shopping cart is empty."
      };
    }

    const total = this.getCartTotal(playerId, storeId);

    if (!window.BankSystem) {
      return {
        success: false,
        message: "Bank system is unavailable."
      };
    }

    const payment = window.BankSystem.pay(
      playerId,
      total,
      "Shopping purchase"
    );

    if (!payment || payment.success !== true) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    const order = {
      id: crypto.randomUUID(),
      playerId,
      storeId,
      items: cart.map(item => ({ ...item })),
      total,
      status: "Purchased",
      purchasedAt: new Date().toISOString()
    };

    this.orders.push(order);

    this.carts[playerId][storeId] = [];

    if (window.InventorySystem) {
      order.items.forEach(item => {
        window.InventorySystem.addItem({
          name: item.name,
          category: "Shopping",
          quantity: item.quantity,
          value: item.price
        });
      });
    }

    return {
      success: true,
      order,
      remainingBalance: payment.remainingBalance
    };
  },

  getPurchaseHistory(playerId) {
    return this.orders.filter(
      order => order.playerId === playerId
    );
  }
};

window.ShoppingSystem = ShoppingSystem;
