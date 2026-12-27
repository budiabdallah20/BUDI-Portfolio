import { rateLimit } from "@/lib/rate-limit";

const eligibleSessions = new Map<string,number>();
const day = 86_400_000;

export function validNotificationBody(value: unknown): value is {sessionId:string; consent:true} {
  if (!value || typeof value!=="object" || Array.isArray(value)) return false;
  const body=value as Record<string,unknown>;
  return Object.keys(body).length===2 && body.consent===true && typeof body.sessionId==="string" &&
    /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(body.sessionId);
}

export function reserveNotification(id:string, now=Date.now()) {
  for (const [key,expires] of eligibleSessions) if(expires<=now) eligibleSessions.delete(key);
  if (eligibleSessions.has(id)) return "duplicate";
  if (!rateLimit("ask-budi-notification:hour",8,3_600_000).ok || !rateLimit("ask-budi-notification:day",24,day).ok) return "limited";
  eligibleSessions.set(id,now+day);
  return "eligible";
}
