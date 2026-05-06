const express = require("express");
const router = express.Router();
const { ReminderConfig, NotificationLog } = require("../models");
const { Op } = require("sequelize");

// ─── Reminder Configs ────────────────────────────────────────────────────────

/**
 * GET /reminders/configs?userId=X
 * Get all reminder configs for a user
 */
router.get("/configs", async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ message: "userId is required" });
  try {
    const configs = await ReminderConfig.findAll({
      where: { userId: parseInt(userId) },
    });
    return res.json({ data: configs });
  } catch (err) {
    console.error("GET /reminders/configs error:", err);
    return res
      .status(500)
      .json({ message: "Failed to fetch reminder configs" });
  }
});

/**
 * GET /reminders/configs/:itemId?itemType=emi|subscription
 * Get reminder config for a specific item
 */
router.get("/configs/:itemId", async (req, res) => {
  const { itemId } = req.params;
  const { itemType } = req.query;
  if (!itemType)
    return res.status(400).json({ message: "itemType is required" });
  try {
    const config = await ReminderConfig.findOne({
      where: { itemId: parseInt(itemId), itemType },
    });
    if (!config)
      return res.status(404).json({ message: "No reminder config found" });
    return res.json({ data: config });
  } catch (err) {
    console.error("GET /reminders/configs/:itemId error:", err);
    return res.status(500).json({ message: "Failed to fetch reminder config" });
  }
});

/**
 * POST /reminders/configs
 * Create or update reminder config for an item (upsert by itemId + itemType)
 */
router.post("/configs", async (req, res) => {
  const { userId, itemId, itemType, enabled, daysBefore } = req.body;
  if (!userId || !itemId || !itemType) {
    return res
      .status(400)
      .json({ message: "userId, itemId, itemType are required" });
  }
  if (!["emi", "subscription"].includes(itemType)) {
    return res
      .status(400)
      .json({ message: "itemType must be emi or subscription" });
  }
  try {
    const [config, created] = await ReminderConfig.findOrCreate({
      where: { itemId: parseInt(itemId), itemType },
      defaults: {
        userId: parseInt(userId),
        enabled: enabled !== undefined ? enabled : true,
        daysBefore: Array.isArray(daysBefore) ? daysBefore : [1],
      },
    });

    if (!created) {
      await config.update({
        userId: parseInt(userId),
        enabled: enabled !== undefined ? enabled : config.enabled,
        daysBefore: Array.isArray(daysBefore) ? daysBefore : config.daysBefore,
      });
    }

    return res.status(created ? 201 : 200).json({
      message: created ? "Reminder config created" : "Reminder config updated",
      data: config,
    });
  } catch (err) {
    console.error("POST /reminders/configs error:", err);
    return res.status(500).json({ message: "Failed to save reminder config" });
  }
});

/**
 * DELETE /reminders/configs/:itemId?itemType=emi|subscription
 * Delete reminder config for an item
 */
router.delete("/configs/:itemId", async (req, res) => {
  const { itemId } = req.params;
  const { itemType } = req.query;
  if (!itemType)
    return res.status(400).json({ message: "itemType is required" });
  try {
    const deleted = await ReminderConfig.destroy({
      where: { itemId: parseInt(itemId), itemType },
    });
    if (!deleted)
      return res.status(404).json({ message: "No reminder config to delete" });
    return res.json({ message: "Reminder config deleted" });
  } catch (err) {
    console.error("DELETE /reminders/configs/:itemId error:", err);
    return res
      .status(500)
      .json({ message: "Failed to delete reminder config" });
  }
});

// ─── Notification Logs ────────────────────────────────────────────────────────

/**
 * GET /reminders/logs?userId=X&limit=50
 * Get notification history for a user
 */
router.get("/logs", async (req, res) => {
  const { userId, limit = 50 } = req.query;
  if (!userId) return res.status(400).json({ message: "userId is required" });
  try {
    const logs = await NotificationLog.findAll({
      where: { userId: parseInt(userId) },
      order: [["scheduledFor", "DESC"]],
      limit: Math.min(parseInt(limit), 200),
    });
    return res.json({ data: logs });
  } catch (err) {
    console.error("GET /reminders/logs error:", err);
    return res
      .status(500)
      .json({ message: "Failed to fetch notification logs" });
  }
});

/**
 * POST /reminders/logs
 * Save a notification log entry
 */
router.post("/logs", async (req, res) => {
  const { userId, itemId, itemType, scheduledFor, message, notificationId } =
    req.body;
  if (!userId || !itemId || !itemType || !scheduledFor) {
    return res
      .status(400)
      .json({ message: "userId, itemId, itemType, scheduledFor are required" });
  }
  try {
    // Prevent duplicate: same userId + itemId + itemType + scheduledFor
    const existing = await NotificationLog.findOne({
      where: {
        userId: parseInt(userId),
        itemId: parseInt(itemId),
        itemType,
        scheduledFor: new Date(scheduledFor),
        status: { [Op.ne]: "cancelled" },
      },
    });
    if (existing) {
      return res
        .status(200)
        .json({ message: "Log already exists", data: existing });
    }

    const log = await NotificationLog.create({
      userId: parseInt(userId),
      itemId: parseInt(itemId),
      itemType,
      scheduledFor: new Date(scheduledFor),
      status: "scheduled",
      message: message || null,
      notificationId: notificationId || null,
    });

    return res
      .status(201)
      .json({ message: "Notification log created", data: log });
  } catch (err) {
    console.error("POST /reminders/logs error:", err);
    return res.status(500).json({ message: "Failed to save notification log" });
  }
});

/**
 * PATCH /reminders/logs/:id/status
 * Update notification status (e.g., mark as sent or cancelled)
 */
router.patch("/logs/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!["scheduled", "sent", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  try {
    const log = await NotificationLog.findByPk(parseInt(id));
    if (!log) return res.status(404).json({ message: "Log not found" });
    await log.update({
      status,
      sentAt: status === "sent" ? new Date() : log.sentAt,
    });
    return res.json({ message: "Log updated", data: log });
  } catch (err) {
    console.error("PATCH /reminders/logs/:id/status error:", err);
    return res.status(500).json({ message: "Failed to update log" });
  }
});

/**
 * DELETE /reminders/logs?userId=X&itemId=Y&itemType=emi
 * Cancel / delete all logs for a specific item
 */
router.delete("/logs", async (req, res) => {
  const { userId, itemId, itemType } = req.query;
  if (!userId || !itemId || !itemType) {
    return res
      .status(400)
      .json({ message: "userId, itemId, itemType are required" });
  }
  try {
    await NotificationLog.update(
      { status: "cancelled" },
      {
        where: {
          userId: parseInt(userId),
          itemId: parseInt(itemId),
          itemType,
          status: "scheduled",
        },
      },
    );
    return res.json({ message: "Logs cancelled" });
  } catch (err) {
    console.error("DELETE /reminders/logs error:", err);
    return res.status(500).json({ message: "Failed to cancel logs" });
  }
});

module.exports = router;
