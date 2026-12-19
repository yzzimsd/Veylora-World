/* =====================================
   VEYLORA WORLD
   MYBANK SYSTEM
   Developer: @yzzimsd
===================================== */

const BankSystem = {
  accounts: [],

  transactions: [],

  createAccount(playerId, initialBalance = 3000) {
    if (this.getAccount(playerId)) return false;

    const account = {
      playerId,
      balance: initialBalance,
      savings: 0,
      createdAt: new Date().toISOString()
    };

    this.accounts.push(account);

    return account;
  },

  getAccount(playerId) {
    return this.accounts.find(
      account => account.playerId === playerId
    ) || null;
  },

  recordTransaction(playerId, type, amount, description) {
    const transaction = {
      id: crypto.randomUUID(),
      playerId,
      type,
      amount,
      description,
      date: new Date().toISOString()
    };

    this.transactions.push(transaction);

    return transaction;
  },

  deposit(playerId, amount) {
    const account = this.getAccount(playerId);

    if (!account || amount <= 0) return false;

    account.balance += amount;

    return this.recordTransaction(
      playerId,
      "Deposit",
      amount,
      "Money deposited"
    );
  },

  withdraw(playerId, amount) {
    const account = this.getAccount(playerId);

    if (!account || amount <= 0) return false;
    if (account.balance < amount) return false;

    account.balance -= amount;

    return this.recordTransaction(
      playerId,
      "Withdrawal",
      amount,
      "Money withdrawn"
    );
  },

  receiveMoney(playerId, amount, source = "Received money") {
    const account = this.getAccount(playerId);

    if (!account || amount <= 0) return false;

    account.balance += amount;

    return this.recordTransaction(
      playerId,
      "Income",
      amount,
      source
    );
  },

  pay(playerId, amount, description = "Payment") {
    const account = this.getAccount(playerId);

    if (!account || amount <= 0) return false;
    if (account.balance < amount) {
      return {
        success: false,
        message: "Insufficient balance."
      };
    }

    account.balance -= amount;

    this.recordTransaction(
      playerId,
      "Payment",
      amount,
      description
    );

    return {
      success: true,
      remainingBalance: account.balance
    };
  },

  sendMoney(senderId, receiverId, amount) {
    const sender = this.getAccount(senderId);
    const receiver = this.getAccount(receiverId);

    if (!sender || !receiver) return false;
    if (senderId === receiverId || amount <= 0) return false;
    if (sender.balance < amount) return false;

    sender.balance -= amount;
    receiver.balance += amount;

    this.recordTransaction(
      senderId,
      "Transfer Sent",
      amount,
      "Money sent to " + receiverId
    );

    this.recordTransaction(
      receiverId,
      "Transfer Received",
      amount,
      "Money received from " + senderId
    );

    return true;
  },

  saveMoney(playerId, amount) {
    const account = this.getAccount(playerId);

    if (!account || amount <= 0) return false;
    if (account.balance < amount) return false;

    account.balance -= amount;
    account.savings += amount;

    return this.recordTransaction(
      playerId,
      "Savings Deposit",
      amount,
      "Money transferred to savings"
    );
  },

  withdrawSavings(playerId, amount) {
    const account = this.getAccount(playerId);

    if (!account || amount <= 0) return false;
    if (account.savings < amount) return false;

    account.savings -= amount;
    account.balance += amount;

    return this.recordTransaction(
      playerId,
      "Savings Withdrawal",
      amount,
      "Money withdrawn from savings"
    );
  },

  giveAllowance(playerId, amount = 5000) {
    return this.receiveMoney(
      playerId,
      amount,
      "Monthly allowance from parents"
    );
  },

  paySalary(playerId, amount) {
    return this.receiveMoney(
      playerId,
      amount,
      "Employment salary"
    );
  },

  getTransactions(playerId) {
    return this.transactions.filter(
      transaction => transaction.playerId === playerId
    );
  },

  getBalance(playerId) {
    const account = this.getAccount(playerId);

    return account ? account.balance : 0;
  },

  getTotalMoney(playerId) {
    const account = this.getAccount(playerId);

    return account
      ? account.balance + account.savings
      : 0;
  }
};

window.BankSystem = BankSystem;
