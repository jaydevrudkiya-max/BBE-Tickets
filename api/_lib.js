const crypto = require("node:crypto");

function json(res, status, body) {
  res.status(status).setHeader("Content-Type","application/json").json(body);
}
function env(name) {
  const value = process.env[name];
  if (!value) throw new Error("Missing server environment variable: " + name);
  return value;
}
async function supabase(path, options={}) {
  const base=env("SUPABASE_URL").replace(/\/$/,"");
  return fetch(base + "/rest/v1/" + path, {
    ...options,
    headers:{
      apikey:env("SUPABASE_SERVICE_ROLE_KEY"),
      Authorization:"Bearer "+env("SUPABASE_SERVICE_ROLE_KEY"),
      "Content-Type":"application/json",
      ...(options.headers||{})
    }
  });
}
async function requireUser(req) {
  const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
  if (!token) throw Object.assign(new Error("Authentication required"),{status:401});
  const r=await fetch(env("SUPABASE_URL").replace(/\/$/,"")+"/auth/v1/user",{
    headers:{apikey:env("SUPABASE_ANON_KEY"),Authorization:"Bearer "+token}
  });
  if(!r.ok) throw Object.assign(new Error("Invalid or expired session"),{status:401});
  return r.json();
}
function verifyRazorpaySignature(orderId,paymentId,signature) {
  const expected=crypto.createHmac("sha256",env("RAZORPAY_KEY_SECRET"))
    .update(orderId+"|"+paymentId).digest("hex");
  return typeof signature==="string" && crypto.timingSafeEqual(
    Buffer.from(expected),Buffer.from(signature)
  );
}
module.exports={json,env,supabase,requireUser,verifyRazorpaySignature};
