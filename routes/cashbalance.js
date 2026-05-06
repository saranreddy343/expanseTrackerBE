const express = require("express");
const router = express.Router();
const { CashBalance } = require("../models");

router.post("/", async (req, res) => {
  try {
    const { userId, amount } = req.body;
    if (!userId) {
      return res
        .status(400)
        .json({ success: false, error: "userId is required" });
    }
    // Upsert: update if exists, create if not
    const existing = await CashBalance.findOne({ where: { userId } });
    if (existing) {
      await CashBalance.update({ amount }, { where: { userId } });
      return res
        .status(200)
        .json({ success: true, message: "Cash balance updated" });
    }
    const balance = await CashBalance.create(req.body);
    return res.status(201).json({ success: true, data: balance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get("/:userId", async (req, res) => {
  const userId = req.params.userId;
  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }
  const balances = await CashBalance.findAll({
    where: {
      userId,
    },
  });
  res.json(balances);
});

router.put("/:userId", async (req, res) => {
  await CashBalance.update(req.body, { where: { userId: req.params.userId } });
  res.status(200).json({
    success: true,
    message: "Amount updated successfully",
  });
});

router.delete("/:id", async (req, res) => {
  await CashBalance.destroy({ where: { id: req.params.id } });
  res.status(200).json({
    success: true,
    message: "Amount deleted successfully",
  });
});

module.exports = router;
