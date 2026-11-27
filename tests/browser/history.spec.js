import {test,expect} from '@playwright/test';

async function setup(page){
 await page.goto('/');
 await page.evaluate(()=>localStorage.setItem('echosight-v1',JSON.stringify({
  lang:'en',onboarded:true,connected:true,consent:'approved',sharing:true,
  shareQuestions:true,autoScene:false
 })));
 await page.reload();await page.goto('/#/');
}
async function startWalk(page){
 await page.getByRole('button',{name:'Start walk',exact:true}).click();
 await page.getByRole('button',{name:'Let’s go',exact:true}).click();
}

test('repeat questions and outings preserve records and update the family view',async({page,context})=>{
 await setup(page);
 const family=await context.newPage();await family.goto('/#/family');
 await startWalk(page);
 await page.getByRole('button',{name:'Ask EchoSight',exact:true}).click();
 const dialog=page.getByRole('dialog');
 await dialog.getByRole('button',{name:'What’s around me?',exact:true}).click();
 await expect(dialog.getByRole('button',{name:'What’s around me?',exact:true})).toBeDisabled();
 await expect(dialog.getByText('Ready for your next question.',{exact:false})).toBeVisible();
 await expect(family.getByText('What’s around me?',{exact:true})).toBeVisible();
 await dialog.getByRole('button',{name:'What does the sign say?',exact:true}).click();
 await expect(dialog.getByText('Ready for your next question.',{exact:false})).toBeVisible();
 await expect(family.getByText('What does the sign say?',{exact:true})).toBeVisible();
 await dialog.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'I’m home',exact:true}).click();
 await expect(family.getByText('Got home',{exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('button',{name:'Start a new walk',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Start a new walk',exact:true}).click();
 await page.getByRole('button',{name:'The park',exact:true}).click();
 await page.getByRole('button',{name:'Let’s go',exact:true}).click();
 await expect(page.getByLabel('Time outside',{exact:true})).toHaveText('00:00');
 await page.getByRole('button',{name:'I’m home',exact:true}).click();
 await expect(family.getByText('Got home',{exact:true})).toHaveCount(2);
 await page.getByRole('button',{name:'View my records',exact:true}).click();
 await expect(page.getByRole('heading',{name:'The market',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'The park',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'What’s around me?',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'What does the sign say?',exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'The park',exact:true})).toBeVisible();
 await page.screenshot({path:'artifacts/history-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'artifacts/history-mobile.png',fullPage:true});
 await page.evaluate(()=>scrollTo(0,0));
 await page.screenshot({path:'artifacts/history-panel.png'});
});

test('cancelled questions are not saved, private completed records stay off the family timeline',async({page,context})=>{
 await setup(page);await page.clock.install();
 const family=await context.newPage();await family.goto('/#/family');
 await startWalk(page);
 await page.getByRole('button',{name:'Ask EchoSight',exact:true}).click();
 await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
 await page.getByRole('button',{name:'What’s around me?',exact:true}).click();
 await page.getByRole('dialog').getByRole('button',{name:'Close',exact:true}).click();
 await page.clock.fastForward(2000);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('echosight-v1')).questions)).toHaveLength(0);
 await page.goto('/#/');
 await page.getByRole('button',{name:'Pause sharing',exact:true}).click();
 await page.getByRole('button',{name:'Continue walk',exact:true}).click();
 await page.getByRole('button',{name:'Ask EchoSight',exact:true}).click();
 await page.getByRole('button',{name:'What does the sign say?',exact:true}).click();
 await page.clock.fastForward(1000);
 await expect(page.getByText('Ready for your next question.',{exact:false})).toBeVisible();
 await page.getByRole('dialog').getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'I’m home',exact:true}).click();
 await page.goto('/#/');
 await page.getByRole('button',{name:'Resume sharing',exact:true}).click();
 await expect(family.getByText('Resumed sharing',{exact:true})).toBeVisible();
 await expect(family.getByText('What does the sign say?',{exact:true})).toHaveCount(0);
 await expect(family.getByText('Got home',{exact:true})).toHaveCount(0);
 const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('echosight-v1')));
 expect(state.questions).toHaveLength(1);expect(state.questions[0].shared).toBe(false);
 expect(state.outings).toHaveLength(1);expect(state.outings[0].shared).toBe(false);
});
