"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class NotificationLog extends Model {
    static associate(models) {
      NotificationLog.belongsTo(models.User, {
        foreignKey: "userId",
        onDelete: "CASCADE",
      });
    }
  }

  NotificationLog.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      itemId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      itemType: {
        type: DataTypes.ENUM("emi", "subscription"),
        allowNull: false,
      },
      scheduledFor: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      sentAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("scheduled", "sent", "cancelled"),
        allowNull: false,
        defaultValue: "scheduled",
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      notificationId: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "NotificationLog",
      tableName: "notification_logs",
      timestamps: true,
    },
  );

  return NotificationLog;
};
