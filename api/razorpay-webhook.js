const crypto=require("node:crypto");
const {json,env,supabase}=require("./_lib");
module.exports=async function(req,res){
 if(req.method!=="POST") return json(res,405,{error:"Method not allowed"});
 try{
  const chunks=[]; for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw=Buffer.concat(chunks);
  const signature=req.headers["x-razorpay-signature"];
  const expected=crypto.createHmac("sha256",env("RAZORPAY_WEBHOOK_SECRET")).update(raw).digest("hex");
  if(typeof signature!=="string"||signature.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(signature),Buffer.from(expected)))
   return json(res,400,{error:"Invalid webhook signature"});
  const event=JSON.parse(raw.toString("utf8"));
  if(event.event==="payment.captured"){
   const p=event.payload?.payment?.entity;
   if(p?.order_id){
    const r=await supabase("bookings?razorpay_order_id=eq."+encodeURIComponent(p.order_id)+"&select=id,total_paise");
    const rows=await r.json(); const b=rows[0];
    if(b&&Number(b.total_paise)===Number(p.amount)){
     await supabase("bookings?id=eq."+b.id,{method:"PATCH",body:JSON.stringify({status:"confirmed",payment_status:"captured",razorpay_payment_id:p.id,payment_method:p.method,paid_at:new Date(p.created_at*1000).toISOString(),updated_at:new Date().toISOString()})});
     await supabase("payments?provider_order_id=eq."+encodeURIComponent(p.order_id),{method:"PATCH",body:JSON.stringify({provider_payment_id:p.id,status:"captured",method:p.method,raw_event:event,updated_at:new Date().toISOString()})});
    }
   }
  } else if(event.event==="payment.failed"){
   const p=event.payload?.payment?.entity;
   if(p?.order_id){
    await supabase("bookings?razorpay_order_id=eq."+encodeURIComponent(p.order_id),{method:"PATCH",body:JSON.stringify({status:"payment_failed",payment_status:"failed",updated_at:new Date().toISOString()})});
    await supabase("payments?provider_order_id=eq."+encodeURIComponent(p.order_id),{method:"PATCH",body:JSON.stringify({status:"failed",raw_event:event,updated_at:new Date().toISOString()})});
   }
  }
  return json(res,200,{received:true});
 }catch(e){return json(res,500,{error:"Webhook processing failed"});}
};
module.exports.config={api:{bodyParser:false}};
