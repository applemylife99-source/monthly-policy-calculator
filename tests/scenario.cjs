const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/model.js','utf8')+';this.project=project;this.NAV_PATHS=NAV_PATHS;this.navPathFactor=navPathFactor;',ctx);
const base={mode:'policy',capital:300,product:'cuican',age:45,gender:'male',fund:0,payout:'ratio',yield:8,monthCash:20000,shock:0,shockMonth:1,divChange:0,fxChange:0,fx:32,cashNav:75,cashDiv:.8,stockNav:22,stockDiv:.15,distributionMode:'rate',cashPercent:80,accumulationMonths:0};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const same=(a,b)=>{for(let i=0;i<a.rows.length;i++)for(const k of Object.keys(a.rows[i]))near(b.rows[i][k],a.rows[i][k]);};
for(const product of ['cuican','jilifafa','zhihui','jincai','xinmanyizu']){
 const c={...base,product},plain=ctx.project(c);
 // optimistic ignores navTrend entirely
 same(plain,ctx.project({...c,scenario:'optimistic'}));
 for(const key of Object.keys(ctx.NAV_PATHS)){
  for(const mode of ['mortgage','loan'])same(ctx.project({...c,mode}),ctx.project({...c,mode,scenario:key}));
  const r=ctx.project({...c,scenario:key});near(r.rows[0].cash,plain.rows[0].cash);
  for(const row of r.rows)for(const k of ['cash','net','account'])assert.ok(Number.isFinite(row[k]));
 }
 const v=ctx.project({...c,scenario:'vshape'}),slow=ctx.project({...c,scenario:'slowRecovery'}),dec=ctx.project({...c,scenario:'decline'});
 assert.ok(v.rows[5].net<plain.rows[5].net);assert.ok(slow.rows[11].net<plain.rows[11].net);assert.ok(dec.rows[119].net<plain.rows[119].net);
 // dividend per unit fixed: fewer NAV dollars do not cut the unit dividend, so payout never falls below plain because of NAV alone in ratio mode
 assert.ok(v.rows[17].cash>=plain.rows[17].cash-1e-6);
}
near(ctx.navPathFactor('vshape',6),.7);near(ctx.navPathFactor('vshape',18),1);near(ctx.navPathFactor('slowRecovery',12),.6);near(ctx.navPathFactor('slowRecovery',200),1);near(ctx.navPathFactor('wave',1),1);
assert.deepEqual(Object.keys(ctx.NAV_PATHS),['optimistic','vshape','slowRecovery','decline','wave']);
console.log('PASS: optimistic unchanged, financing ignores scenario, NAV path templates finite, anchored and below optimistic at their troughs');
