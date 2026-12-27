import { personal } from "@/data/portfolio";
import { cairoAge } from "@/lib/age";
import type { AnswerAction, AnswerLanguage, KnowledgeEntry } from "@/lib/ask-budi";

type Translation = Record<AnswerLanguage, string>;

const fullName = "محمد عبدالله محمد مسلم علي";
const fatherName = "عبدالله محمد مسلم علي";
const fatherDied = "2021-01-06";
const siblings = 2;

const schooling = [
  {
    id: "primary-school",
    aliases: ["ابتدائي", "الابتدائي", "ابتدائيه", "الابتدائيه", "المرحله الابتدائيه", "الشهاده الابتدائيه", "القناه المشتركه", "primary school", "elementary school", "ecole primaire"],
    answers: {
      ar: "محمد درس في مدرسة القناة المشتركة الابتدائية. جاب 99% في الشهادة الابتدائية وكان ترتيبه التاني.",
      en: "Mohamed attended Al-Qanah Coeducational Primary School. He scored 99% on his primary certificate and ranked second.",
      fr: "Mohamed a fréquenté l’école primaire mixte Al-Qanah. Il a obtenu 99 % au certificat de fin d’études primaires et s’est classé deuxième.",
    },
  },
  {
    id: "prep-school-first",
    aliases: ["اولي اعدادي", "اولى اعدادي", "اول سنه اعدادي", "تانيه اعدادي", "تاني سنه اعدادي", "اول سنتين اعدادي", "الاباء الفرسيسكان", "الاباء الفرنسيسكان", "فرنسيسكان", "franciscan fathers", "first two years of middle school", "peres franciscains"],
    answers: {
      ar: "محمد درس أولى وتانية إعدادي في مدرسة الآباء الفرنسيسكان الإعدادية المشتركة. كان ترتيبه التالت هناك بتقدير امتياز.",
      en: "Mohamed spent his first two preparatory years at the Franciscan Fathers Coeducational Preparatory School, where he ranked third with a grade of Excellent.",
      fr: "Mohamed a passé ses deux premières années de collège à l’établissement mixte des Pères franciscains, où il s’est classé troisième avec la mention Excellent.",
    },
  },
  {
    id: "prep-school-final",
    aliases: ["تالته اعدادي", "تالت سنه اعدادي", "ثالثه اعدادي", "بورتوفيق", "بور توفيق", "port tawfiq school", "third year of middle school", "final year of middle school", "college de port tawfiq"],
    answers: {
      ar: "في تالتة إعدادي، محمد درس في مدرسة بورتوفيق للتعليم الأساسي المشتركة. جاب 98% بتقدير امتياز وكان الأول.",
      en: "Mohamed completed his third preparatory year at Port Tawfiq Coeducational Basic Education School, scoring 98% and ranking first with a grade of Excellent.",
      fr: "Mohamed a terminé sa troisième année de collège à l’établissement mixte d’enseignement de base de Port Tawfiq. Il a obtenu 98 % et s’est classé premier avec la mention Excellent.",
    },
  },
  {
    id: "secondary-school",
    aliases: ["الثانويه", "ثانويه", "الثانوي", "ثانوي", "ثانوي عام", "الثانوي العسكريه بنين", "الثانويه العسكريه بنين", "مدرسه الملاحة", "مجموع الثانويه", "high school", "secondary school", "military school", "lycee", "secondaire"],
    answers: {
      ar: "محمد قضى 3 سنين في المدرسة الثانوية العسكرية للبنين في منطقة الملاحة، وكان مجموعه في الثانوية 71%.",
      en: "Mohamed spent three years at the Military Boys’ Secondary School in the Al-Malaha area and scored 71% overall.",
      fr: "Mohamed a passé trois ans au lycée militaire de garçons du quartier Al-Malaha et a obtenu 71 % au total.",
    },
  },
] satisfies Omit<KnowledgeEntry, "actions">[];

