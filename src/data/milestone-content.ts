import type { Competition, Milestone, Organization } from "./milestones";

function mark(name: string, file: string): Organization {
  return { name, logo: "/images/milestones/" + file + ".webp" };
}

const suez = "Suez University";
const iadc = mark("IADC Suez University Student Chapter", "iadc");
const mcit = mark("Ministry of Communications and Information Technology (MCIT)", "mcit");
const participant = { en:"Participant", fr:"Participation", ar:"مشارك" };
const attendee = { en:"Attendee", fr:"Présence", ar:"حضور" };
const ideaSpace = { en:"Idea Space Suez", fr:"Idea Space Suez", ar:"Idea Space السويس" };
const universitySports = { en:"University sports · Football", fr:"Sport universitaire · Football", ar:"رياضة جامعية · كرة القدم" };
const sports = { en:"Sports · Football", fr:"Sport · Football", ar:"رياضة · كرة القدم" };
const gold = { id:"gold", medal:"gold", title:{ en:"Gold", fr:"Or", ar:"ذهبية" } } as const;
const silver = { id:"silver", medal:"silver", title:{ en:"Silver", fr:"Argent", ar:"فضية" } } as const;

function football(id: string, title: Competition["title"], category: Competition["category"], ranking: 1 | 2): Competition {
  return { id, title, category, ranking, kind:"competition", published:true, sport:"football",
    status:ranking === 1 ? "winner" : "ranked", awards:[ranking === 1 ? gold : silver] };
}

