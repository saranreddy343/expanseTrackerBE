const express = require("express");
const router = express.Router();
const { User } = require("../models");

router.post("/", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  const users = await User.findAll({
    where: {
      email: req.query.email,
      password: req.query.password,
    },
  });
  res.json(users);
});

router.put("/:id", async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    await User.update({ name, email, phone }, { where: { id: req.params.id } });
    const updatedUser = await User.findByPk(req.params.id, {
      attributes: ["id", "name", "email", "phone"],
    });
    res.status(200).json({ success: true, data: updatedUser });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  await User.destroy({ where: { id: req.params.id } });
  res.sendStatus(204);
});

module.exports = router;
