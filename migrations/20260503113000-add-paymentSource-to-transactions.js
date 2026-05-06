"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable("transactions");

    if (!tableDesc.paymentSource) {
      await queryInterface.addColumn("transactions", "paymentSource", {
        type: Sequelize.STRING,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const tableDesc = await queryInterface.describeTable("transactions");

    if (tableDesc.paymentSource) {
      await queryInterface.removeColumn("transactions", "paymentSource");
    }
  },
};