export const milestoneContent: readonly Milestone[] = [
  football("teachers-football-first", {
    en:"Teachers Football Tournament — First Edition",
    fr:"Tournoi de football des enseignants — Première édition",
    ar:"دورة المدرسين الأولى لكرة القدم",
  }, sports, 1),
  football("science-football-level-one", {
    en:"Faculty of Science Football Tournament — Level One",
    fr:"Tournoi de football de la Faculté des sciences — Niveau 1",
    ar:"بطولة كلية العلوم لكرة القدم — المستوى الأول",
  }, universitySports, 1),
  football("science-football-level-two", {
    en:"Faculty of Science Football Tournament — Level Two",
    fr:"Tournoi de football de la Faculté des sciences — Niveau 2",
    ar:"بطولة كلية العلوم لكرة القدم — المستوى الثاني",
  }, universitySports, 1),
  football("teachers-football-second", {
    en:"Teachers Football Tournament — Second Edition",
    fr:"Tournoi de football des enseignants — Deuxième édition",
    ar:"دورة المدرسين الثانية لكرة القدم",
  }, sports, 2),
  {
    id:"green-ai-hackathon", kind:"event", published:true, featured:true, accent:"green",
    poster:"/images/milestones/green-ai-poster.webp",
    title:{ en:"AI Hackathon for a Greener Economy", fr:"AI Hackathon for a Greener Economy", ar:"هاكاثون الذكاء الاصطناعي من أجل الاقتصاد الأخضر" },
    aliases:["هاكاثون","هاكاثون الاقتصاد الاخضر","الهاكاثون","ai hackathon","hackathon"],
    start:"2026-10-20", end:"2026-10-22",
    venue:{ en:"Seminar Hall, Faculty of Computers and Information, Suez University", fr:"Salle de séminaire, Faculté d’informatique et d’information, Université de Suez", ar:"قاعة السيمينار، كلية الحاسبات والمعلومات، جامعة السويس" },
    category:{ en:"AI · Technology · Sustainability", fr:"IA · Technologie · Durabilité", ar:"ذكاء اصطناعي · تكنولوجيا · استدامة" },
    role:participant,
    description:{
      en:"Mohamed participated in a university hackathon exploring AI, the Internet of Things and practical responses to environmental and community challenges.",
      fr:"Mohamed a participé à un hackathon universitaire consacré à l’IA, à l’Internet des objets et aux solutions concrètes aux défis environnementaux et sociaux.",
      ar:"محمد شارك في هاكاثون جامعي عن الذكاء الاصطناعي وإنترنت الأشياء، واستكشاف حلول للتحديات البيئية والمجتمعية.",
    },
    brands:[mark(suez,"suez-university"),mark("Faculty of Computers and Information, Suez University","faculty-computers"),mcit,mark("CREATIVA Innovation Hubs","creativa"),mark("ANOMALY","anomaly")],
  },
  {
    id:"artopia", kind:"event", published:true, accent:"art",
    poster:"/images/milestones/artopia-poster.webp",
    title:{ en:"ARTOPIA", fr:"ARTOPIA", ar:"ARTOPIA" },
    aliases:["ارتوبيا","ارتوبيا ايه","ارتوبيا كانت امتى"],
    start:"2026-12-08", venue:ideaSpace, organizer:iadc.name, role:attendee,
    category:{ en:"Art · Culture", fr:"Art · Culture", ar:"فن · ثقافة" },
    description:{
      en:"Mohamed attended a cultural gathering centered on paintings, creative artwork and artistic expression.",
      fr:"Mohamed a assisté à une rencontre culturelle autour de la peinture, des œuvres créatives et de l’expression artistique.",
      ar:"محمد حضر فعالية ثقافية وفنية لعرض اللوحات والأعمال الإبداعية.",
    },
    brands:[mark("ARTOPIA","artopia"),iadc],
  },
  {
    id:"vs-film", kind:"event", published:true, accent:"film",
    poster:"/images/milestones/vs-film-poster.webp",
    title:{ en:"VS-FILM — The Very Short Films Festival", fr:"VS-FILM — Festival des films très courts", ar:"VS-FILM — مهرجان الأفلام القصيرة جدًا" },
    aliases:["vs film","مهرجان الافلام القصيره","مهرجان الافلام القصيره جدا"],
    start:"2026-10-28",
    venue:{ en:"Suez University Theater", fr:"Théâtre de l’Université de Suez", ar:"مسرح جامعة السويس" },
    role:attendee, category:{ en:"Film · Culture", fr:"Cinéma · Culture", ar:"سينما · ثقافة" },
    description:{
      en:"Mohamed attended a festival celebrating very short films, sketches and visual storytelling.",
      fr:"Mohamed a assisté à un festival consacré aux films très courts, aux sketches et à la narration visuelle.",
      ar:"محمد حضر مهرجان بيحتفي بالأفلام القصيرة جدًا والاسكتشات والحكي بالصورة.",
    },
    brands:[mark("VS-FILM","vs-film"),mark(suez,"suez-university-film"),mark("Suez National University","suez-national")],
  },
  {
    id:"iadc-opening", kind:"event", published:true,
    poster:"/images/milestones/iadc-opening-poster.webp",
    title:{ en:"IADC SUSC Opening Party", fr:"IADC SUSC Opening Party", ar:"IADC SUSC Opening Party" },
    aliases:["iadc susc","iadc opening","حفل افتتاح iadc"],
    start:"2026-10-27",
    venue:{ en:"Idea Space, Suez University", fr:"Idea Space, Université de Suez", ar:"Idea Space، جامعة السويس" },
    organizer:iadc.name, role:attendee,
    category:{ en:"Student activities · Community", fr:"Activités étudiantes · Communauté", ar:"أنشطة طلابية · مجتمع" },
    description:{
      en:"Mohamed attended the opening of the student chapter’s new season and explored its activities.",
      fr:"Mohamed a assisté à l’ouverture de la nouvelle saison du club étudiant et découvert ses activités.",
      ar:"محمد حضر افتتاح الموسم الجديد للفرع الطلابي واتعرّف على أنشطته.",
    },
    brands:[iadc],
  },
  {
    id:"fury", kind:"event", published:true,
    title:{ en:"Fury", fr:"Fury", ar:"Fury" }, aliases:["فيوري","فوري"],
    role:participant,
    description:{ en:"Mohamed took part in an event known as Fury. Event details are pending confirmation.", fr:"Mohamed a participé à un événement connu sous le nom de Fury. Ses détails restent à confirmer.", ar:"محمد شارك في فعالية معروفة باسم Fury. تفاصيل الفعالية لسه في انتظار التأكيد." },
  },
  {
    id:"red-bull", kind:"event", published:true,
    title:{ en:"Red Bull", fr:"Red Bull", ar:"Red Bull" }, aliases:["ريد بول","ريدبول"],
    role:participant,
    description:{ en:"Mohamed took part in a Red Bull event. The official event title and date are pending confirmation.", fr:"Mohamed a participé à un événement Red Bull. Son titre officiel et sa date restent à confirmer.", ar:"محمد شارك في فعالية Red Bull. الاسم الرسمي والتاريخ لسه في انتظار التأكيد." },
  },
  {
    id:"cisco-networking-cybersecurity", kind:"course", published:true, status:"in-progress", provider:"Cisco",
    title:{ en:"Cisco — Networking & Cybersecurity", fr:"Cisco — Réseaux et cybersécurité", ar:"Cisco — الشبكات والأمن السيبراني" },
    aliases:["cisco","سيسكو","كورس الشبكات"],
    category:{ en:"Networking & cybersecurity", fr:"Réseaux et cybersécurité", ar:"شبكات وأمن سيبراني" },
    description:{ en:"Building practical foundations in networking, infrastructure and cybersecurity.", fr:"Acquisition de bases pratiques en réseaux, infrastructure et cybersécurité.", ar:"بيتعلّم أساسيات الشبكات والبنية التحتية والأمن السيبراني بشكل عملي." },
    brands:[{name:"Cisco",logo:"/images/milestones/cisco.svg"}],
  },
  {
    id:"microsoft-office-tools", kind:"course", published:true, status:"in-progress", provider:"Microsoft Office",
    title:{ en:"Microsoft Office Tools", fr:"Outils Microsoft Office", ar:"أدوات Microsoft Office" },
    aliases:["office","اوفيس","مايكروسوفت","كورس اوفيس"],
    category:{ en:"Digital productivity", fr:"Productivité numérique", ar:"إنتاجية رقمية" },
    description:{ en:"Developing practical proficiency in Microsoft Office tools for academic and professional work.", fr:"Développement de compétences pratiques avec les outils Microsoft Office pour les études et le travail.", ar:"بيطوّر مهارات استخدام أدوات Microsoft Office للدراسة والشغل." },
    brands:[mark("Microsoft","microsoft")],
  },
  {
    id:"ai-huawei-mcit", kind:"course", published:true, status:"in-progress", provider:"Huawei · MCIT",
    title:{ en:"Artificial Intelligence — Huawei & MCIT", fr:"Intelligence artificielle — Huawei et MCIT", ar:"الذكاء الاصطناعي — Huawei وMCIT" },
    aliases:["هواوي","huawei","كورس الذكاء الاصطناعي","كورس ai","كورس هواوي"],
    category:{ en:"Artificial intelligence", fr:"Intelligence artificielle", ar:"ذكاء اصطناعي" },
    description:{ en:"Studying AI fundamentals through a training program associated with Huawei and Egypt’s Ministry of Communications and Information Technology.", fr:"Étude des bases de l’IA dans le cadre d’un programme associé à Huawei et au ministère égyptien des Communications et des Technologies de l’information.", ar:"بيدرس أساسيات الذكاء الاصطناعي ضمن تدريب مرتبط بهواوي ووزارة الاتصالات وتكنولوجيا المعلومات المصرية." },
    brands:[mark("Huawei","huawei"),mcit],
  },
];
