import express from 'express';

import {
  googleAuthController,
  googleAuthCallbackController,
  googleLogoutController,
  sendOtpController,
  verifyOtpController
} from '../controllers/authController.js';

const router = express.Router();

// 🔹 Google Auth
router.get('/google', googleAuthController);
router.get('/google/callback', googleAuthCallbackController);
router.get('/logout', googleLogoutController);

// 🔹 OTP Routes
router.post('/send-otp', sendOtpController);
router.post('/verify-otp', verifyOtpController);

export default router;