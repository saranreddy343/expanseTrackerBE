"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("notification_logs", {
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
      scheduledFor: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      sentAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM("scheduled", "sent", "cancelled"),
        allowNull: false,
        defaultValue: "scheduled",
      },
      message: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      notificationId: {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "expo-notifications local notification identifier",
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

    await queryInterface.addIndex("notification_logs", ["userId"]);
    await queryInterface.addIndex("notification_logs", ["itemId", "itemType"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("notification_logs");
  },
};
