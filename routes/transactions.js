const express = require("express");
const router = express.Router();
const { Transaction, Bank, CashBalance, sequelize } = require("../models");

router.post("/", async (req, res) => {
  try {
    const { isCash, transactionType, transactionAmount, userId } = req.body;

    // For cash transactions bankId must be null
    const payload = { ...req.body, bankId: isCash ? null : req.body.bankId };
    const txn = await Transaction.create(payload);

    // Auto-adjust cash balance for cash transactions
    if (isCash && userId && transactionAmount) {
      const amount = parseFloat(transactionAmount);
      const existing = await CashBalance.findOne({ where: { userId } });
      const current = existing ? parseFloat(existing.amount || 0) : 0;
      const updated =
        transactionType === "Debit"
          ? Math.max(0, current - amount)
          : current + amount;
      if (existing) {
        await CashBalance.update({ amount: updated }, { where: { userId } });
      } else {
        await CashBalance.create({ userId, amount: updated });
      }
    }

    res.json({ success: true, data: txn });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get("/", async (req, res) => {
  const txns = await Transaction.findAll();
  res.json(txns);
});

router.get("/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isFinite(userId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid userId" });
    }

    let results = [];
    try {
      results = await sequelize.query(
        `SELECT categories."categoryName",categories."categoryIcon",SUM(transactions."transactionAmount") as amount
            FROM transactions
            LEFT JOIN categories
            ON transactions."categoryId" = categories.id
            WHERE transactions."userId" = :userId GROUP BY transactions."categoryId",categories."id"`,
        {
          replacements: { userId },
          type: sequelize.QueryTypes.SELECT,
        },
      );
    } catch (categoryError) {
      console.error("Category aggregate query error:", categoryError);
      results = [];
    }

    let txns = [];
    try {
      txns = await Transaction.findAll({
        where: { userId },
        include: [
          {
            model: Bank,
            attributes: ["bankName"],
            required: false,
          },
        ],
        order: [["transactionDate", "DESC"]],
        limit: 20,
      });
    } catch (txnJoinError) {
      console.error("Transaction query with bank join failed:", txnJoinError);
      txns = await Transaction.findAll({
        where: { userId },
        order: [["transactionDate", "DESC"]],
        limit: 20,
      });
    }

    const parsedTransactions = txns.map((txn) => {
      const json = txn.toJSON();
      return {
        ...json,
        bankName: json.Bank?.bankName || null,
      };
    });

    res.status(200).json({
      success: true,
      message: "Grouped transactions by category fetched successfully",
      data: {
        categoriesData: results,
        trasactionData: parsedTransactions,
        transactionData: parsedTransactions,
      },
    });
  } catch (error) {
    console.error("Raw query error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.get("/summary/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1; // 1-12
    const year = parseInt(req.query.year) || now.getFullYear();

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const results = await sequelize.query(
      `SELECT
        COALESCE(SUM(CASE WHEN "transactionType" = 'Credit' THEN "transactionAmount" ELSE 0 END), 0) AS "totalIncome",
        COALESCE(SUM(CASE WHEN "transactionType" = 'Debit' THEN "transactionAmount" ELSE 0 END), 0) AS "totalExpense"
       FROM transactions
       WHERE "userId" = :userId
         AND "transactionDate" >= :startOfMonth
         AND "transactionDate" <= :endOfMonth`,
      {
        replacements: { userId, startOfMonth, endOfMonth },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    const label = new Date(year, month - 1, 1).toLocaleString("default", {
      month: "long",
      year: "numeric",
    });
    console.log("Monthly Summary Results:", results);

    res.status(200).json({
      success: true,
      data: {
        totalIncome: Number(results[0]?.totalIncome || 0),
        totalExpense: Number(results[0]?.totalExpense || 0),
        month: label,
      },
    });
  } catch (error) {
    console.error("Summary error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.get("/upcoming/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isFinite(userId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid userId" });
    }

    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1; // 1-12
    const year = parseInt(req.query.year) || now.getFullYear();

    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);

    const monthStartDate = new Date(year, month - 1, 1);
    const monthEndDate = new Date(year, month, 0, 23, 59, 59, 999);
    const effectiveStartDate =
      monthStartDate > startDate ? monthStartDate : startDate;

    const items = await sequelize.query(
      `SELECT
        id,
        "transactionDescription",
        "transactionCategory",
        "transactionAmount",
        "transactionDate",
        CASE
          WHEN LOWER(COALESCE("transactionCategory", '')) LIKE '%subscription%' THEN 'Subscription'
          WHEN LOWER(COALESCE("transactionCategory", '')) LIKE '%loan%'
            OR LOWER(COALESCE("transactionCategory", '')) LIKE '%emi%'
          THEN 'EMI'
          ELSE 'EMI / Subscription'
        END AS "dueType"
      FROM transactions
      WHERE "userId" = :userId
        AND "transactionType" = 'Debit'
        AND "transactionDate" >= :effectiveStartDate
        AND "transactionDate" <= :monthEndDate
        AND (
          LOWER(COALESCE("transactionCategory", '')) LIKE '%subscription%'
          OR LOWER(COALESCE("transactionCategory", '')) LIKE '%loan%'
          OR LOWER(COALESCE("transactionCategory", '')) LIKE '%emi%'
        )
      ORDER BY "transactionDate" ASC
      LIMIT 20`,
      {
        replacements: { userId, effectiveStartDate, monthEndDate },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    const totals = items.reduce(
      (acc, item) => {
        const amount = Number(item.transactionAmount || 0);
        acc.totalAmount += amount;
        if (item.dueType === "Subscription") acc.subscriptionCount += 1;
        if (item.dueType === "EMI") acc.emiCount += 1;
        return acc;
      },
      { totalAmount: 0, emiCount: 0, subscriptionCount: 0 },
    );

    res.status(200).json({
      success: true,
      data: {
        month,
        year,
        totalCount: items.length,
        totalAmount: totals.totalAmount,
        emiCount: totals.emiCount,
        subscriptionCount: totals.subscriptionCount,
        items,
      },
    });
  } catch (error) {
    console.error("Upcoming dues error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.get("/export-all/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isFinite(userId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid userId" });
    }

    const txns = await Transaction.findAll({
      where: { userId },
      include: [{ model: Bank, attributes: ["bankName"], required: false }],
      order: [["transactionDate", "DESC"]],
    });

    const data = txns.map((txn) => {
      const json = txn.toJSON();
      return { ...json, bankName: json.Bank?.bankName || null };
    });

    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Export all transactions error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const [updated] = await Transaction.update(req.body, {
      where: { id: req.params.id },
    });
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Transaction not found" });
    }
    res.status(200).json({ success: true, message: "Transaction updated" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Transaction.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Transaction not found" });
    }
    res.status(200).json({ success: true, message: "Transaction deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// GET /transactions/analytics/:userId?period=month|quarter|year
router.get("/analytics/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isFinite(userId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid userId" });
    }
    const period = req.query.period || "month"; // month | quarter | year
    const now = new Date();

    // Build 6-period trend data
    const trendPoints = [];
    const numPeriods = 6;
    for (let i = numPeriods - 1; i >= 0; i--) {
      let start, end, label;
      if (period === "month") {
        start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        end = new Date(
          now.getFullYear(),
          now.getMonth() - i + 1,
          0,
          23,
          59,
          59,
        );
        label = start.toLocaleString("default", { month: "short" });
      } else if (period === "quarter") {
        const qOffset = i;
        const qMonth = now.getMonth() - qOffset * 3;
        start = new Date(now.getFullYear(), qMonth, 1);
        end = new Date(now.getFullYear(), qMonth + 3, 0, 23, 59, 59);
        const qNum = Math.floor(start.getMonth() / 3) + 1;
        label = `Q${qNum} '${String(start.getFullYear()).slice(2)}`;
      } else {
        // year
        const yr = now.getFullYear() - i;
        start = new Date(yr, 0, 1);
        end = new Date(yr, 11, 31, 23, 59, 59);
        label = String(yr);
      }
      const rows = await sequelize.query(
        `SELECT
          COALESCE(SUM(CASE WHEN "transactionType"='Credit' THEN "transactionAmount" ELSE 0 END),0) AS income,
          COALESCE(SUM(CASE WHEN "transactionType"='Debit' THEN "transactionAmount" ELSE 0 END),0) AS expense
         FROM transactions
         WHERE "userId"=:userId AND "transactionDate">=:start AND "transactionDate"<=:end`,
        {
          replacements: { userId, start, end },
          type: sequelize.QueryTypes.SELECT,
        },
      );
      trendPoints.push({
        label,
        income: Number(rows[0]?.income || 0),
        expense: Number(rows[0]?.expense || 0),
        value: Number(rows[0]?.expense || 0),
      });
    }

    // Category breakdown for current period
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
    );
    const catRows = await sequelize.query(
      `SELECT categories."categoryName" AS name, SUM(transactions."transactionAmount") AS spent
       FROM transactions
       LEFT JOIN categories ON transactions."categoryId" = categories.id
       WHERE transactions."userId"=:userId
         AND transactions."transactionType"='Debit'
         AND transactions."transactionDate">=:monthStart
         AND transactions."transactionDate"<=:monthEnd
       GROUP BY categories."categoryName"
       ORDER BY spent DESC
       LIMIT 8`,
      {
        replacements: { userId, monthStart, monthEnd },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    res.status(200).json({
      success: true,
      data: {
        trend: trendPoints,
        categoryBreakdown: catRows.map((r) => ({
          name: r.name || "Other",
          spent: Number(r.spent || 0),
        })),
      },
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

module.exports = router;
