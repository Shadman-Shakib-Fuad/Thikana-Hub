import { env } from "../config/env.js";
import { getMainDB } from "../config/database.js";
import { sendLoginOtp } from "./gmail-otp.service.js";
import { createOtpService, OtpError } from "./login-otp.core.js";
export { OtpError };
function service(){const db=getMainDB();return createOtpService({challenges:db.collection("login_otp"),users:db.collection("users"),send:sendLoginOtp,key:env.LOGIN_OTP_KEY});}
export const beginOtp=(...args)=>service().begin(...args);
export const resendOtp=(...args)=>service().resend(...args);
export const consumeOtp=(...args)=>service().consume(...args);
