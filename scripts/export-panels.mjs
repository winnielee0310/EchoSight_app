import { chromium } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const panels = [
  ['home','01 · Your day, your pace','One clear action starts an outing. Device status and sharing choices stay visible.'],
  ['warning','02 · Hear what matters','A simulated approaching-scooter reminder interrupts the experience. The user acknowledges it.'],
  ['ask','03 · A question, understood','A scripted question and answer demonstrate conversation, completion and optional sharing.'],
  ['completed','04 · A moment of independence','Outing time excludes pauses. The completed record is saved; a new outing starts from zero.'],
  ['family','05 · Close, on her terms','Only approved, shared events reach this browser’s family display. Pausing stops future updates.'],
  ['history','06 · A record worth keeping','Outings and completed conversations remain on this device, with filters and sharing labels.'],
];
const rendered=await Promise.all(panels.map(async([file,title,caption])=>{
 const bytes=await readFile(path.join(root,'artifacts',`${file}-panel.png`));
 return `<article><div class="phone"><img src="data:image/png;base64,${bytes.toString('base64')}" alt="${title}"></div><h2>${title}</h2><p>${caption}</p></article>`;
}));
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>EchoSight · UI Storyboard</title><style>
@page{size:A4 landscape;margin:11mm}*{box-sizing:border-box}body{margin:0;color:#183e34;font-family:Arial,sans-serif;background:#fff}.sheet{height:188mm;break-after:page;display:flex;flex-direction:column}.sheet:last-child{break-after:auto}header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid #cedbc7;padding-bottom:4mm;margin-bottom:5mm}h1{font-size:22pt;margin:0;font-weight:700;letter-spacing:-1px}header p{font-size:9pt;margin:0;color:#52654c}.panels{display:grid;grid-template-columns:repeat(3,1fr);gap:12mm;flex:1}article{text-align:center}.phone{height:135mm;display:inline-block;overflow:hidden;border:1px solid #cbd8c4;border-radius:5mm;box-shadow:0 2mm 5mm #24493210}.phone img{height:100%;width:auto;display:block}h2{font-size:11pt;margin:4mm 0 2mm}article p{font-size:9pt;line-height:1.45;max-width:77mm;margin:auto;color:#52654c}footer{display:flex;justify-content:space-between;gap:10mm;font-size:8pt;color:#52654c;padding-top:4mm;border-top:1px solid #d9e2d1;margin-top:5mm}
</style></head><body>${[0,1].map(index=>`<section class="sheet"><header><h1>EchoSight<span style="color:#b38a56">.</span></h1><p>Every step, together. · Human-Centered Robotics for Longevity</p></header><div class="panels">${rendered.slice(index*3,index*3+3).join('')}</div><footer><span>Interactive prototype · Simulated sensing and responses · Local browser sync, not push notifications</span><span>UI storyboard · ${index+1} / 2</span></footer></section>`).join('')}</body></html>`;
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage();
 await page.setContent(html,{waitUntil:'load'});
 await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
 await mkdir(path.join(root,'artifacts'),{recursive:true});
 await page.pdf({path:path.join(root,'artifacts','EchoSight_UI_Storyboard.pdf'),preferCSSPageSize:true,printBackground:true});
 console.log('Created artifacts/EchoSight_UI_Storyboard.pdf');
}finally{await browser.close()}
