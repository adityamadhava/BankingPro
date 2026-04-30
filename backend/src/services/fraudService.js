import FraudRule from "../models/FraudRule.js";
import Transaction from "../models/Transaction.js";

export async function evaluateFraud({ fromAccountId, amount }) {
  const rules = await FraudRule.find({ enabled: true });
  const flags = [];
  let riskScore = 0;

  for (const rule of rules) {
    if (rule.name === "high_amount" && amount >= rule.threshold) {
      flags.push("high_amount");
      riskScore += rule.severity;
    }
    if (rule.name === "velocity_5m") {
      const since = new Date(Date.now() - 5 * 60 * 1000);
      const count = await Transaction.countDocuments({ fromAccountId, createdAt: { $gte: since } });
      if (count >= rule.threshold) {
        flags.push("velocity_5m");
        riskScore += rule.severity;
      }
    }
  }

  return { flags, riskScore };
}
