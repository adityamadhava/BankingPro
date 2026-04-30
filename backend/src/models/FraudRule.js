import mongoose from "mongoose";

const fraudRuleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    enabled: { type: Boolean, default: true },
    threshold: { type: Number, required: true },
    severity: { type: Number, default: 1 }
  },
  { timestamps: true }
);

export default mongoose.model("FraudRule", fraudRuleSchema);
