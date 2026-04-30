import mongoose from "mongoose";

const otpTokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    purpose: { type: String, enum: ["login", "transfer"], required: true },
    code: { type: String, required: true },
    contextRef: { type: String },
    expiresAt: { type: Date, required: true, index: true },
    used: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("OTPToken", otpTokenSchema);
