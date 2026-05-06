"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("categories", [
      // 🔻 EXPENSE Categories
      {
        categoryName: "Groceries",
        categoryType: "expense",
        categoryIcon: "🛒",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Rent",
        categoryType: "expense",
        categoryIcon: "🏠",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Utilities",
        categoryType: "expense",
        categoryIcon: "💡",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Transportation",
        categoryType: "expense",
        categoryIcon: "🚗",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Entertainment",
        categoryType: "expense",
        categoryIcon: "🎮",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Healthcare",
        categoryType: "expense",
        categoryIcon: "🩺",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Insurance",
        categoryType: "expense",
        categoryIcon: "🛡️",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Subscriptions",
        categoryType: "expense",
        categoryIcon: "📺",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Education",
        categoryType: "expense",
        categoryIcon: "🎓",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Dining Out",
        categoryType: "expense",
        categoryIcon: "🍽️",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Clothing",
        categoryType: "expense",
        categoryIcon: "👕",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Gifts & Donations",
        categoryType: "expense",
        categoryIcon: "🎁",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Travel",
        categoryType: "expense",
        categoryIcon: "✈️",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Pets",
        categoryType: "expense",
        categoryIcon: "🐶",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Loan Payments",
        categoryType: "expense",
        categoryIcon: "💳",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Miscellaneous",
        categoryType: "expense",
        categoryIcon: "📦",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // 🔺 INCOME Categories
      {
        categoryName: "Salary",
        categoryType: "income",
        categoryIcon: "💼",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Freelance",
        categoryType: "income",
        categoryIcon: "🧑‍💻",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Investments",
        categoryType: "income",
        categoryIcon: "📈",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Business",
        categoryType: "income",
        categoryIcon: "🏢",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Rental Income",
        categoryType: "income",
        categoryIcon: "🏘️",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Interest",
        categoryType: "income",
        categoryIcon: "🏦",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Gifts Received",
        categoryType: "income",
        categoryIcon: "🎁",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Refunds",
        categoryType: "income",
        categoryIcon: "🔄",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryName: "Other Income",
        categoryType: "income",
        categoryIcon: "💰",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("categories", null, {});
  },
};
