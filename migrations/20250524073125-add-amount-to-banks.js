"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable("banks");
    if (!tableDesc.amount) {
      await queryInterface.addColumn("banks", "amount", {
        type: Sequelize.DECIMAL,
        allowNull: true,
        defaultValue: 0.0,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    return queryInterface.removeColumn("banks", "amount");
  },
};
