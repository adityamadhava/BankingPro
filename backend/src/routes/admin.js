import express from "express";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import FraudRule from "../models/FraudRule.js";
import User from "../models/User.js";
import { adminOnly, authRequired } from "../middleware/auth.js";

const router = express.Router();

router.get("/flags", authRequired, adminOnly, async (_req, res) => {
  const flagged = await Transaction.find({ status: "flagged" }).sort({ createdAt: -1 }).limit(100);
  return res.json(flagged);
});

router.get("/users", authRequired, adminOnly, async (_req, res) => {
  const users = await User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 });
  return res.json(users);
});

router.get("/accounts", authRequired, adminOnly, async (_req, res) => {
  const accounts = await Account.find()
    .populate("userId", "name email role")
    .sort({ createdAt: -1 })
    .limit(500);
  return res.json(accounts);
});

router.get("/transactions", authRequired, adminOnly, async (_req, res) => {
  const transactions = await Transaction.find()
    .sort({ createdAt: -1 })
    .limit(500)
    .populate({
      path: "fromAccountId toAccountId",
      populate: { path: "userId", select: "name email role" },
      select: "accountNumber type status userId"
    });
  return res.json(transactions);
});

router.post("/accounts/:accountId/freeze", authRequired, adminOnly, async (req, res) => {
  const account = await Account.findByIdAndUpdate(
    req.params.accountId,
    { status: "frozen" },
    { new: true }
  );
  if (!account) return res.status(404).json({ message: "Account not found" });
  return res.json(account);
});

router.post("/accounts/:accountId/unfreeze", authRequired, adminOnly, async (req, res) => {
  const account = await Account.findByIdAndUpdate(
    req.params.accountId,
    { status: "active" },
    { new: true }
  );
  if (!account) return res.status(404).json({ message: "Account not found" });
  return res.json(account);
});

router.get("/fraud-rules", authRequired, adminOnly, async (_req, res) => {
  const rules = await FraudRule.find().sort({ name: 1 });
  return res.json(rules);
});

router.post("/fraud-rules/seed", authRequired, adminOnly, async (_req, res) => {
  const defaults = [
    { name: "high_amount", threshold: 50000, severity: 2, enabled: true },
    { name: "velocity_5m", threshold: 3, severity: 2, enabled: true }
  ];
  for (const rule of defaults) {
    await FraudRule.findOneAndUpdate({ name: rule.name }, rule, { upsert: true });
  }
  return res.json({ message: "Seeded fraud rules" });
});

export default router;
