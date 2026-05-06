const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { User } = require("../models");

/**
 * POST /auth/google
 * Body: { email, name, googleId }
 * Finds or creates user, returns user data
 */
router.post("/", async (req, res) => {
  try {
    const { email, name, googleId } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    let user = await User.findOne({ where: { email: email.toLowerCase() } });

    if (!user) {
      // Create account with a random secure password (Google users don't need one)
      const randomPassword = await bcrypt.hash(
        crypto.randomBytes(24).toString("hex"),
        10,
      );
      user = await User.create({
        name: name || email.split("@")[0],
        email: email.toLowerCase(),
        password: randomPassword,
        phone: "",
      });
    }

    return res.status(200).json({
      success: true,
      data: [
        {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      ],
    });
  } catch (error) {
    console.error("Google auth error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Authentication failed" });
  }
});

module.exports = router;
