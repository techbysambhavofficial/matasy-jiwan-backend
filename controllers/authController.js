import passport from '../config/auth.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import twilio from 'twilio';

import TempUserModel from '../utils/TempUserModel.js';
import TempOtpModel from '../utils/TempOtp.js';   // ✅ FIXED
import { sendOtp } from '../utils/sendOtp.js';   // ✅ CORRECT

import User from '../models/User.js';

dotenv.config();
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// 🔐 JWT TOKEN
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};



// ================= OTP SECTION =================

// ✅ SEND OTP
export const sendOtpController = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone required" });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    console.log("Generated OTP:", otp); // 🔥 debug

    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    await TempOtpModel.findOneAndUpdate(
      { phone },
      { otp, otpExpires },
      { upsert: true, new: true }
    );

    await sendOtp(phone, otp);

    res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error sending OTP" });
  }
};


// ✅ VERIFY OTP
export const verifyOtpController = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    const record = await TempUserModel.findOne({ phone });

    if (!record) {
      return res.status(400).json({ message: "No OTP found" });
    }

    if (record.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (record.otpExpires < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    await TempUserModel.deleteOne({ phone });

    res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });

  } catch (error) {
    res.status(500).json({ message: "Error verifying OTP" });
  }
};



// ================= GOOGLE AUTH =================

export const googleAuthController = (req, res, next) => {
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
};

export const googleAuthCallbackController = (req, res, next) => {
  passport.authenticate('google', { failureRedirect: '/failure' }, (err, user) => {
    if (err) return next(err);
    if (!user) return res.redirect('/failure');

    const token = generateToken(user);
    res.cookie('token', token, { httpOnly: true });
    res.redirect('/profile');

  })(req, res, next);
};

export const googleLogoutController = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.clearCookie('token');
    res.redirect('/');
  });
};

export const failureGoogleLogin = (req, res) => {
  res.status(404).send('Authentication failed');
};

export const successGoogleLogin = (req, res) => {
  res.send('Authentication successful');
};