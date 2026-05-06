"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("reminder_configs", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onDelete: "CASCADE",
      },
      itemId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      itemType: {
        type: Sequelize.ENUM("emi", "subscription"),
        allowNull: false,
      },
      enabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      daysBefore: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: "[1]",
        comment:
          "JSON array of days-before-due to send reminder, e.g. [7,3,1,0]",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("NOW()"),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("NOW()"),
      },
    });

    await queryInterface.addIndex("reminder_configs", ["userId"]);
    await queryInterface.addIndex("reminder_configs", ["itemId", "itemType"], {
      unique: true,
      name: "reminder_configs_item_unique",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("reminder_configs");
  },
};
