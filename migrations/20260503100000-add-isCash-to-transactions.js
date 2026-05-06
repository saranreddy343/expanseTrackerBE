"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable("transactions");

    // Add isCash column if it doesn't exist
    if (!tableDesc.isCash) {
      await queryInterface.addColumn("transactions", "isCash", {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      });
    }

    // Allow bankId to be null (for cash transactions)
    if (tableDesc.bankId) {
      await queryInterface.changeColumn("transactions", "bankId", {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "banks",
          key: "id",
        },
        onDelete: "SET NULL",
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable("transactions");
    if (tableDesc.isCash) {
      await queryInterface.removeColumn("transactions", "isCash");
    }
  },
};
