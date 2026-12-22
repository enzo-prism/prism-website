import { chromium } from '@playwright/test'
const b = await chromium.launch(); const only=process.argv.slice(2)
const J = { 'michael-njo-dds':['https://www.michaelnjodds.com',/^decline$/i,2500], 'we-are-saplings':['https://www.wearesaplings.com',null,9000] }
await Promise.all(Object.entries(J).filter(([s])=>!only.length||only.includes(s)).map(async([s,[u,btn,ms]])=>{
 const c=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,colorScheme:'light',reducedMotion:'reduce',userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 13_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'})
 const p=await c.newPage(); await p.goto(u,{waitUntil:'domcontentloaded'}); await p.waitForLoadState('networkidle',{timeout:20000}).catch(()=>{}); await p.waitForTimeout(2000)
 if(btn){await p.getByRole('button',{name:btn}).first().click({timeout:5000}).then(()=>console.log('declined analytics')).catch(e=>console.log('no banner'))}
 await p.waitForTimeout(ms); await p.screenshot({path:`.scratch/recapture/${s}-home-desktop.jpg`,type:'jpeg',quality:80}); console.log('ok',s)}))
await b.close()
