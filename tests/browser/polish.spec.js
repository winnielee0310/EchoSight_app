import {test,expect} from '@playwright/test';

async function seed(page){
 await page.goto('/');
 await page.evaluate(()=>localStorage.setItem('echosight-v1',JSON.stringify({lang:'en',onboarded:true,connected:true,consent:'approved',sharing:true,shareQuestions:true,autoScene:false})));
 await page.reload();await page.goto('/#/');
}

test('mobile primary action, persisted reminder and disconnect recovery',async({page})=>{
 await page.setViewportSize({width:390,height:844});await seed(page);
 const start=page.getByRole('button',{name:'Start walk',exact:true});
 const bounds=await start.boundingBox();
 expect(bounds.y+bounds.height).toBeLessThan(750);
 await start.click();await page.getByRole('button',{name:'Let’s go',exact:true}).click();
 await page.goto('/#/settings');await page.getByText('Presentation mode',{exact:true}).click();
 await page.getByRole('button',{name:'Play warning in current walk',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Watch out, scooter on your left!',exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'Watch out, scooter on your left!',exact:true})).toBeVisible();
 await page.screenshot({path:'artifacts/warning-mobile.png',fullPage:true});
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'artifacts/warning-panel.png'});
 await page.getByRole('button',{name:'Got it',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your walk has started.',exact:true})).toBeVisible();
 await page.goto('/#/device');
 await page.getByRole('button',{name:'Disconnect earpiece',exact:true}).click();
 await expect(page.getByRole('dialog')).toContainText('paused and kept');
 await page.getByRole('button',{name:'Disconnect and pause',exact:true}).click();
 let state=await page.evaluate(()=>JSON.parse(localStorage.getItem('echosight-v1')));
 const walkId=state.walk.id;
 expect(state.connected).toBe(false);expect(state.walk.paused).toBe(true);
 await page.goto('/#/walk');
 await expect(page.getByRole('button',{name:'Ask EchoSight',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Reconnect to continue your walk',exact:true}).click();
 await page.getByRole('button',{name:'Connect earpiece',exact:true}).click();
 await page.getByRole('button',{name:'Back to my day',exact:true}).click();
 await page.getByRole('button',{name:'Continue walk',exact:true}).click();
 await page.getByRole('button',{name:'Resume',exact:true}).click();
 state=await page.evaluate(()=>JSON.parse(localStorage.getItem('echosight-v1')));
 expect(state.walk.id).toBe(walkId);expect(state.walk.paused).toBe(false);
 await page.getByRole('button',{name:'I’m here',exact:true}).click();
 await page.screenshot({path:'artifacts/walking-mobile.png',fullPage:true});
 await page.getByRole('button',{name:'I’m home',exact:true}).click();
 await page.screenshot({path:'artifacts/completed-mobile.png',fullPage:true});
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'artifacts/completed-panel.png'});
});

test('family status respects privacy, history filters and modal keyboard isolation',async({page,context})=>{
 await seed(page);
 const family=await context.newPage();await family.goto('/#/family');
 await page.getByRole('button',{name:'Start walk',exact:true}).click();
 const dialog=page.getByRole('dialog');
 await page.keyboard.press('Shift+Tab');
 expect(await page.evaluate(()=>!!document.activeElement.closest('[role="dialog"]'))).toBe(true);
 await page.getByRole('button',{name:'Let’s go',exact:true}).click();
 await expect(family.getByRole('heading',{name:'Eleanor is out & about.',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Ask EchoSight',exact:true}).click();
 await page.getByRole('button',{name:'What does the sign say?',exact:true}).click();
 await expect(page.getByText('Ready for your next question.',{exact:false})).toBeVisible();
 await page.screenshot({path:'artifacts/ask-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'artifacts/ask-mobile.png',fullPage:true});
 await page.screenshot({path:'artifacts/ask-panel.png'});
 await page.setViewportSize({width:1280,height:900});
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 await page.getByRole('button',{name:'I’m home',exact:true}).click();
 await expect(family.getByRole('heading',{name:'Eleanor is home again.',exact:true})).toBeVisible();
 await family.getByRole('button',{name:'Dismiss update',exact:true}).click();
 await family.screenshot({path:'artifacts/family-desktop.png',fullPage:true});
 await family.setViewportSize({width:390,height:844});
 await family.screenshot({path:'artifacts/family-mobile.png',fullPage:true});
 await family.evaluate(()=>scrollTo(0,0));await family.screenshot({path:'artifacts/family-panel.png'});
 await page.goto('/#/');await page.getByRole('button',{name:'Pause sharing',exact:true}).click();
 await expect(family.locator('.family-summary')).toContainText('Eleanor has paused sharing.');
 await expect(family.locator('.family-summary')).not.toContainText('Eleanor is home again.');
 await page.goto('/#/history');
 await page.getByRole('button',{name:'Conversations',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Completed outings',exact:true})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Questions & answers',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Outings',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Questions & answers',exact:true})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Completed outings',exact:true})).toBeVisible();
});

test('Chinese extra-large layout stays within a small phone viewport',async({page})=>{
 await seed(page);await page.setViewportSize({width:360,height:800});
 await page.goto('/#/settings');
 await page.getByLabel('Text size',{exact:true}).selectOption('extra');
 await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('zh-TW');
 for(const route of ['/','/device','/family','/history','/settings']){
  await page.goto('/#'+route);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route).toBe(true);
 }
});
