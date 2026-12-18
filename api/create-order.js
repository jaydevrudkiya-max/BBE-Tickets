const {json,env,supabase,requireUser}=require("./_lib");
module.exports=async function(req,res){
 if(req.method!=="POST") return json(res,405,{error:"Method not allowed"});
 try{
  const user=await requireUser(req);
  const {event_slug,customer_name,items}=req.body||{};
  if(!event_slug||!customer_name||!Array.isArray(items)||!items.length||items.length>20)
   return json(res,400,{error:"Event, customer name and booking items are required"});
  const profileRes=await supabase("profiles?id=eq."+encodeURIComponent(user.id)+"&select=phone,phone_verified");
  const profiles=await profileRes.json();
  if(!profileRes.ok||!profiles[0]?.phone_verified||!profiles[0]?.phone)
   return json(res,403,{error:"Verify your phone number before booking"});
  const eventRes=await supabase("events?slug=eq."+encodeURIComponent(event_slug)+"&status=eq.published&select=id,name");
  const events=await eventRes.json();
  if(!events[0]) return json(res,404,{error:"Event is not available for booking"});
  const ids=[...new Set(items.map(x=>x.item_id))];
  if(ids.length!==items.length) return json(res,400,{error:"Duplicate booking items are not allowed"});
  const itemRes=await supabase("booking_items?event_id=eq."+events[0].id+"&active=eq.true&id=in.("+ids.join(",")+")&select=id,name,item_type,price_paise,inventory");
  const catalog=await itemRes.json();
  if(!itemRes.ok||catalog.length!==items.length) return json(res,400,{error:"One or more booking options are unavailable"});
  let total=0; const lines=[];
  for(const request of items){
   const item=catalog.find(x=>x.id===request.item_id);
   const qty=Number(request.quantity);
   if(!Number.isInteger(qty)||qty<1||qty>20) return json(res,400,{error:"Invalid quantity"});
   if(item.inventory!==null&&item.inventory<qty) return json(res,409,{error:"Insufficient inventory for "+item.name});
   const lineTotal=Number(item.price_paise)*qty;
   if(!Number.isSafeInteger(lineTotal)) return json(res,400,{error:"Invalid booking amount"});
   total+=lineTotal; lines.push({item_id:item.id,item_name:item.name,quantity:qty,unit_price_paise:item.price_paise,line_total_paise:lineTotal});
  }
  if(total<100||total>100000000) return json(res,400,{error:"Booking amount is outside permitted limits"});
  const orderResponse=await fetch("https://api.razorpay.com/v1/orders",{
   method:"POST",headers:{Authorization:"Basic "+Buffer.from(env("RAZORPAY_KEY_ID")+":"+env("RAZORPAY_KEY_SECRET")).toString("base64"),"Content-Type":"application/json"},
   body:JSON.stringify({amount:total,currency:"INR",receipt:"BBE"+Date.now(),notes:{event:events[0].name,customer_id:user.id}})
  });
  const order=await orderResponse.json();
  if(!orderResponse.ok) return json(res,502,{error:"Payment gateway could not create an order"});
  const bookingCode="BBE-AB-"+Date.now().toString().slice(-8);
  const bookingRes=await supabase("bookings",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({
   booking_code:bookingCode,event_id:events[0].id,customer_id:user.id,customer_name:String(customer_name).trim().slice(0,120),
   customer_phone:profiles[0].phone,status:"payment_pending",payment_status:"created",subtotal_paise:total,total_paise:total,
   razorpay_order_id:order.id,expires_at:new Date(Date.now()+15*60*1000).toISOString()
  })});
  const bookings=await bookingRes.json();
  if(!bookingRes.ok||!bookings[0]) throw new Error("Could not save booking");
  const booking=bookings[0];
  const linesRes=await supabase("booking_lines",{method:"POST",body:JSON.stringify(lines.map(x=>({...x,booking_id:booking.id})))});
  if(!linesRes.ok) throw new Error("Could not save booking items");
  const payRes=await supabase("payments",{method:"POST",body:JSON.stringify({booking_id:booking.id,provider_order_id:order.id,amount_paise:total,currency:"INR",status:"created"})});
  if(!payRes.ok) throw new Error("Could not save payment record");
  return json(res,200,{booking_id:booking.id,booking_code:bookingCode,razorpay_order_id:order.id,amount:total,currency:"INR",razorpay_key_id:env("RAZORPAY_KEY_ID")});
 }catch(e){return json(res,e.status||500,{error:e.message||"Unable to create booking order"});}
};
