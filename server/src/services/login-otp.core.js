import { randomBytes, randomInt, createHash, createHmac } from "node:crypto";
export const OTP_TTL = 300_000;
export const COOLDOWN = 60_000;
const MAX_LIFETIME = 900_000;
export class OtpError extends Error {
  constructor(status, code, message) { super(message); this.status=status; this.code=code; }
}
const invalid = () => new OtpError(400,"OTP_INVALID","Invalid, expired or used code. Check your code or sign in again.");
const limited = () => new OtpError(429,"OTP_COOLDOWN","Please wait before requesting another code.");
export const hashChallenge = value => createHash("sha256").update(value).digest("hex");
export function otpDigest(key, challengeHash, salt, otp) {
  return createHmac("sha256", Buffer.from(key,"hex")).update(JSON.stringify(["otp-v1", challengeHash, salt, otp])).digest("hex");
}
export function accountDigest(key, user) {
  return createHmac("sha256", Buffer.from(key,"hex")).update(JSON.stringify(["account-v1", String(user._id),user.email,user.passwordHash,user.role,user.securityVersion??null,user.status])).digest("hex");
}
export function createOtpService({ challenges, users, send, key, clock=Date.now, code=()=>String(randomInt(0,1_000_000)).padStart(6,"0"), token=()=>randomBytes(32).toString("hex") }) {
  if (!/^[a-f0-9]{64}$/i.test(key)) throw new Error("Invalid OTP key");
  const now=()=>new Date(clock());
  const fresh=(d, t)=>({ _id:d._id, challengeHash:d.challengeHash, salt:d.salt, state:d.state, expiresAt:{$gt:t}, deadline:{$gt:t}, attempts:{$gt:0} });
  const codeFields=(challengeHash,t,deadline)=>{
    const otp=code(), salt=token();
    return {otp, fields:{salt, otpHash:otpDigest(key,challengeHash,salt,otp), state:"sending", expiresAt:new Date(Math.min(t.getTime()+OTP_TTL, deadline.getTime())), nextSendAt:new Date(t.getTime()+COOLDOWN)}};
  };
  const response=(challengeId,d)=>({challengeId,expiresIn:Math.max(0,Math.floor((d.expiresAt.getTime()-clock())/1000)),resendAfter:Math.max(0,Math.ceil((d.nextSendAt.getTime()-clock())/1000))});
  async function checkedUser(d) {
    const user=await users.findOne({_id:d._id,status:"active"});
    if(!user || accountDigest(key,user)!==d.accountHash) throw invalid();
    return user;
  }
  async function deliver(d,otp,user,challengeId) {
    const filter={_id:d._id,challengeHash:d.challengeHash,salt:d.salt,state:"sending"};
    try {
      await send(user.email,otp);
      const result=await challenges.updateOne({...filter,expiresAt:{$gt:now()}},{$set:{state:"ready"}});
      if(result.matchedCount!==1) throw invalid();
    } catch {
      await challenges.updateOne(filter,{$set:{state:"failed"},$unset:{otpHash:""}});
      throw new OtpError(503,"OTP_DELIVERY_FAILED","Unable to send verification code. Please try again after a minute.");
    }
    return response(challengeId,d);
  }
  return {
    async begin(user,transport) {
      const t=now(), challengeId=token(), challengeHash=hashChallenge(challengeId), deadline=new Date(t.getTime()+MAX_LIFETIME);
      const {otp,fields}=codeFields(challengeHash,t,deadline);
      const d={_id:user._id,challengeHash,accountHash:accountDigest(key,user),transport,deadline,attempts:5,sends:1,...fields};
      // One document per user. A concurrent request cannot bypass the cooldown.
      try {
        const result=await challenges.replaceOne({_id:user._id,nextSendAt:{$lte:t}},d,{upsert:true});
        if(!result.matchedCount && !result.upsertedCount) throw limited();
      } catch(e) { if(e.code===11000) throw limited(); throw e; }
      return deliver(d,otp,user,challengeId);
    },
    async resend(challengeId,transport) {
      const t=now(), challengeHash=hashChallenge(challengeId);
      const d=await challenges.findOne({challengeHash,transport,state:"ready",expiresAt:{$gt:t},deadline:{$gt:t},attempts:{$gt:0}});
      if(!d) throw invalid();
      if(d.nextSendAt>t || d.sends>=3) throw limited();
      const user=await checkedUser(d);
      const {otp,fields}=codeFields(challengeHash,t,d.deadline);
      const updated=await challenges.findOneAndUpdate({...fresh(d,t),transport,nextSendAt:{$lte:t},sends:{$lt:3}},{$set:fields,$inc:{sends:1}},{returnDocument:"after"});
      if(!updated) throw invalid();
      return deliver(updated,otp,user,challengeId);
    },
    async consume(challengeId,otp,transport) {
      const t=now(), challengeHash=hashChallenge(challengeId);
      const d=await challenges.findOne({challengeHash,transport,state:"ready",expiresAt:{$gt:t},deadline:{$gt:t},attempts:{$gt:0}});
      if(!d) throw invalid();
      const hash=otpDigest(key,challengeHash,d.salt,otp);
      const filter={...fresh(d,now()),transport};
      // Atomic consume; concurrent correct requests cannot both succeed.
      const consumed=await challenges.findOneAndUpdate({...filter,otpHash:hash},{$set:{state:"used"},$unset:{otpHash:""}},{returnDocument:"after"});
      if(consumed) return checkedUser(consumed);
      await challenges.updateOne({...filter,otpHash:{$ne:hash}},{$inc:{attempts:-1}});
      throw invalid();
    }
  };
}
