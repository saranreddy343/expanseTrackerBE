"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Transaction extends Model {
    static associate(models) {
      Transaction.belongsTo(models.User, {
        foreignKey: "userId",
        onDelete: "CASCADE",
      });
      Transaction.belongsTo(models.Bank, {
        foreignKey: "bankId",
        onDelete: "SET NULL",
      });
      Transaction.belongsTo(models.Category, {
        foreignKey: "categoryId",
        onDelete: "SET NULL",
      });
    }
  }

  Transaction.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      bankId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      isCash: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      transactionType: DataTypes.STRING,
      transactionAmount: DataTypes.DECIMAL,
      transactionDate: DataTypes.DATE,
      transactionDescription: DataTypes.STRING,
      transactionCategory: DataTypes.STRING,
      transactionStatus: DataTypes.STRING,
      paymentSource: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Transaction",
      tableName: "transactions",
      timestamps: true,
    },
  );

  return Transaction;
};
