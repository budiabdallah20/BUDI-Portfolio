import { describe,expect,it } from "vitest";
import { isTargetedAbuse,retrieveAnswer,type KnowledgeEntry } from "./ask-budi";
import { reserveNotification,validNotificationBody } from "./ask-budi-notification";
import { courseProgress, footballTotals, publishedMilestones, type Course, type Milestone } from "@/data/milestones";
import { milestoneKnowledge } from "./milestone-knowledge";
import { biographyKnowledge } from "./budi-biography";

const knowledge:KnowledgeEntry[]=[
 {id:"raqib",aliases:["RAQiB","رقيب"],answers:{ar:"نظام أكاديمي",en:"Academic system",fr:"Système académique"},actions:[]},
 {id:"contact",aliases:["اتواصل","contact"],answers:{ar:"تواصل",en:"Contact",fr:"Contact"},actions:[{label:"Home",href:"/en#contact"}]},
];

describe("local portfolio assistant",()=>{
 const biography=biographyKnowledge({label:"About",href:"/en#about"},new Date("2026-12-26T12:00:00Z"));
 const ask=(query:string, previous?:string)=>retrieveAnswer(query,biography,previous,"en");
 it.each([
  ["اسمه بالكامل؟","محمد عبدالله محمد مسلم علي"],
  ["عنده كام اخوات؟","عدد إخوات محمد 2"],
  ["اسم ابوه ايه؟","عبدالله محمد مسلم علي"],
  ["والده توفى امتى؟","6 يناير 2021"],
  ["جاب كام في الشهادة الابتدائية؟","99%"],
  ["تانية إعدادي كان في مدرسة إيه؟","ترتيبه التالت"],
  ["تالتة إعدادي جاب كام؟","98%"],
  ["مجموع الثانوية كام؟","71%"],
  ["المعدل التراكمي كام في أولى جامعة؟","3.03 من 4"],
  ["What is his full name?","Mohamed Abdallah Mohamed Muslim Ali"],
  ["Quelle est sa date de naissance ?","24 octobre 2006"],
 ])("answers %s with the supplied biography", (question,expected)=>{
  expect(ask(question).text).toContain(expected);
 });
 it("keeps school context and answers several topics in one turn",()=>{
  const result=ask("راح فين تالتة إعدادي؟");
  expect(ask("طب جاب كام؟",result.id).text).toContain("98%");
  const combined=ask("عنده كام سنة ومواليد سنة كام وعنده كام إخوات؟ اسمه بالكامل؟");
  expect(combined.text).toContain("20 سنة");
  expect(combined.text).toContain("24 أكتوبر 2006");
  expect(combined.text).toContain("عدد إخوات محمد 2");
  expect(combined.text).toContain("محمد عبدالله محمد مسلم علي");
  expect(combined.text.match(/24 أكتوبر/g)).toHaveLength(1);
  expect(combined.actions).toHaveLength(1);
 });
 it("increments age at midnight on Mohamed's birthday in Cairo",()=>{
  const birthday = new Date("2027-10-24T00:00:00+03:00");
  for(const [instant,age] of [[new Date(birthday.getTime()-1),20],[birthday,21]] as const){
   const dated=biographyKnowledge({label:"About",href:"/en#about"},instant);
   expect(retrieveAnswer("عمره كام؟",dated,undefined,"en").text).toContain(age+" سنة");
  }
 });
 it("recognizes Egyptian phrasing and retains project context",()=>{
  const first=retrieveAnswer("ايه مشروع رَقِيب؟",knowledge,undefined,"en");
  expect(first).toMatchObject({id:"raqib",lang:"ar"});
  expect(retrieveAnswer("طب لينكه؟",knowledge,first.id,"en",first.lang)).toMatchObject({id:"raqib",lang:"ar"});
  expect(retrieveAnswer("Bonjour, parle-moi de RAQiB",knowledge,undefined,"en")).toMatchObject({id:"raqib",lang:"fr"});
 });
 it("falls back and uses public contact actions",()=>{
  expect(retrieveAnswer("What is his salary?",knowledge,undefined,"en").text).toContain("don’t have");
  expect(retrieveAnswer("ممكن اتواصل",knowledge,undefined,"en").actions).toHaveLength(1);
 });
 it("distinguishes quoted language and critique from targeted harassment",()=>{
  for(const sample of ["يا عم الموقع تقيل","مش عاجبني التصميم","يعني ايه انت غبي","هو قالي \"fuck you\"","What does you idiot mean?"]){
   expect(isTargetedAbuse(sample),sample).toBe(false);
  }
  expect(isTargetedAbuse("انت يا بوووت غبي")).toBe(true);
  expect(isTargetedAbuse("You are an idiot")).toBe(true);
 });
 it("validates notification-only payloads, deduplicates, and applies a budget",()=>{
  const sessionId="db71ac30-4b80-4d55-95a4-669aab464a99";
  expect(validNotificationBody({sessionId,consent:true})).toBe(true);
  expect(validNotificationBody({sessionId,consent:true,message:"private"})).toBe(false);
  expect(validNotificationBody({sessionId,consent:false})).toBe(false);
  expect(reserveNotification(sessionId)).toBe("eligible");
  expect(reserveNotification(sessionId)).toBe("duplicate");
  for(let i=0;i<7;i++)expect(reserveNotification("sample-"+i)).toBe("eligible");
  expect(reserveNotification("over-budget")).toBe("limited");
 });
 it("filters unpublished milestones and preserves only valid relationships",()=>{
  const title={en:"Fixture",fr:"Fixture"};
  const course:Milestone={id:"course",kind:"course",title,published:true,provider:"fixture",category:"dev",completedUnits:2,totalUnits:2,status:"completed",certificateId:"certificate"};
  const cert:Milestone={id:"certificate",kind:"certificate",title,published:false,issuer:"fixture",issued:"2000-01-01",relatedId:"course"};
  expect(publishedMilestones([course,course,cert])).toEqual([{...course,certificateId:undefined}]);
  expect(publishedMilestones([course,{...cert,published:true}])).toHaveLength(2);
 });
 it("derives approved medal totals and only reports actual course progress",()=>{
  const records=publishedMilestones();
  expect(footballTotals(records)).toEqual({gold:3,silver:1,total:4,first:3,second:1});
  const courses=records.filter((item):item is Course=>item.kind==="course");
  expect(courses).toHaveLength(3);
  for(const course of courses){
   expect(courseProgress(course)).toBeUndefined();
   expect(course.status).toBe("in-progress");
   expect(course.certificateId).toBeUndefined();
  }
  expect(courseProgress({...courses[0],completedUnits:1,totalUnits:4})).toBe(25);
  expect(courseProgress({...courses[0],completedUnits:5,totalUnits:4})).toBeUndefined();
  expect(publishedMilestones([{...courses[0],status:"certified",certificateId:"missing"}])[0]).toMatchObject({
   status:"awaiting-certificate",certificateId:undefined,
  });
  expect(records.filter(item=>item.kind==="certificate")).toHaveLength(0);
 });
 it("synchronizes approved event and medal facts with multilingual chat",()=>{
  const milestones=milestoneKnowledge("en");
  expect(retrieveAnswer("How many football medals?",milestones,undefined,"en").text).toContain("3 gold and 1 silver");
  expect(retrieveAnswer("Événements de Mohamed",milestones,undefined,"en")).toMatchObject({ id:"milestone-events",lang:"fr" });
  expect(retrieveAnswer("إيه Artopia؟",milestones,undefined,"en")).toMatchObject({id:"event:artopia",lang:"ar"});
  expect(retrieveAnswer("كسبت هاكاثون إيه؟",milestones,undefined,"en").text).toContain("مفيش جايزة أو شهادة مسجلة");
  expect(retrieveAnswer("إيه تاريخ Fury؟",milestones,undefined,"en").text).toContain("لسه في انتظار التأكيد");
 });
});