function localizedDate(date: string, lang: AnswerLanguage) {
  return new Intl.DateTimeFormat({ ar: "ar-EG-u-nu-latn", en: "en-GB", fr: "fr-FR" }[lang], {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}

function schoolSummary(entries: typeof schooling): Translation {
  return {
    ar: entries.map(entry => entry.answers.ar).join("\n"),
    en: entries.map(entry => entry.answers.en).join("\n"),
    fr: entries.map(entry => entry.answers.fr).join("\n"),
  };
}

export function biographyKnowledge(about: AnswerAction, instant = new Date()): KnowledgeEntry[] {
  const birthdate = personal.birthdate;
  const age = birthdate ? cairoAge(birthdate, instant)?.years : undefined;
  return [
    { id: "full-name", aliases: ["اسمه الكامل", "اسمه بالكامل", "اسمه كامل", "اسم محمد الكامل", "اسمي كامل", "اسمي بالكامل", "اسمك بالكامل", "اسم بودي الحقيقي", "اسمه الحقيقي", "اسم محمد خماسي", "اسمه الخماسي", "full name", "real name", "nom complet", "vrai nom"],
      answers: { ar: "اسم محمد بالكامل هو " + fullName + ".", en: "Mohamed’s full name is Mohamed Abdallah Mohamed Muslim Ali (" + fullName + ").", fr: "Le nom complet de Mohamed est Mohamed Abdallah Mohamed Muslim Ali (" + fullName + ")." }, actions: [about] },
    ...(birthdate ? [{
      id: "age", aliases: ["عمره", "سن محمد", "عندي كام سنه", "عنده كام سنه", "عندك كام سنه", "عمره كام", "سنه كام عمره", "عمر محمد", "مواليد سنه كام", "مواليد", "اتولد امتى", "مولود امتى", "تاريخ ميلاده", "تاريخ ميلادي", "عيد ميلاده", "كبر قد ايه", "how old", "age", "birthday", "birth date", "when was he born", "date de naissance", "anniversaire", "quel age"],
      answers: {
        ar: "محمد اتولد يوم " + localizedDate(birthdate, "ar") + (age === undefined ? "." : "، وعمره دلوقتي " + age + " سنة."),
        en: "Mohamed was born on " + localizedDate(birthdate, "en") + (age === undefined ? "." : ". He is " + age + " years old."),
        fr: "Mohamed est né le " + localizedDate(birthdate, "fr") + (age === undefined ? "." : ". Il a " + age + " ans."),
      }, actions: [about],
    }] : []),
    { id: "siblings", aliases: ["الاخوات", "اخواته", "اخوات", "اخوه", "اشقاء", "عنده كام اخوات", "عنده كام اخ", "عنده كام اخ واخت", "كام اخوات عنده", "عدد اخواته", "عدد اخوات محمد", "siblings", "brothers and sisters", "freres et soeurs", "fratrie"],
      answers: { ar: "عدد إخوات محمد " + siblings + ".", en: "Mohamed has " + siblings + " siblings.", fr: "Mohamed a " + siblings + " frères ou sœurs." }, actions: [] },
    { id: "father", aliases: ["ابوه", "والده", "ابو محمد", "والد محمد", "اسم ابوه", "اسم والده", "اسم ابو محمد", "اسم ابوه ايه", "اسم والده ايه", "والده توفى امتى", "توفي والده", "ابوه مات امتى", "وفاه والده", "وفاة ابي", "تاريخ وفاه ابوه", "باباه", "father", "dad", "father s name", "when did his father die", "pere", "deces de son pere"],
      answers: {
        ar: "والد محمد اسمه " + fatherName + ". توفّى يوم " + localizedDate(fatherDied, "ar") + "، ربنا يرحمه.",
        en: "Mohamed’s father was Abdallah Mohamed Muslim Ali (" + fatherName + "). He passed away on " + localizedDate(fatherDied, "en") + ".",
        fr: "Le père de Mohamed s’appelait Abdallah Mohamed Muslim Ali (" + fatherName + "). Il est décédé le " + localizedDate(fatherDied, "fr") + ".",
      }, actions: [] },
    ...schooling.map(entry => ({ ...entry, actions: [about] })),
    { id: "prep-school", aliases: ["اعدادي", "الاعدادي", "الاعداديه", "المرحله الاعداديه", "مدارس الاعدادي", "middle school", "preparatory school", "college avant le lycee"],
      answers: schoolSummary(schooling.slice(1, 3)), actions: [about] },
    { id: "school-history", aliases: ["المدارس", "مدارسه", "مدارس محمد", "درس في مدارس ايه", "مدارس درس فيها", "رحلته المدرسيه", "رحلته التعليميه من الابتدائي", "تعليمه قبل الجامعه", "school history", "what schools", "before university", "parcours scolaire", "avant l universite"],
      answers: schoolSummary(schooling), actions: [about] },
    { id: "university-gpa", aliases: ["gpa", "المعدل", "معدل تراكمي", "المعدل التراكمي", "معدله التراكمي", "تراكمي", "جي بي اي", "جي بي ايه", "معدله كام", "نتيجه اول سنه جامعه", "نتيجه السنه الاولي في الجامعه", "جاب كام في اولى جامعه", "درجات السنه الاولى في الكليه", "first year gpa", "grade point average", "moyenne de premiere annee", "moyenne universitaire"],
      answers: { ar: "المعدل التراكمي لمحمد في أول سنة في كلية العلوم كان 3.03 من 4.", en: "Mohamed’s first-year cumulative GPA at the Faculty of Science was 3.03 out of 4.", fr: "En première année à la Faculté des sciences, la moyenne cumulative de Mohamed était de 3,03 sur 4." }, actions: [about] },
  ];
}
