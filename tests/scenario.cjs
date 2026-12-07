const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/model.js','utf8')+';this.project=project;this.MARKET_SCENARIOS=MARKET_SCENARIOS;',ctx);
const base={mode:'policy',capital:300,product:'cuican',age:45,gender:'male',fund:0,payout:'ratio',yield:8,monthCash:20000,shock:0,shockMonth:1,divChange:0,fxChange:0,fx:32,cashNav:75,cashDiv:.8,stockNav:22,stockDiv:.15,distributionMode:'rate',cashPercent:80,accumulationMonths:0};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const same=(a,b)=>{for(let i=0;i<a.rows.length;i++)for(const k of Object.keys(a.rows[i]))near(b.rows[i][k],a.rows[i][k]);};
for(const product of ['cuican','jilifafa','zhihui','jincai','xinmanyizu']){
 const c={...base,product},plain=ctx.project(c);
 // optimistic ignores navTrend entirely
 same(plain,ctx.project({...c,scenario:'optimistic',navTrend:-6}));
 // financing tabs ignore scenario
 for(const mode of ['mortgage','loan'])same(ctx.project({...c,mode}),ctx.project({...c,mode,scenario:'conservative',navTrend:-6}));
 const flat=ctx.project({...c,scenario:'flat',navTrend:-3}),cons=ctx.project({...c,scenario:'conservative',navTrend:-6});
 // month 1 identical (trend starts at 0 elapsed), later strictly lower
 near(flat.rows[0].cash,plain.rows[0].cash);
 for(const m of [24,60,120]){assert.ok(flat.rows[m-1].net<plain.rows[m-1].net);assert.ok(cons.rows[m-1].net<flat.rows[m-1].net);assert.ok(cons.rows[m-1].cum<plain.rows[m-1].cum);}
 assert.ok((cons.firstAccount??Infinity)>=(plain.firstAccount??Infinity));
}
assert.deepEqual(Object.keys(ctx.MARKET_SCENARIOS),['optimistic','flat','conservative']);
console.log('PASS: optimistic unchanged, financing ignores scenario, flat/conservative ordered below optimistic');
