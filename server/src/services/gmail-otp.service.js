import { env } from "../config/env.js";
const validEmail = v => typeof v === "string" && /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,63}$/.test(v) && v.length<=254;
export async function sendLoginOtp(email,otp) {
  if(!validEmail(email)||!validEmail(env.GMAIL_SENDER_EMAIL)||!/^\d{6}$/.test(otp)) throw new Error("Invalid email parameters");
  const tokenResponse=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:"refresh_token"}),signal:AbortSignal.timeout(12_000)});
  const tokens=await tokenResponse.json();
  if(!tokenResponse.ok||typeof tokens.access_token!=="string") throw new Error("Gmail authorization unavailable");
  const raw=[`From: ThikanaHub Security <${env.GMAIL_SENDER_EMAIL}>`,`To: ${email}`,"Subject: ThikanaHub login verification code","MIME-Version: 1.0","Content-Type: text/plain; charset=UTF-8","","Your ThikanaHub sign-in verification code:","",otp,"","This code expires within five minutes. Do not share it with anyone.","If you did not attempt to sign in, change your ThikanaHub password and contact support.","","ThikanaHub Security"].join("\r\n");
  const response=await fetch(`https://gmail.googleapis.com/gmail/v1/users/${encodeURIComponent(env.GMAIL_SENDER_EMAIL)}/messages/send`,{method:"POST",headers:{Authorization:`Bearer ${tokens.access_token}`,"Content-Type":"application/json"},body:JSON.stringify({raw:Buffer.from(raw).toString("base64url")}),signal:AbortSignal.timeout(12_000)});
  const result=await response.json();
  if(!response.ok||!result.id) throw new Error("Gmail delivery unavailable");
}
