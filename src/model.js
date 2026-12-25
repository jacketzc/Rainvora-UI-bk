// All data is synthetic. No credentials, network, SQL engine or shell.
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cp=o=>JSON.parse(JSON.stringify(o)), uid=()=>Math.random().toString(36).slice(2,11)
const now=()=>new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
const stamp=()=>new Date().toLocaleDateString('zh-CN')+' '+now()
const appName='Rainbow'
const vs={home:[appName,'layers','var(--acc)','#365b91'],ssh:['终端','square-terminal','var(--green)','#26795e'],web:['浏览器','globe','var(--acc)','#376ac3'],edit:['文本编辑器','file-code-2','var(--amber)','#b57022'],db:['数据库','database','var(--violet)','#7958bb']}
const tools=['ssh','web','edit','db'], toolname=x=>vs[x][0]
const purposes={ssh:'SSH、本地 Shell、SFTP 与端口映射',web:'网页、书签、历史记录与下载',edit:'轻量文本编辑、查找替换与比较',db:'对象管理、SQL 查询与数据编辑'}
const colors=['#3975c9','#269074','#8b65c2','#ca8131','#ca5163','#4b899d','#637188']
const wsIcons=['folder-code','server','boxes','database','cloud','layers','globe','flask-conical','terminal','briefcase-business']
const modes=['禁止访问','仅前台','仅后台','前台和后台']
const flags=['独立','共享栏 1','共享栏 2']
const names={term:'terminal',local:'square-terminal',sftp:'folder-sync',ports:'network',web:'globe',doc:'file-code-2',sql:'database',table:'table-2',design:'panels-top-left'}
const key='rainbow-review-7.1.2', noteKey='rainbow-notes-7'
const workspaceFormat='Rainbow-UI-1', profileFormat='rainbow-profiles'
// Accept pre-rename R1 data. New saves and exports use Rainbow identifiers.
const feedback=read(noteKey,null)||read('aio-notes-7',{})
const ic=(k,n=16)=>`<svg class="i" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true" data-icon="${esc(k)}">${glyphs[k]||glyphs.circle}</svg>`
const mark=(k,n=18)=>k==='home'?`<svg width="${n}" height="${n}" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 10 16 3l13 7-13 7z" fill="#f3faff"/><path d="m3 14 13 7 13-7v5l-13 7-13-7z" fill="#95e6e4"/><path d="m3 22 13 7 13-7" fill="none" stroke="#a0c8ff" stroke-width="2.2" stroke-linejoin="round"/></svg>`:ic(vs[k][1],n)
const sig=(i,c,big=false)=>`<span class="sigil tone ${big?'big':''}" style="--c:${c}">${ic(i,big?23:18)}</span>`
const tsig=(k,b=false)=>sig(vs[k][1],vs[k][2],b)
const trIcon=(k,n=16)=>`<span style="color:${vs[k][2]};display:inline-flex">${ic(vs[k][1],n)}</span>`
const btn=(action,label,icon='',cl='',title='',attr='')=>`<button type="button" data-a="${esc(action)}" class="${cl}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''} ${attr}>${icon?ic(icon):''}${esc(label)}</button>`
const ib=(a,i,title,cl='',n=16,attr='')=>`<button type="button" data-a="${esc(a)}" class="ico ${cl}" title="${esc(title)}" aria-label="${esc(title)}" ${attr}>${ic(i,n)}</button>`
const opt=(vals,val)=>vals.map((x,i)=>{let [v,t]=Array.isArray(x)?x:[x,x];return `<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(t)}</option>`}).join('')
const opts=(v,val)=>opt(v.map((s,i)=>[i,s]),val)
const field=(l,name,v='',type='text',ph='')=>`<label class="field"><span>${esc(l)}</span><input name="${name}" type="${type}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off" maxlength="180"></label>`
const select=(l,name,options)=>`<label class="field"><span>${l}</span><select name="${name}">${options}</select></label>`
const toggle=(a,on,label,sw=true)=>`<input type="checkbox" data-change="${a}" class="${sw?'switch':''}" aria-label="${esc(label)}" ${on?'checked':''}>`
const hint=(s,warn=false)=>`<div class="info ${warn?'notice':''}">${ic(warn?'triangle-alert':'info')}<span>${s}</span></div>`
const empty=(icon,h,p,actions='')=>`<div class="empty">${ic(icon,33)}<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="row wrap">${actions}</div></div>`
const sep='<span class="sep"></span>',spacer='<span class="grow"></span>'
const gate=(items)=>items.map((x,i)=>[i,x])
const line=(l,desc,right)=>`<div class="item"><div class="grow"><div>${esc(l)}</div>${desc?`<small>${esc(desc)}</small>`:''}</div>${right}</div>`
const choose=(a,data,val,title)=>`<select data-change="${a}" aria-label="${esc(title||a)}">${opt(data,val)}</select>`
const segment=(a,data,val)=>`<div class="segment">${data.map(([v,t])=>btn(a+':'+v,t,'',String(v)===String(val)?'on':'')).join('')}</div>`
function read(k,fb){try{return JSON.parse(localStorage.getItem(k))||fb}catch{return fb}}
let storageOK=true
function persist(k=key,obj=S){try{
 const strip=(prop,value)=>{if(prop==='tabs'&&Array.isArray(value))return value.filter(t=>!t.private);if(['draft','request','redo','undo'].includes(prop))return undefined;return value}
 localStorage.setItem(k,JSON.stringify(obj,k===key?strip:null));storageOK=true}catch{storageOK=false}}
