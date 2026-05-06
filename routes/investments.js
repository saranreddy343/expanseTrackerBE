const express = require("express");
const router = express.Router();
const { Investment } = require("../models");

router.post("/", async (req, res) => {
  try {
    const investment = await Investment.create(req.body);
    res.status(201).json({ success: true, data: investment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const items = await Investment.findAll({
      where: { userId: req.params.userId },
      order: [["updatedAt", "DESC"]],
    });

    const totals = items.reduce(
      (acc, item) => {
        const plain = item.get({ plain: true });
        const currentValue =
          Number(plain.quantity) * Number(plain.currentPrice);

        acc.total += currentValue;
        if (plain.assetType === "stock") acc.stocks += currentValue;
        if (plain.assetType === "mutual_fund") acc.mutualFunds += currentValue;
        if (plain.assetType === "other") acc.others += currentValue;

        return acc;
      },
      { total: 0, stocks: 0, mutualFunds: 0, others: 0 },
    );

    res.status(200).json({
      success: true,
      data: {
        items,
        summary: totals,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    await Investment.update(req.body, { where: { id: req.params.id } });
    res.status(200).json({ success: true, message: "Investment updated" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await Investment.destroy({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: "Investment deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
