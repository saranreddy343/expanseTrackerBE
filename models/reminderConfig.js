"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ReminderConfig extends Model {
    static associate(models) {
      ReminderConfig.belongsTo(models.User, {
        foreignKey: "userId",
        onDelete: "CASCADE",
      });
    }

    getDaysBeforeArray() {
      try {
        return JSON.parse(this.daysBefore);
      } catch {
        return [1];
      }
    }
  }

  ReminderConfig.init(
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
      enabled: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      daysBefore: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "[1]",
        get() {
          const raw = this.getDataValue("daysBefore");
          try {
            return JSON.parse(raw);
          } catch {
            return [1];
          }
        },
        set(val) {
          this.setDataValue(
            "daysBefore",
            Array.isArray(val) ? JSON.stringify(val) : val,
          );
        },
      },
    },
    {
      sequelize,
      modelName: "ReminderConfig",
      tableName: "reminder_configs",
      timestamps: true,
    },
  );

  return ReminderConfig;
};
