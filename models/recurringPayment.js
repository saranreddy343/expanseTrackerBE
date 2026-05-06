"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class RecurringPayment extends Model {
    static associate(models) {
      RecurringPayment.belongsTo(models.User, {
        foreignKey: "userId",
        onDelete: "CASCADE",
      });
    }
  }

  RecurringPayment.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      paymentType: {
        type: DataTypes.ENUM("emi", "subscription"),
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL,
        allowNull: false,
        defaultValue: 0,
      },
      dueDate: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      frequency: {
        type: DataTypes.ENUM("monthly", "quarterly", "yearly", "custom"),
        allowNull: false,
        defaultValue: "monthly",
      },
      status: {
        type: DataTypes.ENUM("active", "paused", "completed"),
        allowNull: false,
        defaultValue: "active",
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "RecurringPayment",
      tableName: "recurring_payments",
      timestamps: true,
    },
  );

  return RecurringPayment;
};
