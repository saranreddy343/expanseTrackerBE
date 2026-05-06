const express = require("express");
const router = express.Router();
const { Budget, Transaction, sequelize } = require("../models");

// GET /budgets/:userId — list all budgets with current month spending
router.get("/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isFinite(userId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid userId" });
    }
    const budgets = await Budget.findAll({
      where: { userId },
      order: [["createdAt", "ASC"]],
    });

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
    );

    // Get category-level spending for the month
    const spending = await sequelize.query(
      `SELECT LOWER("transactionCategory") AS category, SUM("transactionAmount") AS spent
       FROM transactions
       WHERE "userId" = :userId
         AND "transactionType" = 'Debit'
         AND "transactionDate" >= :monthStart
         AND "transactionDate" <= :monthEnd
       GROUP BY LOWER("transactionCategory")`,
      {
        replacements: { userId, monthStart, monthEnd },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    const spendMap = {};
    spending.forEach((s) => {
      spendMap[s.category] = Number(s.spent || 0);
    });

    const enriched = budgets.map((b) => {
      const plain = b.get({ plain: true });
      const spent = spendMap[plain.name.toLowerCase()] || 0;
      return { ...plain, budgetAmount: Number(plain.budgetAmount), spent };
    });

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    console.error("Budget GET error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// POST /budgets — create budget
router.post("/", async (req, res) => {
  try {
    const budget = await Budget.create(req.body);
    res.status(201).json({ success: true, data: budget });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /budgets/:id — update budget
router.put("/:id", async (req, res) => {
  try {
    const [updated] = await Budget.update(req.body, {
      where: { id: req.params.id },
    });
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Budget not found" });
    }
    res.status(200).json({ success: true, message: "Budget updated" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /budgets/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Budget.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Budget not found" });
    }
    res.status(200).json({ success: true, message: "Budget deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
