const express = require("express");
const router = express.Router();
const { Category } = require("../models");

router.post("/", async (req, res) => {
  const category = await Category.create(req.body);
  res.json(category);
});

router.get("/", async (req, res) => {
  try {
    const categories = await Category.findAll();
    res.status(200).json(categories);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  await Category.update(req.body, { where: { id: req.params.id } });
  res.sendStatus(204);
});

router.delete("/:id", async (req, res) => {
  await Category.destroy({ where: { id: req.params.id } });
  res.sendStatus(204);
});

module.exports = router;
