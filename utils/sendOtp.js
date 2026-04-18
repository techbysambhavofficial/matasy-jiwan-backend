import fetch from "node-fetch";

// College SMS API credentials
const username = "cutmpr";
const password = "542861";
const from = "CENUNI";
const pe_id = "1001349507132979670";

/**
 * sendOtp - Send OTP SMS using college API
 * @param {string} phone - Recipient number
 * @param {string} otp - OTP to send
 */
export const sendOtp = async (phone, otp) => {
  const templateId = "1007921784252726317";

  // ✅ FIX phone format
  const formattedPhone = phone.startsWith("91") ? phone : `91${phone}`;

  const message = `Dear Candidate, Your verification code is: ${otp}, Use the following code to verify your account. Centurion University`;

  const encodedMessage = encodeURIComponent(message);

  const url = `http://web.smsgw.in/smsapi/httpapi.jsp?username=${username}&password=${password}&from=${from}&to=${formattedPhone}&text=${encodedMessage}&coding=0&pe_id=${pe_id}&template_id=${templateId}`;

  try {
    console.log("FINAL URL:", url); // 🔥 DEBUG
    const response = await fetch(url);
    const data = await response.text();
    console.log("SMS Response:", data);
    return data;
  } catch (error) {
    console.error("SMS Sending Error:", error.message);
    throw error;
  }

  console.log("PHONE:", phone);
  console.log("OTP:", otp);
  console.log("FINAL URL:", url);
};