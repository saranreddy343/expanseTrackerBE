const express = require("express");
const router = express.Router();
const { Bank } = require("../models");

router.post("/", async (req, res) => {
  const bank = await Bank.create(req.body);
  res.json(bank);
});

router.get("/:userId", async (req, res) => {
  const banks = await Bank.findAll({ where: { userId: req.params.userId } });

  const bankData = banks.map((bank) => bank.get({ plain: true }));
  console.log("banlkd->", bankData);

  res.status(200).json({
    success: true,
    message: "Banks fetched successfully",
    data: bankData,
  });
});

router.put("/:id", async (req, res) => {
  await Bank.update(req.body, { where: { id: req.params.id } });
  res.sendStatus(204);
});

router.delete("/:id", async (req, res) => {
  await Bank.destroy({ where: { id: req.params.id } });
  res.sendStatus(204);
});

module.exports = router;
