import {readFile,writeFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";

const directory=process.argv[2]??"docs/intelligence-update";
const read=async path=>JSON.parse(await readFile(directory+"/"+path,"utf8"));
const checks=await read("execution.json");
const unit=await read("unit.json");
const browser=await read("browser.json");
let retry;
try{retry=await read("browser-retry.json");}catch(error){if(error.code!=="ENOENT")throw error;}
const count=value=>{
  if(!Number.isSafeInteger(value)||value<0)throw new Error("Invalid test count");
  return value;
};
const testSummary=(name,passed,failed)=>({name,status:count(failed)===0&&count(passed)>0?"pass":"fail",passed,failed});
const safeScore=value=>typeof value==="number"&&value>=0&&value<=1?Math.round(value*100):null;
const safeMetric=value=>typeof value==="number"&&Number.isFinite(value)&&value>=0?Math.round(value*1000)/1000:null;
const lighthouse=[];
for(const device of ["desktop","mobile"]){
  try{
    const run=await read("lighthouse-"+device+".json");
    if(!run.finalDisplayedUrl?.startsWith("http://127.0.0.1:3185/"))continue;
    lighthouse.push({device,performance:safeScore(run.categories?.performance?.score),
      accessibility:safeScore(run.categories?.accessibility?.score),bestPractices:safeScore(run.categories?.["best-practices"]?.score),
      seo:safeScore(run.categories?.seo?.score),lcpMs:safeMetric(run.audits?.["largest-contentful-paint"]?.numericValue),
      cls:safeMetric(run.audits?.["cumulative-layout-shift"]?.numericValue)});
  }catch(error){if(error.code!=="ENOENT")throw error;}
}
const statuses=[["TypeScript",checks.typecheck],["ESLint",checks.lint],["Production build",checks.build]].map(([name,code])=>{
  if(!Number.isInteger(code)||code<0)throw new Error("Missing exit code for "+name);
  return {name,status:code===0?"pass":"fail"};
});
const date=new Date(checks.date);
if(!Number.isFinite(date.valueOf()))throw new Error("Missing execution date");
const revision=execFileSync("git",["rev-parse","--short","HEAD"],{encoding:"utf8"}).trim();
if(!/^[0-9a-f]{7,40}$/.test(revision))throw new Error("Unexpected revision identifier");
const report={date:date.toISOString(),environment:"Local development browser · working tree",revision,
 checks:[...statuses,testSummary("Vitest",unit.numPassedTests,unit.numFailedTests),testSummary("Playwright",browser.stats.expected,browser.stats.unexpected+browser.stats.flaky),
   ...(retry?[testSummary("Playwright targeted retry",retry.stats.expected,retry.stats.unexpected+retry.stats.flaky)]:[])],lighthouse};
await writeFile("src/data/quality-report.json",JSON.stringify(report,null,2)+"\n");
