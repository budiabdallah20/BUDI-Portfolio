import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET(request: Request) {
  if(process.env.BUDI_SOUND_ENABLED==="0") return new Response(null,{status:404});
  try {
    const section = new URL(request.url).searchParams.get("section");
    if (section !== null && section !== "work") return new Response(null,{status:404});
    const clip=await readFile(join(process.cwd(),"assets","budi-audio",section === "work" ? "sound-work.mp3" : "sound.mp3"));
    const headers=new Headers({"Content-Type":"audio/mpeg","Cache-Control":"private, max-age=300","X-Content-Type-Options":"nosniff","Accept-Ranges":"bytes"});
    const range=request.headers.get("Range");
    if(range){
      const match=/^bytes=(\d+)-(\d*)$/.exec(range);
      const start=match?Number(match[1]):NaN;
      const end=match?.[2]?Math.min(Number(match[2]),clip.length-1):clip.length-1;
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=clip.length||end<start){
        headers.set("Content-Range","bytes */"+clip.length);
        return new Response(null,{status:416,headers});
      }
      headers.set("Content-Range",`bytes ${start}-${end}/${clip.length}`);
      headers.set("Content-Length",String(end-start+1));
      return new Response(new Uint8Array(clip.subarray(start,end+1)),{status:206,headers});
    }
    headers.set("Content-Length",String(clip.length));
    return new Response(new Uint8Array(clip),{headers});
  } catch { return new Response(null,{status:404}); }
}
