import { editorialSkills } from "@/data/editorial-skills";
import { personal, profile, socialLinks, heroCopy } from "@/data/portfolio";
import { projectSlug, showcaseProjects } from "@/data/showcase-projects";
import { studioServices } from "@/data/studio-services";
import { publicHttpsUrl, setupContent, type NowContent } from "@/data/human-side";
import { milestoneKnowledge } from "@/lib/milestone-knowledge";
import { homeSectionHref, type HomeVisibility } from "@/config/home-visibility";
import { projectDisplayState, statusFor } from "@/components/sections/ProjectPresentation";
import { isAvailableInCairo } from "@/components/WorkStatus";
import type { Lang } from "@/i18n/dictionaries";
import type { AcademicStatus } from "@/lib/education";
import type { RemoteContent } from "@/lib/content";
import type { AnswerAction, KnowledgeEntry } from "@/lib/ask-budi";
import { biographyKnowledge } from "@/lib/budi-biography";

export function portfolioKnowledge(content: RemoteContent | null, lang: Lang, academic: AcademicStatus, now: NowContent, visibility: HomeVisibility): KnowledgeEntry[] {
  const fr = lang === "fr";
  const instant = new Date();
  const available = isAvailableInCairo(instant);
  const link = (label: string, hash: string): AnswerAction => ({ label, href: "/" + lang + homeSectionHref(hash, visibility) });
  const school = personal.education[0];
  const academicPeriod = academic.stages.find(stage => stage.level === academic.level)?.period;
  const academicAnswers = {
    ar: academic.kind === "graduated" ? "محمد اتخرج سنة " + academic.graduatedYear + "."
      : academic.isCompleted ? "محمد خلّص المستويات حسب الجدول. تأكيد التخرج الرسمي لسه مش منشور."
      : "محمد حاليًا في السنة " + (["الأولى", "التانية", "التالتة", "الرابعة"][academic.level - 1]) + (academicPeriod ? " (" + academicPeriod + ")." : "."),
    en: academic.kind === "graduated" ? "Mohamed graduated in " + academic.graduatedYear + "."
      : academic.isCompleted ? academic.statusNoteEn : "Mohamed is in Year " + academic.level + " (" + academic.academicYearEn + ").",
    fr: academic.kind === "graduated" ? "Mohamed a obtenu son diplôme en " + academic.graduatedYear + "."
      : academic.isCompleted ? academic.statusNoteFr : "Mohamed est en année " + academic.level + " (" + academic.academicYearFr + ").",
  };
  const projects = showcaseProjects(content, lang);
  const list = projects.map(item => item.title).join(" · ");
  const skillCatalog = editorialSkills(content, lang);
  const alternateSkills = new Map(editorialSkills(content, fr ? "en" : "fr").map(item => [item.anchor, item.detail]));
  const skillNames = skillCatalog.map(item => item.name).join(", ");
  const servicesEn = studioServices.map(item => item.en.name).join(" · ");
  const servicesFr = studioServices.map(item => item.fr.name).join(" · ");
  const contact = socialLinks.filter(item => item.label === "WhatsApp" || item.label === "GitHub" || item.label === "LinkedIn");
  const whatsapp = contact.find(item => item.label === "WhatsApp");
  const instagram = socialLinks.find(item => item.label === "Instagram");
  const phoneAction = { label: fr ? "Appeler Mohamed" : "Call Mohamed", href: profile.phoneHref };
  const emailAction = { label: fr ? "Préparer un e-mail" : "Draft an email", href: "mailto:" + profile.email + "?subject=" + encodeURIComponent(fr ? "Demande de projet" : "Project inquiry") };
  const entries: KnowledgeEntry[] = [
    { id:"greeting", aliases:["عامل اي","عامل ايه","عامل إيه يا بودي","اخبارك ايه","ايه الاخبار","ازيك","إزيك","ازيك يا كبير","ازيكو","ازي الحال","كيف حالك","السلام عليكم","صباح الخير","مساء الخير","hello","hi","how are you","hey","bonjour","salut","comment ca va","ca va"],
      answers:{ ar:"الحمد لله، وإنت عامل إيه؟",en:"I’m doing well, thanks! How are you?",fr:"Ça va bien, merci ! Et toi ?" },actions:[] },
    { id:"thanks", aliases:["شكرا","متشكر","تسلم","تسلم يا كبير","ربنا يخليك","شكرا ليك","thank you","thanks","merci"],
      answers:{ ar:"العفو! لو حابب تعرف حاجة تانية عن محمد أو شغله، اسألني.",en:"You’re welcome! Ask me anything else about Mohamed’s portfolio.",fr:"Avec plaisir ! Posez-moi une autre question sur le portfolio de Mohamed." },actions:[] },
    { id:"location", aliases:["محمد منين","بودي منين","منين","محمد ساكن فين","ساكن فين","عايش فين","انتا منين","انت من فين","ابعت اللوكيشن","فين مكان محمد","فين السويس","من اي محافظه","where is mohamed from","where is mohamed based","show on a map","location","ou habite mohamed","d ou vient mohamed","localisation"],
      answers:{ ar:"محمد من السويس، مصر. ده موقع مدينة السويس على الخريطة.",en:"Mohamed is based in Suez, Egypt. The map link shows the city.",fr:"Mohamed est basé à Suez, en Égypte. Le lien affiche la ville sur la carte." },actions:[{label:"Google Maps",href:profile.locationHref}] },
    ...(instagram ? [{ id:"instagram", aliases:["انستجرام","انستاجرام","انستغرام","انستا","الانستا","انستجرام بتاعه","حساب محمد انستا","وريني الانستجرام","instagram","insta","instagram profile","compte instagram"],
      answers:{ar:"ده حساب محمد على إنستاجرام. افتحه من الزر ده.",en:"Here’s Mohamed’s Instagram profile.",fr:"Voici le profil Instagram de Mohamed."},actions:[{label:"Instagram",href:instagram.href}] }] : []),
    { id:"bio", aliases:["مين بودي","مين محمد","مين صاحب الموقع","عرفني عليك","من هو محمد","about mohamed","who is budi","about budi","tell me about mohamed","qui est mohamed","parle moi de mohamed"],
      answers:{ ar:"بودي هو محمد عبدالله، مطوّر ويب من السويس، مصر. بيشتغل على واجهات React وNext.js وبيوصلها بالـAPIs والبيانات باستخدام TypeScript.", en:profile.name+" is a web developer from Suez, Egypt. He builds responsive React and Next.js interfaces connected to APIs and data with TypeScript.", fr:profile.name+" est développeur web à Suez, en Égypte. Il crée des interfaces React et Next.js reliées aux API et aux données avec TypeScript." }, actions:[link(fr?"À propos":"About","#about")] },
    { id:"study", aliases:["بيدرس ايه","بيدرس فين","بيتعلم ايه","دراسه","جامعه","جامعته","جامعه ايه","كليه","كليته","كليه ايه","في كليه ايه","في جامعه ايه","تخصصه ايه","تخصص","قسمه ايه","تعليم","رحلتي","student","study","studies","studying","education","university","school","faculty","major","etudes","etudie","universite","formation","specialite"],
      answers:{ ar:"محمد بيدرس في كلية العلوم، جامعة السويس، قسم رياضيات وعلوم حاسب. "+academicAnswers.ar, en:school.department.en+" · "+school.faculty.en+" · "+school.school.en+". "+academicAnswers.en, fr:school.department.fr+" · "+school.faculty.fr+" · "+school.school.fr+". "+academicAnswers.fr },actions:[link(fr?"Parcours":"Academic journey","#about")] },
    { id:"academic-year", aliases:["في سنه كام","في سنه ايه","سنه كام في الكليه","محمد في سنه كام","سنه دراسيه","المستوى الدراسي","المستوي الدراسي","اتخرج ولا لسه","اتخرج امتى","هو اتخرج","متخرج","academic year","what year is he in","year of study","has he graduated","annee d etudes","niveau d etudes","a t il obtenu son diplome"],
      answers:academicAnswers, actions:[link(fr?"Parcours":"Academic journey","#about")] },
    ...biographyKnowledge(link(fr?"À propos":"About","#about"), instant),
    { id:"skills", aliases:["مهاراته","مهارات","تقنيات","بيستخدم ايه","skills","stack","technologies","competences","outils"],
      answers:{ ar:"المهارات المعروضة في الموقع: "+skillNames+".",en:"Skills listed in the portfolio: "+skillNames+".",fr:"Compétences présentées : "+skillNames+"." }, actions:[link(fr?"Compétences":"Skills","#skills")] },
    { id:"learning", aliases:["سيكيورتي","امن سيبراني","الامن السيبراني","هندسه برمجيات","cybersecurity","software engineering","learning","cybersecurite","genie logiciel"],
      answers:{ ar:"مجالات بيتعلمها محمد: الأمن السيبراني وهندسة البرمجيات.",en:"Mohamed’s current learning interests: "+now.learning.map(item=>item.en).join(", ")+".",fr:"Domaines d’apprentissage : "+now.learning.map(item=>item.fr).join(", ")+"." }, actions:[link(fr?"Ma méthode":"How I work","#about-approach")] },
    { id:"now", aliases:["شغال على ايه","شغال علي ايه دلوقتي","بيشتغل على ايه حاليا","الجديد ايه","فينورا","finora","currently building","current project","projet en cours"],
      answers:{ ar:"في قسم BUDI Now هتلاقي "+(now.project.arabicName||now.project.name)+"، وحالته المعلنة: "+(now.project.status.en==="In development"?"قيد التطوير":now.project.status.en)+".",en:now.project.name+" · "+now.project.status.en+".",fr:now.project.name+" · "+now.project.status.fr+"." },
      actions:publicHttpsUrl(now.project.publicUrl) ? [{label:now.project.name,href:publicHttpsUrl(now.project.publicUrl)!}] : [link(fr?"Projets":"Projects","#projects")] },
    { id:"setup", aliases:["نوع اللابتوب","لاب توب","اللابتوب","بيشتغل على جهاز ايه","امكانيات الجهاز","مواصفات جهازه","الاعدادات","setup","laptop","workstation","ordinateur"],
      answers:{ ar:"جهاز محمد "+setupContent.laptop.name.en+"، ومواصفاته المنشورة: "+setupContent.laptop.specs.map(spec=>spec.value.en).join("، ")+".",en:setupContent.laptop.name.en+" · "+setupContent.laptop.specs.map(spec=>spec.value.en).join(" · "),fr:setupContent.laptop.name.fr+" · "+setupContent.laptop.specs.map(spec=>spec.value.fr).join(" · ") },
      actions:[link(fr?"À propos":"About","#about")] },
    { id:"pricing", aliases:["بكام","بكم","سعر الموقع","بتاخد كام","تكلفه","ميزانيه","عرض سعر","مده التنفيذ","pricing","budget","quote","deadline","prix","devis","delai"],
      answers:{ ar:"مفيش سعر أو مدة ثابتة منشورة. ابعت لمحمد وصف المشروع والنتيجة اللي محتاجها والموعد المتوقع عشان يراجع التفاصيل معاك.",en:"No fixed price or turnaround is published. Share the scope, goal, and target deadline with Mohamed for a quote.",fr:"Aucun tarif ni délai fixe n’est publié. Envoyez le périmètre, l’objectif et la date souhaitée pour demander un devis." },actions:[emailAction] },
    { id:"football", aliases:["كوره","كره القدم","كورة","فوتبول","اهتمامات","هوايات","بيشجع مين","بيشجع ايه","بيشجع انهي فريق","انديه","الاهلي","برشلونه","football","soccer","interests","hobbies","favorite teams","loisirs","clubs de coeur"],
      answers:{ ar:"محمد بيحب الكورة وبيشجع الأهلي وبرشلونة.",en:"Mohamed follows football and supports Al Ahly SC and FC Barcelona.",fr:"Mohamed suit le football et soutient Al Ahly SC et le FC Barcelone." }, actions:[link(fr?"À propos":"Personal interests","#about")] },
    { id:"services", aliases:["بيقدم خدمات ايه","خدمات","خدمه","بتعمل ايه","service","services","offer","prestations","مشروع جديد"],
      answers:{ ar:"الخدمات هي تطوير مواقع وتطبيقات، بناء أنظمة مخصصة، وصيانة وتحسين ودعم تقني.",en:servicesEn+".",fr:servicesFr+"." },actions:[link("Services","#services")] },
    { id:"availability", aliases:["متاح","متاح للشغل","متاح دلوقتي","مواعيد شغله","التوافر","التوفر","availability","available for work","disponibilite"],
      answers:{ ar:"وقت فتح الصفحة، حالة التوافر كانت "+(available?"متاح للشغل.":"خارج وقت التوافر.")+" تقدر تبعت تفاصيل المشروع من قسم التواصل.",
        en:"When the page loaded, Mohamed was "+(available?"available for work.":"outside his availability hours.")+" Use the contact section to share project details.",
        fr:"À l’ouverture de la page, Mohamed était "+(available?"disponible pour travailler.":"en dehors de ses heures de disponibilité.")+" Utilisez la section Contact pour présenter votre projet." },actions:[link("Contact","#contact")] },
    { id:"gallery", aliases:["لايف فريم","معرض الصور","صور محمد","صوره","life in frames","photo gallery","photos","instants en images","galerie photo"],
      answers:{ ar:"هتلاقي صور محمد المنشورة في شريط Life in Frames بين النبذة والخدمات.",en:"Mohamed’s published photos are in the Life in Frames filmstrip between About and Services.",fr:"Les photos publiées de Mohamed figurent dans la pellicule Instants en images, entre À propos et Services." },actions:[link(fr?"Instants en images":"Life in Frames","#life-in-frames")] },
    { id:"support", aliases:["ادعم محمد","دعم بودي","ازاي ادعمه","صفحه الدعم","تبرع","support budi","support page","donate","soutenir budi","page de soutien"],
      answers:{ ar:"طرق الدعم اللي محمد مفعّلها هتلاقيها في صفحة الدعم.",en:"The Support page lists the methods Mohamed has enabled.",fr:"La page de soutien présente les moyens activés par Mohamed." },actions:[{label:fr?"Soutien":"Support",href:"/"+lang+"/support"}] },
    { id:"quality", aliases:["اختبارات الموقع","اداء الموقع","نتائج الاختبارات","quality proof","site performance","test results","performances du site","resultats des tests"],
      answers:{ ar:"صفحة Quality Proof فيها قياسات الأداء والاختبارات المنشورة للموقع.",en:"Quality Proof contains the portfolio’s published performance measurements and test results.",fr:"La page Quality Proof présente les mesures de performance et les résultats de tests publiés." },actions:[{label:"Quality Proof",href:"/"+lang+"/quality"}] },
    { id:"method", aliases:["بتشتغل ازاي","طريقه الشغل","خطوات الشغل","workflow","process","how do you work","methode"],
      answers:{ ar:"محمد بيركز على وضوح الواجهة، كتابة كود سهل التعديل، قياس التجربة واختبار حالات الفشل.",en:"Clarify the interface, write maintainable code, measure the experience, and check failure cases.",fr:"Clarifier l’interface, préparer les évolutions, mesurer l’expérience et anticiper les erreurs." },actions:[link(fr?"Ma méthode":"How I work","#about-approach")] },
    { id:"projects", aliases:["مشاريعه","مشاريعي","مشاريع","مشروعات","مشروعته","مشروعاته","شغله","اعماله","اسامي مشاريعه","اسامي مشاريعي","اسماء مشاريعه","ايه المشاريع اللي عملها","عمل مشاريع ايه","ايه المشاريع","projects","latest projects","work","portfolio projects","projets","realisations"],
      answers:{ ar:"المشاريع المنشورة في المعرض: "+list+".",en:"Explore the published project gallery: "+list+".",fr:"Les projets du portfolio : "+list+"." },actions:[link(fr?"Projets":"Projects","#projects")] },
    { id:"cv", aliases:["cv","سي في","سيره ذاتيه","resume","curriculum vitae"],
      answers:{ ar:"السيرة الذاتية العامة فيها الملخص المهني والمهارات والمشاريع والتعليم. تقدر تفتحها من زر CV.",en:"Mohamed’s public CV includes a professional summary, technical skills, projects, and education at "+school.school.en+".",fr:"Le CV public de Mohamed présente son profil, ses compétences, ses projets et sa formation à "+school.school.fr+"." },actions:[{label:"CV",href:heroCopy.tertiaryCta.href}] },
    ...milestoneKnowledge(lang),
    ...(whatsapp ? [{ id:"whatsapp", aliases:["واتساب","واتس اب","وتساب","whatsapp"], answers:{ar:"اضغط على واتساب عشان تفتح محادثة مع محمد على رقمه العام. اكتب رسالتك هناك.",en:"Open a WhatsApp chat with Mohamed using his public contact number.",fr:"Ouvrez une conversation WhatsApp avec le numéro public de Mohamed." },actions:[{label:"WhatsApp",href:whatsapp.href}] }] : []),
    { id:"phone", aliases:["اتصل بيه","عايز ارن عليه","رقم موبايله","ممكن اكلمه تليفون","تليفون","هات رقمه","phone number","call him","telephone","appeler"],
      answers:{ ar:"زر الاتصال هيفتح تطبيق التليفون على رقم محمد العام، وتقدر تتصل من هناك.",en:"The Call button opens your device’s dialer with Mohamed’s public number.",fr:"Le bouton Appeler ouvre votre application de téléphone avec son numéro public." },actions:[phoneAction] },
    { id:"email", aliases:["ايميل","ايميله","ميله","ابعتله ميل","افتح بريد","افتح ايميل","بريد الكتروني","email","email him","courriel"],
      answers:{ ar:"اضغط على زر الإيميل، وهتتفتح مسودة لمحمد بعنوان استفسار عن مشروع. اكتب التفاصيل وابعتها بنفسك.",en:"Open an email draft addressed to Mohamed with a project inquiry subject.",fr:"Ouvrez un brouillon adressé à Mohamed avec un objet de demande de projet." },actions:[emailAction] },
    { id:"contact", aliases:["واتساب","واتس","واتس اب","اكلمه","اتواصل","تواصل","رقم","تليفون","ايميل","رقم بودي","whatsapp","contact","email","phone","call","contacter","telephone","joindre","github","لينكدان"],
      answers:{ ar:"تقدر تتواصل مع محمد بالواتساب أو الإيميل أو التليفون، من الروابط العامة دي.",en:"Choose an approved public contact channel below.",fr:"Choisissez un moyen de contact public ci-dessous." },
      actions:[...contact.map(item=>({label:item.label,href:item.href})),phoneAction,emailAction,link("Contact","#contact")] },
  ];
  const extraSocialAliases: Record<string, readonly string[]> = {
    GitHub:["جيت هاب","جيتهاب","github profile","github account","حساب جيت هاب"],
    Facebook:["فيسبوك","فيس بوك","facebook"],
    YouTube:["يوتيوب","يو تيوب","youtube"],
    TikTok:["تيك توك","تيكتوك","tiktok"],
    LinkedIn:["لينكدان","لينكدإن","لينكد ان","linkedin","linked in"],
    X:["تويتر","twitter","حساب x","x profile"],
  };
  for (const social of socialLinks) {
    const aliases = extraSocialAliases[social.label];
    if (!aliases) continue;
    entries.push({ id:"social:"+social.label.toLowerCase(), aliases, answers:{
      ar:"ده الحساب العام لمحمد على "+social.label+".",
      en:"Open Mohamed’s public "+social.label+" profile.",
      fr:"Ouvrez le profil public "+social.label+" de Mohamed.",
    }, actions:[{label:social.label,href:social.href}] });
  }
  const projectAliases: Record<string,string[]> = {
    "budi-portfolio":["بورتفليو بودي","بورتفوليو بودي","budi portfolio"], "raqib":["راقب","رقيب","راقيب","raqib","raqeeb"],
    "lamma":["لمه","لما","lamma","lammа"], "al-sheikh":["الشيخ","شيخ","al sheikh","alsheikh"],
  };
  const projectLocales = {en:fr?showcaseProjects(content,"en"):projects,fr:fr?projects:showcaseProjects(content,"fr")};
  for(const project of projects){
    const slug=projectSlug(project);
    const en=projectLocales.en.find(p=>projectSlug(p)===slug) ?? project;
    const french=projectLocales.fr.find(p=>projectSlug(p)===slug) ?? project;
    const demo=projectDisplayState(project)==="live" ? publicHttpsUrl(project.demo) : null;
    const repo=publicHttpsUrl(project.repo);
    entries.push({id:slug,aliases:[slug,project.title,...projectAliases[slug]??[]],answers:{
      ar:{"raqib":"RAQiB نظام لإدارة العمليات الأكاديمية مرتبط بأدوار الطالب والمحاضر والإدارة.","lamma":"لَمّة لعبة جماعية مصرية مصممة للعب على جهاز مشترك.","al-sheikh":"الشيخ منصة لمطعم تشمل الطلب والإدارة وأدوار التشغيل.","budi-portfolio":"ده موقع محمد الشخصي لعرض السيرة والمهارات والمشاريع."}[slug] ?? project.title,
      en:[en.summary,en.points?.slice(0,3).join(" · "),statusFor(en,false)+" · "+en.tech.join(", ")].filter(Boolean).join("\n"),
      fr:[french.summary,french.points?.slice(0,3).join(" · "),statusFor(french,true)+" · "+french.tech.join(", ")].filter(Boolean).join("\n"),
    },actions:[{label:fr?"Étude de cas":"Case study",href:"/"+lang+"/projects/"+encodeURIComponent(slug)},...(demo?[{label:fr?"Démo":"Live demo",href:demo}]:[]),...(repo?[{label:"GitHub",href:repo}]:[])]});
    const answer=entries.at(-1);
    if(answer) answer.answers.ar += "\n"+(projectDisplayState(project)==="live"?"متاح أونلاين":projectDisplayState(project)==="development"?"قيد التطوير":project.title)+" · "+project.tech.join(", ");
  }
  const skillAliases: Record<string,string[]> = {
    react:["رياكت","ريأكت"], next:["نيكست","نكست","nextjs","next js"],
    typescript:["تايبسكريبت","تايب سكريبت"], javascript:["جافاسكريبت","جافا سكريبت"],
    supabase:["سوبابيس","سوبابيز"], figma:["فيجما"], tailwind:["تيلويند","تايلويند"], node:["نود","نود جي اس","nodejs"],
  };
  for(const skill of skillCatalog){
    if(!skill.detail) continue;
    const alternate=alternateSkills.get(skill.anchor);
    const related=projectLocales.en.filter(project=>project.tech.some(name=>name.toLowerCase()===skill.name.toLowerCase()));
    const projectsText=related.length ? related.map(project=>project.title).join("، ") : "";
    entries.push({ id:"skill:"+skill.anchor, aliases:[skill.name,...(skillAliases[skill.technology]??[])],answers:{
      ar:skill.name+(projectsText ? " من التقنيات اللي محمد استخدمها في: "+projectsText+"." : " موجودة في قائمة مهارات محمد. تفاصيل استخدامها في صفحة المهارة."),
      en:(fr?alternate:skill.detail)||skill.name,
      fr:(fr?skill.detail:alternate)||skill.name,
    },actions:[link(fr?"Ouvrir la compétence":"View skill","#"+skill.anchor)] });
  }
  return entries;
}