const tab=(tool,kind,title,props={})=>({id:uid(),tool,kind,title,...props})
const sqlSample="SELECT id, customer, status, total, created_at\nFROM orders\nWHERE status = 'pending'\nORDER BY id DESC;"
const samples={
 'config.yml':"app:\n  name: orders-api\n  environment: staging\n  port: 8080\n\ndatabase:\n  driver: postgres\n  host: pg-dev\n  port: 5432\n  pool_size: 20\n  timeout: 30\n\nworker:\n  concurrency: 4\n  retry: 3\n  logging: true",
 'README.md':"# 订单服务\n\n开发环境使用独立测试数据。\n\n## 服务组件\n\n- orders-api · 订单接口\n- worker · 异步处理\n- pg-dev · 数据库存储\n\n## 联调说明\n\n修改配置后，请先检查差异并在测试环境验证。",
 'settings.json':'{\n  "name": "orders-api",\n  "version": "1.3.0",\n  "retry": 3,\n  "enabled": true\n}',
 'app.log':Array.from({length:70},(_,i)=>`14:${String(i%60).padStart(2,'0')}:05   ${i%7?'INFO   request completed    200':'WARN   worker retry pending  503'}    order=${1042+i}`).join('\n'),
 'orders.sql':sqlSample,
 'main.go':'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("orders-api")\n}\n'
}
const webPages=[['portal.example','工程导航','compass'],['docs.example/orders','订单接口文档','book-open'],['status.example','服务状态','activity'],['code.example/atlas','Atlas · 仓库','git-branch'],['docs.example/releases','版本记录','notebook-text']]
const tableDefs={orders:['id','customer','status','total','created_at'],customers:['id','name','city','level'],products:['id','name','stock','price'],events:['id','event','user_id','state']}
function records(){
 let rows={};let clients=['星岛工作室','夏木科技','柠檬商店','澄海设计','青山制造','长风商贸','松野工坊','柏舟书局']
 rows.orders=Array.from({length:48},(_,i)=>[1088-i,clients[(i*3)%8],['pending','paid','pending','failed','paid','shipped'][i%6],(139+(i*27.4)%620).toFixed(2),'12-25 '+(15-Math.floor(i/5))+':'+String((53-i*3+180)%60).padStart(2,'0')])
 rows.customers=clients.map((n,i)=>[21+i,n,['杭州','上海','广州','武汉'][i%4],i%3?'standard':'plus'])
 rows.products=['收纳架','阅读灯','笔记本','帆布袋'].map((n,i)=>[101+i,n,53+i*13,(40+i*11).toFixed(2)])
 rows.events=Array.from({length:13},(_,i)=>[803+i,i%2?'create':'sync',21+i,'ready'])
 return rows
}
function blankWin(wid='',tool='home'){
 return {id:uid(),wid,tool,active:'',panes:[],tabs:[],groups:[],side:{},sections:{},cuts:{},widths:{},ratio:51,horizontal:false,maxPane:'',child:false,mini:false,fold:{},home:'list',inspect:false}
}
function layout(name,color,ico,tabs,ids,star=false,summary=''){
 const id=uid(),win=blankWin(id,tabs[ids[0]]?.tool||'home')
 win.tabs=tabs;win.panes=ids.map(i=>tabs[i].id);win.active=win.panes[0]||''
 return {id,name,color,ico,star,summary,last:'示例',mix:null,mode:'',fixed:[cp(win)],live:[cp(win)]}
}
const termTab=(r,title)=>tab('ssh','term',title,{rid:r,log:[]})
const localTab=()=>tab('ssh','local','本地 Shell',{log:[],agent:true})
const webTab=(p=0)=>tab('web','web',webPages[p][1],{page:webPages[p][0],history:[webPages[p][0]],index:0})
const queryTab=(rid,title='订单查询')=>tab('db','sql',title,{rid,sql:sqlSample,table:'orders',ran:true,executed:sqlSample})
const docTab=(file,body,remote='')=>tab('edit','doc',file,{file,body,original:body,remote,undo:[],redo:[]})
function seed(){
 const wss=[
 layout('订单服务 · 开发',colors[0],'boxes',[termTab('dev','Ubuntu-Dev'),queryTab('pg'),docTab('config.yml',samples['config.yml']),webTab(1),localTab()],[0,1],true,'刚刚'),
 layout('生产环境',colors[4],'server',[termTab('prod','Gateway-01'),webTab(2),tab('ssh','ports','端口映射')],[0],true,'32 分钟前'),
 layout('Hoptern 开发',colors[1],'terminal',[termTab('dev','Ubuntu-Dev'),tab('ssh','sftp','文件传输',{rid:'dev'}),docTab('main.go',samples['main.go']),localTab()],[0,2],false,'2 小时前'),
 layout('文档与发布',colors[2],'folder-code',[docTab('README.md',samples['README.md'],''),webTab(4)],[0,1],false,'昨天'),
 layout('数据核对',colors[3],'database',[tab('db','table','orders',{rid:'pg',table:'orders'}),queryTab('pg','待处理订单')],[0],false,'12 月 23 日')
 ]
 wss[0].mix={ssh:1,edit:1,db:1,web:1};wss[1].mix={ssh:1,edit:0,db:0,web:1};wss[2].mix={ssh:1,edit:1,db:0,web:0};wss[3].mix={ssh:0,web:1,edit:1,db:0}
 wss.forEach(w=>{w.last=w.summary;w.demo=true})
 return {v:1,theme:'light',density:'normal',scale:100,mix:{ssh:0,web:0,edit:0,db:0},mode:'A',boot:'home',defaultTool:'ssh',
 installed:{ssh:true,web:true,edit:true,db:true},edition:'full',versions:{app:'0.1.0',ssh:'0.1.3',web:'0.1.0',db:'0.1.0',edit:'0.1.0'},
 settings:{ssh:{font:14,cursor:'块状',agent:3},edit:{font:14,wrap:false,nums:true,agent:1,autosave:false},db:{font:14,rows:12,readonly:true,agent:1},web:{font:100,agent:1,engine:'工程导航',sleep:true}},
 profiles:[{id:'dev',tool:'ssh',name:'Ubuntu-Dev',host:'dev.example',user:'dev',port:22,cat:'开发环境',mode:3},{id:'build',tool:'ssh',name:'Build-02',host:'build.example',user:'ci',port:22,cat:'开发环境',mode:2},{id:'prod',tool:'ssh',name:'Gateway-01',host:'gateway.example',user:'ops',port:22,cat:'生产环境',mode:1},{id:'lab',tool:'ssh',name:'Lab-01',host:'lab.example',user:'test',port:22,cat:'测试环境',mode:0},
 {id:'pg',tool:'db',name:'Orders-Dev',engine:'PostgreSQL',host:'pg.example',user:'reader',cat:'开发环境',port:5432,mode:3},{id:'my',tool:'db',name:'MySQL-Test',engine:'MySQL',host:'mysql.example',user:'demo',cat:'测试环境',port:3306,mode:1},{id:'lite',tool:'db',name:'demo.sqlite',engine:'SQLite',cat:'本地',host:'demo.sqlite',mode:2}],
 workspaces:wss,windows:[blankWin()],tasks:[],files:{...samples},remote:{dev:{...samples}},forwards:[{id:'demo',name:'订单接口',rid:'dev',local:'18080',remote:'127.0.0.1:8080',type:'本地转发'}],
 schema:cp(tableDefs),rows:records(),savedSQL:[{id:'pending',name:'待处理订单',sql:sqlSample}],web:{book:[0,1,2,3].map(i=>webPages[i][0]),visits:[webPages[1][0],webPages[2][0]],login:false,plugins:{'页面翻译':true,'专注阅读':false,'段落高亮':false},cookies:true},shortcuts:{},sort:'recent'}
}
let S=read(key,null)||read('aio-review-7.1.2',null)||seed(), D=null, lastMenu=null, toastTimer, dragItem, resizing, timerSave
const win=()=>[...S.windows].reverse().find(w=>!w.mini)||S.windows.at(-1)
const ws=(w=win())=>S.workspaces.find(x=>x.id===w?.wid)
const tid=(id,w=win())=>w?.tabs.find(t=>t.id===id)
const active=(w=win())=>tid(w?.active,w)
const rootId=(w=win())=>w?.wid||w?.owner||w?.id
const siblings=(w=win())=>S.windows.filter(o=>rootId(o)===rootId(w))
const profile=id=>S.profiles.find(x=>x.id===id)
const agentMode=(p)=>p?.mode===undefined||p.mode===-1?S.settings[p.tool].agent:p.mode
const localTasks=(w=win())=>S.tasks.filter(t=>t.wid===rootId(w))
const running=t=>!['完成','已停止','已接管','失败'].includes(t.state)
const currentMix=w=>w.previewMix||ws(w)?.mix||S.mix, mode=w=>ws(w)?.mode||S.mode
const inMix=(w,tool,other)=>tool===other||(tool!=='home'&&other!=='home'&&currentMix(w)[tool]!==0&&currentMix(w)[tool]===currentMix(w)[other])
const visibleTabs=w=>w.tabs.filter(t=>inMix(w,w.tool,t.tool))
function save(){
 for(const k in S.later||{})if(!usage(k)){updateTool(k);delete S.later[k]}
 S.workspaces.forEach(x=>{let open=S.windows.filter(w=>w.wid===x.id);if(open.length)x.live=cp(open).map(w=>({...w,mini:false}))})
 persist()
}
function saveLater(){clearTimeout(timerSave);timerSave=setTimeout(save,240)}
function toast(s){const b=$('#toast');b.textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>b.textContent='',3100)}
function style(){document.documentElement.dataset.theme=S.theme==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):S.theme;document.body.classList.toggle('dense',S.density==='dense');document.body.style.zoom=S.scale/100}
function bring(w){if(w){S.windows=S.windows.filter(o=>o!==w).concat(w);w.mini=false}}
let modalOrigin
function dismiss(){
 D=null;$('#modal').innerHTML='';closeMenu()
 $('#desktop').inert=false;$('#tray').inert=false
 if(modalOrigin?.isConnected)modalOrigin.focus?.({preventScroll:true})
 modalOrigin=null
}
function closeMenu(){$('#float').innerHTML='';lastMenu=null}
function modal(title,body,footer='',width=475,form='',pad=true){
 if(!D)modalOrigin=document.activeElement
 closeMenu();D={title,form}
 $('#desktop').inert=true;$('#tray').inert=true
 $('#modal').innerHTML=`<form role="dialog" tabindex="-1" aria-modal="true" aria-label="${esc(title)}" class="dialog" style="width:min(${width}px,94vw)" data-form="${esc(form)}">
 <div class="between dhead"><h2>${esc(title)}</h2>${ib('dismiss','x','关闭')}</div><div class="dbody ${pad?'':'pad0'}">${body}</div>${footer?`<div class="row dfoot">${footer}</div>`:''}</form>`
 let input=$('#modal [autofocus]');if(input){input.focus();input.select?.()}else $('#modal form').focus({preventScroll:true})
}
const foot=(label='保存',extra='')=>extra+spacer+btn('dismiss','取消','','edge')+`<button type="submit" class="primary">${label}</button>`
let onConfirm
function ask(title,desc,go,yes='确认',danger=false){onConfirm=go;modal(title,`<div style="white-space:pre-wrap">${esc(desc)}</div>`,btn('dismiss','取消','','edge')+btn('yes',yes,'',danger?'danger':'primary'),427)}
function askText(title,label,value,go){onConfirm=go;modal(title,field(label,'value',value).replace('<input ','<input autofocus required '),foot('确定'),410,'text')}
function menuHTML(entries){return entries.filter(Boolean).map(r=>typeof r==='string'?r==='-'?'<hr>':`<div class="menulabel">${esc(r)}</div>`:`<button type="button" data-a="${esc(r[0])}" class="menuitem ${r[4]||''}">${r[2]?ic(r[2],15):''}<span class="truncate">${esc(r[1])}</span>${r[3]?`<kbd>${esc(r[3])}</kbd>`:''}</button>`).join('')}
function pop(anchor,entries,cls='menu'){
 const b=anchor?.getBoundingClientRect?anchor.getBoundingClientRect():anchor||{left:innerWidth/2,bottom:innerHeight/2}
 const f=$('#float');f.innerHTML=`<div class="${cls}">${Array.isArray(entries)?menuHTML(entries):entries}</div>`
 const el=f.firstChild,z=S.scale/100
 let x=b.left,y=b.bottom+4;const r=el.getBoundingClientRect()
 if(y+r.height>innerHeight-7)y=(b.top||b.bottom)-r.height-4
 el.style.left=Math.max(5,Math.min(innerWidth-r.width-6,x))/z+'px';el.style.top=Math.max(6,Math.min(innerHeight-r.height-6,y))/z+'px';lastMenu=anchor
}
function download(name,data,type='text/plain'){
 const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),1500)
}
function copyText(s){if(navigator.clipboard?.writeText)navigator.clipboard.writeText(s).then(()=>toast('已复制')).catch(()=>askText('复制内容','请手动复制',s,()=>{}));else askText('复制内容','请手动复制',s,()=>{})}
