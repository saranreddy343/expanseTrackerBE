"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable("banks");
    if (!tableDesc.expiryDate) {
      await queryInterface.addColumn("banks", "expiryDate", {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    return queryInterface.removeColumn("banks", "expiryDate");
  },
};
