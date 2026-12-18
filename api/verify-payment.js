const {json,supabase,requireUser,verifyRazorpaySignature}=require("./_lib");
module.exports=async function(req,res){
 if(req.method!=="POST") return json(res,405,{error:"Method not allowed"});
 try{
  const user=await requireUser(req);
  const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body||{};
  if(!razorpay_order_id||!razorpay_payment_id||!razorpay_signature) return json(res,400,{error:"Payment verification fields are required"});
  if(!verifyRazorpaySignature(razorpay_order_id,razorpay_payment_id,razorpay_signature)) return json(res,400,{error:"Payment signature is invalid"});
  const bres=await supabase("bookings?razorpay_order_id=eq."+encodeURIComponent(razorpay_order_id)+"&customer_id=eq."+user.id+"&select=*");
  const bookings=await bres.json(); const booking=bookings[0];
  if(!booking) return json(res,404,{error:"Booking not found"});
  const paymentRes=await fetch("https://api.razorpay.com/v1/payments/"+encodeURIComponent(razorpay_payment_id),{
   headers:{Authorization:"Basic "+Buffer.from(process.env.RAZORPAY_KEY_ID+":"+process.env.RAZORPAY_KEY_SECRET).toString("base64")}
  });
  const payment=await paymentRes.json();
  if(!paymentRes.ok||payment.order_id!==razorpay_order_id||payment.amount!==booking.total_paise||payment.currency!=="INR"||!["authorized","captured"].includes(payment.status))
   return json(res,409,{error:"Payment could not be verified as successful"});
  if(payment.status!=="captured") return json(res,409,{error:"Payment is authorized but not yet captured"});
  await supabase("bookings?id=eq."+booking.id,{method:"PATCH",body:JSON.stringify({status:"confirmed",payment_status:"captured",razorpay_payment_id,payment_method:payment.method,paid_at:new Date().toISOString(),updated_at:new Date().toISOString()})});
  await supabase("payments?provider_order_id=eq."+encodeURIComponent(razorpay_order_id),{method:"PATCH",body:JSON.stringify({provider_payment_id:razorpay_payment_id,status:"captured",method:payment.method,updated_at:new Date().toISOString()})});
  return json(res,200,{success:true,booking_code:booking.booking_code,status:"confirmed"});
 }catch(e){return json(res,e.status||500,{error:e.message||"Payment verification failed"});}
};
