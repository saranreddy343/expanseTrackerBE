"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Investment extends Model {
    static associate(models) {
      Investment.belongsTo(models.User, {
        foreignKey: "userId",
        onDelete: "CASCADE",
      });
    }
  }

  Investment.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      assetType: {
        type: DataTypes.ENUM("stock", "mutual_fund", "other"),
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      symbol: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      quantity: {
        type: DataTypes.DECIMAL,
        allowNull: false,
        defaultValue: 0,
      },
      buyPrice: {
        type: DataTypes.DECIMAL,
        allowNull: false,
        defaultValue: 0,
      },
      currentPrice: {
        type: DataTypes.DECIMAL,
        allowNull: false,
        defaultValue: 0,
      },
      institution: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Investment",
      tableName: "investments",
      timestamps: true,
    },
  );

  return Investment;
};
