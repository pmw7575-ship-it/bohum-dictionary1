const fs=require('fs'),vm=require('vm'),assert=require('assert');
const path=require('path'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const nodes=new Map();
function node(tag='div'){return {tag,children:[],classList:{toggle(){}},dataset:{},value:'',hidden:false,innerHTML:'',textContent:'',addEventListener(){},setAttribute(k,v){this[k]=v},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a;this.innerHTML=''},querySelectorAll(){return []},get options(){return this.children},add(e){this.children.push(e)}}}
const get=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
const ctx={window:{addEventListener(){}},document:{getElementById:get,createElement:node,addEventListener(){},querySelectorAll(){return []}},URL,TextEncoder,TextDecoder,btoa,atob,Option:function(t,v){this.value=v;this.textContent=t},localStorage:{getItem(){return null},setItem(){}},console,clearTimeout,setTimeout};
vm.createContext(ctx);
vm.runInContext(read('catalog-data.js')+read('site-config.js')+read('medical-data.js'),ctx);
const c=ctx.window.COVERAGE_CATALOG,base=c.children.find(x=>x.kind!=='pageMedia'),originalChildren=c.children.filter(x=>x.kind!=='pageMedia').length,originalAdult=c.adult.filter(x=>x.kind!=='pageMedia').length,m={type:'image',title:'공통 사진',value:'https://example.com/a.png',visible:true};
const page=(id,catalog)=>({...base,id,catalog,kind:'pageMedia',name:'페이지 전체 콘텐츠',mediaBlocks:[m]});
for(const [k,id] of [['children',9001],['medical',9002],['savings',9003]]){c[k]=c[k].filter(x=>x.kind!=='pageMedia');c[k].push(page(id,k))}
c.future=[{...base,id:9004,catalog:'future',name:'신규 특약',mediaBlocks:[m]},page(9005,'future')];ctx.window.COVERAGE_SITE.enabledCatalogs.push('future');ctx.window.COVERAGE_SITE.catalogLabels.future='신규 페이지';
vm.runInContext(read('medical-view.js')+read('app.js')+';window.qa={render,select:key=>{state.catalog=key;render()},riderRows,allData};',ctx);
assert.equal(ctx.window.qa.riderRows('children').length,originalChildren);assert.equal(ctx.window.qa.riderRows('adult').length,originalAdult);assert(!ctx.window.qa.allData.some(x=>x.kind==='pageMedia'));assert(get('pageMediaPanel').innerHTML.includes('공통 사진'));assert(!get('cards').innerHTML.includes('페이지 전체 콘텐츠'));
ctx.window.qa.select('medical');assert(!get('medicalPanel').hidden);assert.equal(get('childrenWorkspace').hidden,ctx.window.qa.riderRows('medical').length===0);assert(get('pageMediaPanel').innerHTML.includes('공통 사진'));
ctx.window.qa.select('savings');assert.equal(get('childrenWorkspace').hidden,ctx.window.qa.riderRows('savings').length===0);assert(get('pageMediaPanel').innerHTML.includes('공통 사진'));
ctx.window.qa.select('future');assert(!get('childrenWorkspace').hidden);assert(get('cards').innerHTML.includes('신규 특약'));assert(get('cards').innerHTML.includes('media-preview-panel'));assert(get('pageMediaPanel').innerHTML.includes('공통 사진'));assert.equal(get('heroTitle').innerHTML,'신규 페이지');
console.log('PASS: existing riders, page record excluded, medical/savings custom layout retained, page preview and future rider/catalog automatically render');
const admin=read('admin/index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
const a={...ctx,window:{addEventListener(){}}};vm.createContext(a);
vm.runInContext(admin.replace(/\}\)\(\);\s*$/,'globalThis.qa={init:d=>{catalog=d},catalogKeys,riderRows,validate,parse,renderTabs,pageEntry};})();'),a);
a.qa.init(c);a.qa.validate(c);assert(a.qa.catalogKeys().includes('future'));assert.equal(a.qa.riderRows('children').length,originalChildren);a.qa.renderTabs();assert.equal(get('adminCatalogTabs').children.length,a.qa.catalogKeys().length);
let dup=JSON.parse(JSON.stringify(c));dup.children.push(page(9010,'children'));assert.throws(()=>a.qa.validate(dup));console.log('PASS: manager auto-discovers future tabs, separates page content, rejects duplicate page media');
