export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
   if (!env.ROOM) return Response.json({error:"서버 설정이 아직 완료되지 않았어."},{status:503});
   const id = env.ROOM.idFromName("64-chat-main");
   return env.ROOM.get(id).fetch(request, {CLASS_CONFIG:env.CLASS_CONFIG});
  }
  return env.ASSETS.fetch(request);
 }
};
export class Room {
 constructor(ctx, env){this.ctx=ctx;this.env=env}
 async fetch(request, extra={}) {
  const url=new URL(request.url), configRaw=extra.CLASS_CONFIG||this.env.CLASS_CONFIG;
  let roster=[];try{roster=JSON.parse(configRaw||"[]")}catch{}
  const json=(data,status=200)=>Response.json(data,{status});
  const body=async()=>{try{return await request.json()}catch{return {}}};
  const token=request.headers.get("authorization")?.replace(/^Bearer /,"");
  const sessions=await this.ctx.storage.get("sessions")||{};
  const people=roster.map(p=>({id:p.seat,seat:p.seat,name:p.name,teacher:!!p.teacher,online:false,profile:null,latest:""}));
  const messages=await this.ctx.storage.get("messages")||[];
  if(url.pathname==="/api/health")return json({ok:true,configured:roster.length>0});
  if(url.pathname==="/api/login"&&request.method==="POST"){
   const b=await body(),person=roster.find(p=>p.code===b.code);
   if(!person)return json({error:"코드가 올바르지 않아. 다시 확인해 줘."},401);
   const t=crypto.randomUUID();sessions[t]={id:person.seat,name:person.name,teacher:!!person.teacher,last:Date.now()};
   await this.ctx.storage.put("sessions",sessions);
   return json({token:t,me:sessions[t]});
  }
  const session=sessions[token];
  if(!session)return json({error:"로그인이 필요해."},401);
  session.last=Date.now();sessions[token]=session;await this.ctx.storage.put("sessions",sessions);
  const profiles=await this.ctx.storage.get("profiles")||{};
  const recent=messages.slice(-1)[0];
  const lastBy={};for(const m of messages)lastBy[m.id]=m.text;
  if(url.pathname==="/api/state"){
   for(const p of people){const s=Object.values(sessions).find(x=>x.id===p.id&&Date.now()-x.last<20000);p.online=!!s;p.profile=p.online?profiles[p.id]||null:null;p.latest=p.online?lastBy[p.id]||"":""}
   return json({me:session,people,messages:messages.slice(-300),teacherOnline:people.some(p=>p.teacher&&p.online)});
  }
  if(url.pathname==="/api/message"&&request.method==="POST"){
   const b=await body(),text=String(b.text||"").trim();if(!text||text.length>1000)return json({error:"메시지는 1~1000자로 입력해 줘."},400);
   messages.push({id:session.id,name:session.name,text,time:Date.now()});await this.ctx.storage.put("messages",messages.slice(-3000));return json({ok:true});
  }
  if(url.pathname==="/api/profile"&&request.method==="POST"){
   const b=await body(),image=String(b.image||"");if(!/^data:image\/(png|jpeg|webp|gif);base64,/.test(image)||image.length>2100000)return json({error:"지원되는 이미지 파일을 선택해 줘. (최대 1.5MB)"},400);
   profiles[session.id]=image;await this.ctx.storage.put("profiles",profiles);return json({ok:true});
  }
  return json({error:"찾을 수 없는 요청이야."},404);
 }
}