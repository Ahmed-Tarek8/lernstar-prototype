const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
function boot(){
 const store=new Map(); let confirmations=0;
 const ctx={console,Date,Math,JSON,setTimeout:()=>0,location:{hash:'#/'},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},document:{addEventListener:()=>{},getElementById:()=>null,querySelector:()=>null},window:{addEventListener:()=>{},scrollTo:()=>{},confirm:()=>{confirmations++;return false;}}};
 vm.createContext(ctx);
 for(const f of ['data.js','i18n.js','core.js','student.js','teacher.js','parent.js','messaging.js','usability.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx,{filename:f});
 const App=ctx.window.App;App.rerender=()=>{};App.render=()=>{};App.toast=()=>{};
 return {App,ctx,store,confirmations:()=>confirmations};
}
test('Design B saves to a separate storage namespace',()=>{const {App,store}=boot();App.save();assert.ok(store.has('lernstar-usability-b-v1'));assert.ok(!store.has('lernstar-m3-v1'));});
test('student can remove accidental pages before submission only',()=>{const {App}=boot();App.state.sendStep=2;App.state.exam.pages=[{id:1,blurry:false},{id:2,blurry:true}];App.act.uxRemovePage({dataset:{i:'1'}});assert.equal(App.state.exam.pages.length,1);App.state.exam.status='sent';App.act.uxRemovePage({dataset:{i:'0'}});assert.equal(App.state.exam.pages.length,1);});
test('empty or blurry upload cannot be submitted',()=>{const {App}=boot();App.act.send();assert.equal(App.state.exam.status,'notsent');App.state.exam.pages=[{blurry:true}];App.act.send();assert.equal(App.state.exam.status,'notsent');App.state.exam.pages=[{blurry:false}];App.act.send();assert.equal(App.state.exam.status,'sent');});
test('dashboard status shortcuts navigate to filtered queue',()=>{const {App,ctx}=boot();App.act.qfilter({dataset:{f:'verify'}});assert.equal(App.state.qfilter.status,'verify');assert.equal(ctx.location.hash,'#/t/queue');});
test('cancelling reset preserves current state',()=>{const {App,confirmations}=boot();App.state.exam.status='sent';App.act.reset();assert.equal(App.state.exam.status,'sent');assert.equal(confirmations(),1);});
test('cancelling AI reset preserves edited marking',()=>{const {App,confirmations}=boot();App.steps()[3][1]=true;App.act.acceptAll();assert.equal(App.total(),8);assert.equal(confirmations(),1);});
