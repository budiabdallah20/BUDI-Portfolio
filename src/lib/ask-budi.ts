export type AnswerLanguage = "ar" | "en" | "fr";
export type AnswerAction = { label: string; href: string };
export type Answer = { text: string; actions: AnswerAction[] };
export type KnowledgeEntry = {
  id: string;
  aliases: readonly string[];
  answers: Record<AnswerLanguage, string>;
  actions: AnswerAction[];
};

export function normalizeQuestion(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/\p{M}|ـ/gu, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const followUpWords = new Set(("وايه ايه اي طيب وطب طب تمام وممكن ممكن وعاوز عاوز عن كمان ده دي بتاعه بتاعها او " +
  "what about it its that the and show me tell more please et son ses ce projet plus details " +
  "تقنياته تقنياتها تكنولوجي التقنيات رابطه لينكه لينكها رابط لينك حاله demo stack github repository technologies lien status statut").split(" "));
const french = /\b(bonjour|parle|ses|quels|quelles|qu est|montre|diplome|certificats|contacter|comment|merci|quel|etudie|etudes|projets|competences|universite|travail|francais|plus|naissance|anniversaire|pere|fratrie|moyenne|lycee|scolaire|nom complet|medailles|evenements|formations|cours)\b/;
const explicitChannel = [
  ["whatsapp", /(?:^| )(?:واتس(?:\s*ا?ب)?|وتساب|وتس اب|whats\s*app)(?: |$)/],
  ["phone", /^(?:(?:ممكن|عايز|عاوز|ينفع|لو سمحت) )?(?:رن عليه|اتصل|دق عليه|رقم التليفون|كلمني|call|appeler)(?: |$)/],
  ["email", /(?:^| )(?:افتح(?:لي)? (?:البريد|الايميل|ايميل)|ابعت(?:له)? ايميل|مسوده ايميل|email draft|e mail|courriel)(?: |$)/],
  ["instagram", /(?:^| )(?:(?:ال)?انستا(?:جرام|غرام)?|انستغرام|instagram|insta)(?: |$)/],
  ["location", /(?:^| )(?:ساكن|عايش|مقيم|عنوانه|مكانه|موقعه الجغرافي|(?:ال)?لوكيشن|خرائط|where does .{1,30} live|where is .{1,30} based|location|ou habite)(?: |$)/],
] as const;

function questionParts(query: string) {
  const separator = /\s+و\s*(?=(?:مواليد|اتولد|عمره|عنده كام|عندك كام|في كليه|في جامعه|في سنه|اسمه كامل|اسمه بالكامل|اسم والده|اسم ابوه|اسماء مشاريعه|اسامي مشاريعه|اسامي مشاريعي|ايه مشاريعه|معدله)(?: |$))/u;
  return query.split(/[؟?\n]+/u).flatMap(part => normalizeQuestion(part).split(separator)).filter(Boolean);
}

function isContextualFollowUp(normalized: string, previous?: string) {
  return previous !== undefined
    && /^(?:primary-school|prep-school(?:-first|-final)?|secondary-school|university-gpa|study|academic-year)$/.test(previous)
    && /^(?:(?:و|طب |طيب )?)(?:جاب كام|جايب كام|كان جايب كام|مجموعه كام|ترتيبه (?:كام|كان ايه)|تقديره ايه|النسبه كام)$/.test(normalized);
}

function bestEntry(normalized: string, entries: KnowledgeEntry[], previous?: string, isFollowUp = false) {
  const words = new Set(normalized.split(" "));
  const channel = explicitChannel.find(([, pattern]) => pattern.test(normalized))?.[0];
  const phrase = " " + normalized + " ";
  const scored = entries.map(entry => ({
    entry,
    score: Math.max(0, ...entry.aliases.map(alias => {
      const term = normalizeQuestion(alias);
      if (!term) return 0;
      if (normalized === term) return 24 + term.length / 40;
      if (phrase.includes(" " + term + " ")) return 10 + term.length / 8;
      const parts = term.split(" ");
      return parts.length > 1 && parts.every(part => words.has(part)) ? 7 + parts.length : 0;
    })) + (entry.id === previous && (isFollowUp || isContextualFollowUp(normalized, previous)) ? 30 : 0) + (entry.id === channel ? 40 : 0),
  })).sort((a,b) => b.score - a.score);
  return scored[0]?.score > 0 ? scored[0].entry : undefined;
}

export function retrieveAnswer(query: string, entries: KnowledgeEntry[], previous: string | undefined, siteLanguage: "en" | "fr", previousLanguage?: AnswerLanguage) {
  const normalized = normalizeQuestion(query);
  const tokens = normalized ? normalized.split(" ") : [];
  const isFollowUp = tokens.length > 0 && tokens.every(word => followUpWords.has(word));
  const lang: AnswerLanguage = /\p{Script=Arabic}/u.test(query) ? "ar" :
    french.test(normalized) ? "fr" :
    /\b(?:what|show|tell|who|about|how|his|hello)\b/.test(normalized) && !isFollowUp ? "en" :
    isFollowUp && previousLanguage ? previousLanguage : siteLanguage;
  const parts = questionParts(query);
  const hits = new Set(parts.map(part => bestEntry(part, entries, previous, parts.length === 1 && isFollowUp)).filter(entry => entry !== undefined));
  if (hits.size > 0) {
    let id = previous;
    const replies = new Set<string>();
    const actions = new Map<string, AnswerAction>();
    for (const entry of hits) {
      if (entry.id !== "greeting" && entry.id !== "thanks") id = entry.id;
      replies.add(entry.answers[lang]);
      for (const action of entry.actions) actions.set(action.href, action);
    }
    return { id, lang, text: [...replies].join("\n\n"), actions: [...actions.values()] };
  }
  return { id: previous, lang, text: {
    ar: "المعلومة دي مش موجودة عندي في البورتفليو. تقدر تسألني عن محمد أو دراسته أو مشاريعه، أو تتواصل معاه مباشرة.",
    en: "I don’t have that information in the portfolio. Ask about Mohamed, his studies or projects, or contact him directly.",
    fr: "Cette information ne figure pas dans le portfolio. Posez une question sur Mohamed, ses études ou ses projets, ou contactez-le.",
  }[lang], actions: entries.find(entry => entry.id === "contact")?.actions ?? [] };
}

const targetedAbuse = [
  /(?:^| )(?:انت|انتي|انتم|يا بوت|يا بودي|انت يا)(?: |$).{0,32}(?:غبي|حقير|متخلف|حيوان|اخرس)(?: |$)/,
  /(?:^| )(?:كس امك|ابن الكلب|يلعن امك)(?: |$)/,
  /\b(?:you(?: are| re)?|you fucking) (?:(?:an|a) )?(?:idiot|moron|piece of shit)\b/,
  /\b(?:fuck you|kill yourself)\b/,
];
export function isTargetedAbuse(text: string) {
  const query = normalizeQuestion(text);
  if (/["“”«»]/.test(text) || /^(?:يعني ايه|ايه معني|ما معني|ما هو معني|معني|ترجم|ما المقصود|what does|what is the meaning|translate|someone said|حد قالي)/.test(query)) return false;
  return targetedAbuse.some(pattern => pattern.test(query.replace(/(.)\1{2,}/g, "$1")));
}
