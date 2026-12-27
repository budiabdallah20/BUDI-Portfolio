import { NextResponse } from "next/server";
import { profile } from "@/data/portfolio";
import { siteConfig } from "@/config/site";
import { reserveNotification, validNotificationBody } from "@/lib/ask-budi-notification";
import { rateLimit } from "@/lib/rate-limit";
import { readSmallJson } from "@/lib/request-json";

function reply(status:number, outcome:string) {
  return NextResponse.json({outcome},{status,headers:{"Cache-Control":"no-store"}});
}

export async function POST(request:Request) {
  const mode=process.env.BUDI_ASK_EMAIL_MODE;
  if(mode!=="test" && mode!=="live") return reply(503,"disabled");
  const target=new URL(request.url);
  const host=request.headers.get("host") ?? "";
  const protocol=process.env.FORCE_HTTPS==="1" ? "https:" : target.protocol;
  const origin=request.headers.get("origin");
  const localOrigin=process.env.NODE_ENV==="development" &&
    /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/.test(host) && origin===protocol+"//"+host;
  if((!localOrigin && origin!==new URL(siteConfig.url).origin) ||
     request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json") return reply(403,"rejected");
  if(!rateLimit("ask-budi-notification:requests",60,60_000).ok) return reply(429,"limited");
  if(Number(request.headers.get("content-length"))>180) return reply(413,"rejected");

  const body=await readSmallJson(request,180);
  if(!validNotificationBody(body)) return reply(400,"rejected");

  const from=process.env.BUDI_ASK_EMAIL_FROM;
  const secret=process.env.RESEND_API_KEY;
  if(mode==="live" && (!from || !secret)) return reply(503,"disabled");
  const reservation=reserveNotification(body.sessionId);
  if(reservation==="duplicate") return reply(200,"duplicate");
  if(reservation==="limited") return reply(429,"limited");
  if(mode==="test") return reply(202,"simulated");
  try{
    const response=await fetch("https://api.resend.com/emails",{
      method:"POST", signal:AbortSignal.timeout(4000),
      headers:{Authorization:"Bearer "+secret,"Content-Type":"application/json","Idempotency-Key":"ask-budi-"+body.sessionId},
      body:JSON.stringify({from,to:[profile.email],subject:"Ask BUDI — New Conversation Started",text:"Someone started a conversation with your portfolio assistant.\nSession start: "+new Date().toISOString()}),
    });
    return response.ok ? reply(202,"accepted") : reply(502,"unavailable");
  }catch{return reply(502,"unavailable");}
}
