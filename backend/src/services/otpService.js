import speakeasy from "speakeasy";
import OTPToken from "../models/OTPToken.js";

export async function generateOtp({ userId, purpose, contextRef }) {
  const code = speakeasy.totp({
    secret: speakeasy.generateSecret({ length: 20 }).base32,
    encoding: "base32",
    step: 300
  });

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  await OTPToken.create({ userId, purpose, code, contextRef, expiresAt });
  return code;
}

export async function verifyOtp({ userId, purpose, code, contextRef }) {
  const otp = await OTPToken.findOne({
    userId,
    purpose,
    code,
    used: false,
    expiresAt: { $gt: new Date() },
    ...(contextRef ? { contextRef } : {})
  }).sort({ createdAt: -1 });

  if (!otp) return false;
  otp.used = true;
  await otp.save();
  return true;
}
