"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CashBalance extends Model {
    static associate(models) {
      CashBalance.belongsTo(models.User, {
        foreignKey: "userId",
        onDelete: "CASCADE",
      });
    }
  }

  CashBalance.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      amount: DataTypes.DECIMAL,
      currency: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "CashBalance",
      tableName: "cashBalance",
      timestamps: true,
    }
  );

  return CashBalance;
};
