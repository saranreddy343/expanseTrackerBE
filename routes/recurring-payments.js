const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const { RecurringPayment } = require("../models");

router.post("/", async (req, res) => {
  try {
    const recurringPayment = await RecurringPayment.create(req.body);
    res.status(201).json({ success: true, data: recurringPayment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const items = await RecurringPayment.findAll({
      where: {
        userId: req.params.userId,
        status: { [Op.ne]: "completed" },
      },
      order: [["dueDate", "ASC"]],
    });

    const summary = items.reduce(
      (acc, item) => {
        const plain = item.get({ plain: true });
        const amount = Number(plain.amount || 0);
        acc.total += amount;
        if (plain.paymentType === "emi") acc.emi += amount;
        if (plain.paymentType === "subscription") acc.subscriptions += amount;
        return acc;
      },
      { total: 0, emi: 0, subscriptions: 0 },
    );

    res.status(200).json({
      success: true,
      data: {
        items,
        summary,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// Mark an EMI instalment as paid for this month.
// - Increments paidMonths by 1
// - Advances dueDate by 1 month (same day-of-month)
// - If paidMonths >= totalMonths, sets status to "completed"
// For subscriptions: advances dueDate by the subscription frequency interval,
// no paidMonths tracking, no completion.
router.post("/:id/mark-paid", async (req, res) => {
  try {
    const item = await RecurringPayment.findByPk(req.params.id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Recurring payment not found" });
    }

    const nextDue = new Date(item.dueDate);
    let updatePayload = {};
    let responseExtra = {};

    if (item.paymentType === "subscription") {
      // Advance by the subscription's billing frequency
      if (item.frequency === "quarterly") {
        nextDue.setMonth(nextDue.getMonth() + 3);
      } else if (item.frequency === "yearly") {
        nextDue.setFullYear(nextDue.getFullYear() + 1);
      } else {
        // monthly (default)
        nextDue.setMonth(nextDue.getMonth() + 1);
      }
      updatePayload = { dueDate: nextDue };
      responseExtra = { isCompleted: false };
    } else {
      // EMI logic — increment paidMonths, advance 1 month, auto-complete
      let notes = {};
      try {
        notes = JSON.parse(item.notes || "{}");
      } catch {}

      const paidMonths = Number(notes.paidMonths || 0) + 1;
      const totalMonths = Number(notes.totalMonths || 0);

      nextDue.setMonth(nextDue.getMonth() + 1);
      const isCompleted = totalMonths > 0 && paidMonths >= totalMonths;

      updatePayload = {
        dueDate: nextDue,
        status: isCompleted ? "completed" : item.status,
        notes: JSON.stringify({ ...notes, paidMonths }),
      };
      responseExtra = { paidMonths, totalMonths, isCompleted };
    }

    await RecurringPayment.update(updatePayload, {
      where: { id: req.params.id },
    });

    res.status(200).json({
      success: true,
      data: {
        nextDue: nextDue.toISOString().split("T")[0],
        ...responseExtra,
      },
    });
  } catch (error) {
    console.error("mark-paid error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    await RecurringPayment.update(req.body, { where: { id: req.params.id } });
    res
      .status(200)
      .json({ success: true, message: "Recurring payment updated" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await RecurringPayment.destroy({ where: { id: req.params.id } });
    res
      .status(200)
      .json({ success: true, message: "Recurring payment deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
