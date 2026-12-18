const {json,supabase,requireUser}=require("./_lib");
module.exports=async function(req,res){
 if(req.method!=="GET") return json(res,405,{error:"Method not allowed"});
 try{
  const user=await requireUser(req);
  const membershipRes=await supabase("team_members?user_id=eq."+encodeURIComponent(user.id)+"&active=eq.true&select=role,event_id");
  const memberships=await membershipRes.json();
  if(!membershipRes.ok||!memberships.length) return json(res,403,{error:"You do not have BBE team access"});
  const isSuper=memberships.some(m=>m.role==="super_admin");
  const eventIds=[...new Set(memberships.map(m=>m.event_id).filter(Boolean))];
  if(!isSuper&&!eventIds.length) return json(res,403,{error:"No events are assigned to this account"});
  const params=new URLSearchParams({select:"id,booking_code,event_id,customer_name,customer_phone,status,payment_status,total_paise,currency,created_at,paid_at",order:"created_at.desc",limit:"500"});
  if(!isSuper) params.set("event_id","in.("+eventIds.join(",")+")");
  if(req.query?.status) params.set("status","eq."+String(req.query.status));
  const r=await supabase("bookings?"+params.toString());
  const rows=await r.json();
  if(!r.ok) return json(res,502,{error:"Could not load bookings"});
  const eventRes=await supabase("events?select=id,name");
  const events=await eventRes.json();
  const names=Object.fromEntries((events||[]).map(e=>[e.id,e.name]));
  return json(res,200,{role:isSuper?"super_admin":memberships[0].role,bookings:rows.map(b=>({...b,event_name:names[b.event_id]||"Event"}))});
 }catch(e){return json(res,e.status||500,{error:e.message||"Unable to load admin bookings"});}
};
