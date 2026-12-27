"use client";

import { useEffect,useEffectEvent,useRef,useState,type FormEvent,type RefObject } from "react";
import { ChevronDown, Copy, Maximize2, Minimize2, Send } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import { isTargetedAbuse, normalizeQuestion, retrieveAnswer, type AnswerAction, type AnswerLanguage, type KnowledgeEntry } from "@/lib/ask-budi";
import { readPrivateChats, savePrivateChats } from "@/lib/private-chat-storage";

type Turn={ question:string; text:string; actions:AnswerAction[]; language:AnswerLanguage; context?:string };
type Conversation={ id:string; turns:Turn[] };
type Protection={ until:number; attempts:{time:number; text:string}[] };
const protectionKey="budi-ask-protection-v1";
const freshChat=():Conversation=>({id:crypto.randomUUID(),turns:[]});
const allowedAction = /^(?:\/(?![\/\\])|#|https:\/\/|mailto:|tel:)/i;
function local<T>(key:string, fallback:T):T {
  try { return JSON.parse(localStorage.getItem(key)??"null")??fallback; } catch{return fallback;}
}
function store(key:string,value:unknown) {
  try { localStorage.setItem(key,JSON.stringify(value)); } catch{}
}
function normalizeHistory(stored: unknown): Conversation[] {
  return Array.isArray(stored)?stored.filter(item=>typeof item?.id==="string"&&Array.isArray(item.turns)).slice(0,8):[];
}

export default function AskBudi({ emailNotifications, opener, openRequest }: {
  emailNotifications:"test"|"live"|null;
  opener: RefObject<HTMLButtonElement | null>;
  openRequest: number;
}) {
  const {lang}=useLanguage();
  const fr=lang==="fr";
  const words=fr?{
    local:"Assistant local · Les échanges restent dans ce navigateur.",suggestions:["Qui est Mohamed ?","Quels projets ?","Comment le contacter ?"],empty:"Posez une question sur Mohamed, ses projets ou son parcours.",
    input:"Votre question",send:"Envoyer",copy:"Copier",copied:"Copié",expand:"Agrandir",collapse:"Réduire",close:"Fermer",clear:"Effacer l’historique",reset:"Nouvelle discussion",history:"Discussions locales",
    consent:"Autoriser une notification anonyme de début de discussion, sans messages.",blocked:"La discussion est suspendue temporairement dans ce navigateur.",wait:"Attendez un instant avant de réessayer.",typing:"Recherche dans le portfolio…",
  }:{
    local:"Local portfolio assistant · Chats stay in this browser.",suggestions:["مين بودي؟","Show me his projects","How do I contact Mohamed?"],empty:"Ask about Mohamed, his work, or his academic journey.",
    input:"Your question",send:"Send",copy:"Copy",copied:"Copied",expand:"Expand",collapse:"Shrink",close:"Minimize",clear:"Clear history",reset:"New chat",history:"Local conversations",
    consent:"Allow an anonymous new-chat email notification. No messages are shared.",blocked:"Chat is temporarily paused in this browser.",wait:"Please wait before sending another message.",typing:"Looking through the portfolio…",
  };
  const modal=useCinematicDialog();
  const [history,setHistory]=useState<Conversation[]>([]);
  const [active,setActive]=useState("");
  const [historyReady,setHistoryReady]=useState(false);
  const [storageProblem,setStorageProblem]=useState(false);
  const [question,setQuestion]=useState("");
  const [pending,setPending]=useState(false);
  const [consent,setConsent]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [notice,setNotice]=useState("");
  const [copied,setCopied]=useState(-1);
  const [deletePending,setDeletePending]=useState(false);
  const protection=useRef<Protection>(local(protectionKey,{until:0,attempts:[]}));
  const notified=useRef(new Set<string>());
  const knowledge=useRef<Promise<KnowledgeEntry[]> | null>(null);
  const turn=useRef(0);
  const transcript=useRef<HTMLDivElement>(null);
  const turns=history.find(item=>item.id===active)?.turns??[];
  useEffect(()=>()=>{ turn.current++; },[]);
  useEffect(()=>{
    let mounted = true;
    void readPrivateChats(normalizeHistory).then(entries => {
      if (!mounted) return;
      setHistory(entries);
      setActive(entries[0]?.id ?? "");
    }).catch(() => { if (mounted) setStorageProblem(true); })
      .finally(() => { if (mounted) setHistoryReady(true); });
    return () => { mounted = false; };
  }, []);
  useEffect(()=>{ if(transcript.current) transcript.current.scrollTop=transcript.current.scrollHeight; },[turns,pending]);

  function update(entries:Conversation[]){
    setHistory(entries);
    void savePrivateChats(entries).then(() => setStorageProblem(false), () => setStorageProblem(true));
  }
  function reset(){
    turn.current++;
    setPending(false);
    setActive("");
    setQuestion("");
    setConsent(false);
    setDeletePending(false);
    setCopied(-1);
    setNotice("");
  }
  function readKnowledge() {
    if (!knowledge.current) {
      knowledge.current = fetch(`/api/ask-budi/knowledge?lang=${lang}`).then(async response => {
        if (!response.ok) throw new Error("Portfolio knowledge unavailable");
        const data:unknown = await response.json();
        if (!Array.isArray(data)) throw new Error("Invalid portfolio knowledge");
        return data as KnowledgeEntry[];
      }).catch(error => {
        knowledge.current = null;
        throw error;
      });
    }
    return knowledge.current;
  }
  const openChat = useEffectEvent(() => {
    if (!opener.current) return;
    if (protection.current.until > Date.now()) setNotice(words.blocked);
    modal.show(opener.current);
    void readKnowledge().catch(() => undefined);
  });
  useEffect(() => {
    const frame = requestAnimationFrame(() => openChat());
    return () => cancelAnimationFrame(frame);
  }, [openRequest]);

  async function submit(value:string){
    const clean=value.trim().slice(0,500);
    if(!clean||pending||!historyReady)return;
    const time=Date.now();
    const guard=protection.current;
    if(guard.until>time){setNotice(words.blocked);return;}
    const attempts=(Array.isArray(guard.attempts)?guard.attempts:[]).filter(entry=>time-entry.time<60_000);
    const normalized=normalizeQuestion(clean);
    const abuse=isTargetedAbuse(clean);
    const repetitive=attempts.filter(entry=>entry.text===normalized).length>=2;
    if(abuse||repetitive){
      protection.current={until:time+(abuse?30:10)*60_000,attempts:[]};
      store(protectionKey,protection.current);
      setQuestion("");
      setNotice(words.blocked);
      return;
    }
    if(attempts.filter(entry=>time-entry.time<12_000).length>=5){setNotice(words.wait);return;}
    protection.current={until:0,attempts:[...attempts,{time,text:normalized}].slice(-12)};
    // Only the expiry crosses reloads. The short anti-spam buffer stays in memory.
    store(protectionKey,{until:0,attempts:[]});
    setNotice("");
    setQuestion("");
    setPending(true);
    const current=history.find(item=>item.id===active)??freshChat();
    const last=current.turns.at(-1);
    const request = ++turn.current;
    try {
      const entries = await readKnowledge();
      if (request !== turn.current) return;
      const result=retrieveAnswer(clean,entries,last?.context,lang,last?.language);
      const next={id:current.id,turns:[...current.turns,{question:clean,text:result.text,actions:result.actions,language:result.lang,context:result.id}].slice(-30)};
      update([next,...history.filter(chat=>chat.id!==current.id)].slice(0,8));
      setActive(current.id);
      setPending(false);
      if(emailNotifications&&consent&&!notified.current.has(current.id)&&!current.turns.length){
        notified.current.add(current.id);
        void fetch("/api/ask-budi/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId:current.id,consent:true})}).catch(()=>undefined);
      }
    } catch {
      if (request !== turn.current) return;
      setQuestion(clean);
      setPending(false);
      setNotice(fr ? "Les informations du portfolio sont indisponibles. Réessayez dans un instant." : "Portfolio information is temporarily unavailable. Try again in a moment.");
    }
  }

  function send(event:FormEvent<HTMLFormElement>){event.preventDefault();submit(question);}
  return <dialog className="ask-dialog" id="ask-budi" ref={modal.dialog} aria-labelledby="ask-budi-title"
      data-expanded={expanded} data-lenis-prevent onClose={modal.restore} onPointerDown={modal.backdropStart} onClick={modal.backdropClick}>
      <div className="ask-shell">
        <header className="ask-header">
          <div><h2 id="ask-budi-title">Ask BUDI</h2><p>{words.local}</p>
            {storageProblem && <p role="status">{fr ? "Le stockage chiffré est indisponible dans ce navigateur." : "Encrypted storage is unavailable in this browser."}</p>}
          </div>
          <button type="button" aria-label={expanded?words.collapse:words.expand} onClick={()=>setExpanded(!expanded)}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
          <button type="button" aria-label={words.close} onClick={()=>modal.close()}><ChevronDown size={20}/></button>
        </header>
        <div className="ask-tools">
          <button type="button" onClick={reset}>{words.reset}</button>
          <label><span className="sr-only">{words.history}</span><select aria-label={words.history} value={active} disabled={pending}
            onChange={event=>{setActive(event.target.value);setCopied(-1);setConsent(false);setNotice("");}}>
            <option value="">{words.history}</option>{history.map(chat=><option key={chat.id} value={chat.id}>{chat.turns[0]?.question.slice(0,45)}</option>)}
          </select></label>
          {(history.length>0 || storageProblem) && <button type="button" disabled={!historyReady} onClick={()=>{
            if(!deletePending){setDeletePending(true);return;}
            reset();update([]);
          }}>{deletePending?(fr?"Confirmer":"Confirm deletion"):words.clear}</button>}
        </div>
        <div className="ask-transcript" ref={transcript} role="log" aria-live="polite" aria-busy={pending}>
          {!turns.length && <div className="ask-empty"><p>{words.empty}</p><div>{words.suggestions.map(item=><button key={item} type="button" disabled={pending || !historyReady} dir="auto" onClick={()=>submit(item)}>{item}</button>)}</div></div>}
          {turns.map((turn,index)=><article className="ask-turn" key={index}>
            <p className="ask-question" dir="auto">{turn.question}</p>
            <div className="ask-answer" lang={turn.language} dir={turn.language==="ar"?"rtl":"ltr"}>
              <p>{turn.text}</p>
              {turn.actions.length>0 && <div className="ask-actions">{turn.actions.filter(action=>allowedAction.test(action.href)).map(action=>{
                const external = action.href.startsWith("https://");
                return <a key={action.href} href={action.href} target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined} onClick={()=>{if(!external) modal.close({restoreFocus:false});}}>{action.label}</a>;
              })}</div>}
              <button type="button" className="ask-copy" onClick={()=>void navigator.clipboard?.writeText(turn.text).then(()=>setCopied(index)).catch(()=>setNotice(fr?"Copie indisponible":"Clipboard unavailable"))}><Copy size={13}/>{copied===index?words.copied:words.copy}</button>
            </div>
          </article>)}
          {pending&&<p className="ask-typing" role="status">{words.typing}</p>}
        </div>
        {notice&&<p className="ask-notice" role="status">{notice}</p>}
        <form className="ask-form" onSubmit={send}>
          {emailNotifications&&!turns.length&&<label className="ask-consent"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/>{words.consent}
            {emailNotifications==="test" && (fr?" Aperçu : aucun e-mail envoyé.":" Preview: no email is sent.")}</label>}
          <div><input data-dialog-focus aria-label={words.input} placeholder={words.input} dir="auto" value={question} maxLength={500} onChange={event=>setQuestion(event.target.value)}/>
            <button type="submit" aria-label={words.send} disabled={pending||!historyReady||!question.trim()}><Send size={18}/></button></div>
        </form>
      </div>
    </dialog>
}
