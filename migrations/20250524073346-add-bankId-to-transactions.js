"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable("transactions");
    if (!tableDesc.bankId) {
      await queryInterface.addColumn("transactions", "bankId", {
        type: Sequelize.INTEGER,
        references: {
          model: "banks",
          key: "id",
        },
        onDelete: "SET NULL",
        allowNull: false,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("transactions", "bankId");
  },
};
