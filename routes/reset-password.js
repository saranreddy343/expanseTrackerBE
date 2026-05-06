const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { User } = require("../models");

/**
 * POST /auth/reset-password
 * Body: { email, otp, newPassword }
 * Verifies OTP and updates the user's password
 */
router.post("/", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Email, OTP, and new password are required",
        });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Password must be at least 6 characters",
        });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase() } });

    if (!user || !user.resetToken || !user.resetTokenExpiry) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired reset code" });
    }

    // Check OTP match and expiry
    if (user.resetToken !== otp.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid reset code" });
    }

    if (new Date() > new Date(user.resetTokenExpiry)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Reset code has expired. Please request a new one.",
        });
    }

    // Update password and clear reset token
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    return res.json({ success: true, message: "Password reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Failed to reset password. Please try again.",
      });
  }
});

module.exports = router;
