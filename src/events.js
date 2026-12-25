const activePane=()=>$('.win:last-child [data-pane="'+(win()?.active||'-')+'"]')
function pickFile(type,folder=false){
 let f=$('#filepick');f.value='';f.dataset.use=type;f.multiple=folder
 f.toggleAttribute('webkitdirectory',folder);f.accept=type==='doc'?'.txt,.md,.js,.go,.json,.log,.csv,.sql,.xml,.html,.py,.toml,.yaml,.yml,.css':type==='db'?'.csv':'.json';f.click()
}
$('#filepick').onchange=async e=>{
 let use=e.target.dataset.use
 try{
 for(const file of [...e.target.files].slice(0,35)){
 if(file.size>1e6||['__proto__','prototype','constructor'].includes(file.name))throw Error()
 let body=await file.text()
 if(use==='doc'){
 if(body.includes('\0'))throw Error()
 let n=file.name
 if(Object.hasOwn(S.files,n))n='导入-'+n
 S.files[n]=body
 if(!e.target.multiple)add(docTab(n,body))
 }else if(use==='db'){
 const t=active(),name=t?.table||'orders',n=S.schema[name].length
 const rows=body.trim().split(/\r?\n/).slice(1,101).map(r=>r.split(','))
 if(!rows.length||rows.some(r=>r.length!==n))throw Error()
 return ask('导入预览',`导入 ${rows.length} 行示例数据到 ${name}。\n首行　${rows[0].join('  ')}`,()=>{S.rows[name].push(...rows);render()},'导入')
 }else if(use==='ws')importWS(JSON.parse(body))
 else{let data=JSON.parse(body);if(![profileFormat,'aio-profiles'].includes(data.format))throw Error()
 for(let p of data.list.slice(0,60))S.profiles.push({id:uid(),tool:'ssh',name:String(p.name),host:String(p.host),user:String(p.user),port:Number(p.port)||22,cat:'导入连接',mode:0})
 dismiss();render();toast('已导入，Agent 访问默认关闭')}
 }
 render()
 }catch{toast('未能读取该示例。请选择格式匹配、单文件不超过 1 MB 的内容。')}
}
function fallback(k,target){modal('尚未安装'+toolname(k),hint('可模拟交给'+target+'，也可先添加内置工具。'),btn('fallback','交给'+target,'external-link','edge')+btn('install:'+k,'添加工具','plus','primary'))}
function newTab(k){
 if(k==='ssh')return profileDialog(k)
 if(k==='web')return add(webTab())
 if(k==='edit')return add({...docTab('未命名.txt',''),fresh:true})
 if(k==='db'){if(!dbKey())return profileDialog('db');return add({...queryTab(dbKey(),'新建查询'),ran:false})}
}
function perform(action,el,ev){
 let [a,b,c,d]=action.split(':'),w=win(),t=active(),g=w?.groups.find(x=>x.id===b)
 if(!w&&!['window','newwin','dismiss','review','yes'].includes(a))return
 switch(a){
 case 'dismiss':return dismiss()
 case 'yes':{let fn=onConfirm;dismiss();return fn?.()}
 case 'menu':return mainMenu(b,el)
 case 'launcher':return launcher(el)
 case 'wsmenu':return pop(el,workspaceMenu(w))
 case 'wsrow':return wsRowMenu(b,el)
 case 'tool':dismiss();return openTool(b)
 case 'center':return goCenter()
 case 'rail':
 if(w.tool==='home'){if(b==='center')return goCenter();return openTool('home')}
 if(['sftp','ports','local','find','compare','ext','down','sql'].includes(b))return perform(({ext:'extensions',down:'tasks',sql:'new:db'})[b]||b,el,ev)
 w.side[w.tool]=section(w)===b?!showSide(w):true;w.sections[w.tool]=b;break
 case 'side':w.side[w.tool]=!showSide(w);break
 case 'fold':w.fold[b]=!(w.fold[b]??!!+c);break
 case 'newws':case 'saveas':case 'editws':return wsDialog(a,b)
 case 'newwin':newWindow(blankWin(),S.windows.length>0);break
 case 'star':{let x=S.workspaces.find(x=>x.id===b);x.star=!x.star;break}
 case 'sort':S.sort=S.sort==='name'?'recent':'name';break
 case 'load':return loadWS(b)
 case 'deletews':if(S.windows.some(o=>o.wid===b))return toast('请先关闭这个工作空间');return ask('删除工作空间','删除布局及自动记录，不影响全局资源。',()=>{S.workspaces=S.workspaces.filter(x=>x.id!==b);render()},'删除',true)
 case 'savews':return saveWS()
 case 'restore':return ask('恢复固定布局','放弃当前窗口布局及未保存的修改并停止当前任务，恢复上次手动保存的布局？',()=>{stopScene(w);loadWS(w.wid,true)},'恢复')
 case 'wslist':return wsList()
 case 'exportws':return exportWS(b)
 case 'importws':return pickFile('ws')
 case 'windows':dismiss();return windowsMenu(el?.isConnected?el:null)
 case 'window':bring(S.windows.find(o=>o.id===b));break
 case 'closews':return closeWindow(w,true)
 case 'closewindow':return closeWindow(w)
 case 'mini':w.mini=true;break
 case 'maxwin':
 if(w.floating)w.floating=false
 else{w.width=innerWidth*.79/(S.scale/100);w.height=innerHeight*.83/(S.scale/100);w.x=innerWidth*.09;w.y=innerHeight*.07;w.floating=true}
 break
 case 'new':return newTab(b)
 case 'plus':return pop(el,createEntries(w))
 case 'tabs':return showTabs(el)
 case 'tab':return activate(b)
 case 'tabmore':return tabMenu(w.active,el)
 case 'pin':{const tt=tid(b);tt.pinned=!tt.pinned;w.tabs.sort((u,v)=>Number(!!v.pinned)-Number(!!u.pinned));break}
 case 'duplicate':return add(duplicate(tid(b)))
 case 'rename':return askText('重命名标签','标签名称',tid(b).title,v=>{tid(b).title=v;render()})
 case 'group':return chooseGroup(b)
 case 'ungroup':delete tid(b).group;break
 case 'foldgroup':g.fold=!g.fold;break
 case 'renamegroup':return askText('重命名分组','分组名称',g.name,v=>{g.name=v;render()})
 case 'rmgroup':w.groups=w.groups.filter(o=>o.id!==b);w.tabs.filter(t=>t.group===b).forEach(t=>delete t.group);break
 case 'split':return split(b,c)
 case 'unsplit':delete w.parked;w.panes=[w.active];w.maxPane='';break
 case 'unpane':w.panes=w.panes.filter(i=>i!==b);w.maxPane='';return activate(w.panes[0])
 case 'maxpane':w.maxPane=w.maxPane?'':b;return activate(b)
 case 'detach':return detach(w,b)
 case 'move':return pop(el,siblings().filter(o=>o!==w).map(o=>['moveto:'+o.id+':'+b,(o.child?'附属窗口':'主窗口')+' · '+(active(o)?.title||'主页'),'app-window']))
 case 'moveto':return moveTab(w,S.windows.find(o=>o.id===b),c)
 case 'close':return closeTabs([b])
 case 'others':return closeTabs(visibleTabs(w).filter(t=>!t.pinned&&t.id!==b).map(t=>t.id))
 case 'settings':return settings(b)
 case 'theme':S.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';break
 case 'scale':S.scale=b==='reset'?100:Math.max(85,Math.min(150,S.scale+(b==='up'?5:-5)));break
 case 'appear':S.theme=b;render();return settings('general')
 case 'density':S.density=b;render();return settings('general')
 case 'first':return firstInstall()
 case 'install':return install(b)
 case 'installmenu':return installMenu(b,el)
 case 'uninstall':return uninstall(b)
 case 'version':return install('web',true)
 case 'shortcut':return shortcut(b)
 case 'checkall':return updates()
 case 'update':return updates(b)
 case 'updateone':updateTool(b);dismiss();toast(usage(b)?'将在工具关闭后模拟更新':'更新完成');break
 case 'updateall':['app',...tools.filter(k=>S.installed[k])].forEach(updateTool);dismiss();toast('已模拟更新，使用中的工具将在空闲后更新');break
 case 'reset':return ask('恢复初始状态','清除本地模拟数据与布局，保留评审意见？',()=>{S=seed();render()},'恢复',true)
 case 'copyselection':return copyText(String(getSelection())||t?.body||t?.sql||t?.title||'')
 case 'about':return modal(appName+' · UI 评审 R1',`<div class="stack"><div class="row"><span class="brand sigil big">${mark('home',29)}</span><div><h3>第七批 · 交互评审项目</h3><small>离线交互原型　/　模拟数据</small></div></div>${hint('所有主机、网页、数据库和 Agent 调用均为本地模拟。请勿使用真实凭据或敏感数据。文件与意见保存在浏览器本地。')}<small>界面图标采用 Lucide，授权文本见项目 assets 目录及 HTML 源码。</small></div>`,btn('review','联合评审','','primary'))
 case 'shortcuts':return shortcuts()
 case 'review':return review(b===undefined?topic:b)
 case 'vote':(feedback[topic]??={}).result=b;persist(noteKey,feedback);return review()
 case 'exportnotes':return exportNotes()
 case 'scenes':return allScenes()
 case 'scene':return scene(b)
 case 'profile':return profileDialog(b,c)
 case 'profiles':return modal('连接导入与导出',hint('支持当前示例项目的 SSH 连接清单。导出不包含凭据和 Agent 授权。'),btn('importprof','导入清单','upload','edge')+btn('exportprof','导出清单','download','primary'))
 case 'importprof':return pickFile('profiles')
 case 'exportprof':return download('demo-ssh.json',JSON.stringify({format:profileFormat,list:S.profiles.filter(p=>p.tool==='ssh').map(({name,user,port,host})=>({name,user,port,host}))},null,2),'application/json')
 case 'testprof':{let f=new FormData($('#modal form'));$('#testresult').textContent=f.get('host')?'模拟连接成功 · 未发起网络请求':'请先填写主机';return}
 case 'delprof':if(S.windows.some(o=>o.tabs.some(t=>t.rid===b||t.remote===b)))return toast('请先关闭使用此连接的标签');return ask('删除连接','移除全局示例连接 '+profile(b).name+'？',()=>{endForResource(b);S.profiles=S.profiles.filter(p=>p.id!==b);render()},'删除',true)
 case 'profilecopy':{let p=profile(b);S.profiles.push({...p,id:uid(),name:p.name+' 副本',mode:0});break}
 case 'remap':return pop(el,S.profiles.filter(p=>p.tool===tid(b).tool).map(p=>['mapto:'+b+':'+p.id,p.name,'link']).concat([['profile:'+tid(b).tool,'新建连接','plus']]))
 case 'mapto':tid(b).rid=c;break
 case 'connect':return connect(b)
 case 'local':return add({...localTab(),agent:false})
 case 'sftp':return add(tab('ssh','sftp','文件传输',{rid:b||((t?.tool==='ssh'&&t.rid)||firstConnection('ssh'))}))
 case 'ports':return add(tab('ssh','ports','端口映射'))
 case 'disconnect':endFront(t);if(t.agent)releaseAgent(t);t.disconnected=true;break
 case 'reconnect':t.disconnected=false;t.restored=false;t.agent=false;t.log=[];break
 case 'clear':t.cleared=true;t.log=[];break
 case 'toggleagent':if(t.agent)releaseAgent(t);t.agent=!t.agent;break
 case 'newfile':return askText('新建示例文件','文件名','notes.txt',value=>{let files=+b?remoteFiles(t.rid):S.files;if(value in files)return toast('文件已存在');files[value]='';render()})
 case 'openpath':return openRemote(t,Number(b),Number(c))
 case 'transfer':return openRemote(t,Number(b),Number(c),true)
 case 'forward':return forwardDialog(b)
 case 'fstart':{let f=S.forwards.find(f=>f.id===b),r=localTasks().find(t=>t.forward===b&&running(t));if(r){r.state='已停止';break}if(!profile(f.rid))return toast('请重新关联 SSH 连接');return makeTask('forward',f.name,f.type+' · '+f.local,{tool:'ssh',forward:f.id,rid:f.rid})}
 case 'fdel':return ask('删除规则','相关模拟转发将停止。',()=>{S.forwards=S.forwards.filter(f=>f.id!==b);S.tasks.filter(r=>r.forward===b).forEach(r=>r.state='已停止');render()},'删除',true)
 case 'fallback':dismiss();return toast('已模拟调用系统程序')
 case 'agent':return agentDialog()
 case 'manualopen':dismiss();return connect(b)
 case 'send':return sendAgent(b)
 case 'takefront':{let target=siblings().flatMap(o=>o.tabs).find(t=>t.id===b);if(target)endFront(target);dismiss();toast('用户已接管');break}
 case 'tasks':return tasksDialog()
 case 'cleartasks':S.tasks=S.tasks.filter(t=>t.wid!==rootId(w)||running(t));save();return tasksDialog()
 case 'taskdetail':case 'pause':case 'stop':case 'takeover':case 'rmtask':return taskAct(a,b)
 default:return toolAction(a,b,c,el,t,w)
 }
 render()
}

function toolAction(a,b,c,el,t,w){
 switch(a){
 case 'goto':return navigate(t,webPages[+b][0])
 case 'incognito':return add({...webTab(),private:true,title:'无痕网页'})
 case 'book':case 'visit':return navigate(t,(a==='book'?S.web.book:S.web.visits)[+b])
 case 'delbook':(c==='history'?S.web.visits:S.web.book).splice(+b,1);break
 case 'clearhistory':return ask('清空历史记录','所有工作空间共享的模拟历史将清空。',()=>{S.web.visits=[];render()},'清空')
 case 'login':if(t.private)return toast('无痕示例页不保存登录状态');S.web.login=!S.web.login;toast(S.web.login?'已模拟登录 · 全局共享':'已退出模拟账户');break
 case 'loginsetting':S.web.login=!S.web.login;render();return settings('web')
 case 'siteperm':return siteDialog()
 case 'bookimports':return importBookmarks()
 case 'demoaccount':return modal('示例账户',line('网站','Atlas','docs.example')+line('用户名','仅供视觉评审','Alex')+line('密码','没有存储真实密码','••••••••'),btn('siteperm','返回网站设置','','edge'))
 case 'webback':case 'webforward':t.index+=a==='webback'?-1:1;return navigate(t,t.history[t.index],true)
 case 'webrefresh':t.sleep=false;toast('已刷新离线文档');break
 case 'webmenu':return browserMenu(t,el)
 case 'bookmark':
 if(t?.tool!=='web')return toast('请先打开网页')
 if(S.web.book.includes(t.page))S.web.book=S.web.book.filter(u=>u!==t.page)
 else S.web.book.push(t.page);break
 case 'webfind':t.webfind=!t.webfind;render();activePane()?.querySelector('[data-input=webfind]')?.focus();return
 case 'webdev':if(t?.tool!=='web')return toast('请先激活网页标签页');t.devtools=!t.devtools;break
 case 'webzoom':{const levels=[80,90,100,110,125,150],j=levels.indexOf(S.settings.web.font);S.settings.web.font=levels[Math.max(0,Math.min(levels.length-1,j+(b==='up'?1:-1)))];break}
 case 'sleep':t.sleep=!t.sleep;break
 case 'mute':t.mute=!t.mute;toast(t.mute?'已静音':'已取消静音');break
 case 'printpage':return modal('打印预览 · '+t.title,`<article class="printdoc">${esc($('.webarticle',activePane())?.innerText||'')}</article>`,btn('dismiss','关闭预览','','primary'),590)
 case 'extensions':return extensions()
 case 'plugin':{let name=['translated','reader','hl'][+b];t[name]=!t[name];if(b==='0'&&t.page!==webPages[1][0])toast('翻译演示请打开「订单接口文档」');break}
 case 'copyapi':return copyText('/api/orders/{id}')
 case 'webdownload':return makeTask('download','atlas-example.zip','来自版本记录',{tool:'web'})
 case 'file':return openFile(+b)
 case 'openfile':if(!S.installed.edit)return install('edit');return pickFile('doc')
 case 'openfolder':return pickFile('doc',true)
 case 'encoding':return encoding(t)
 case 'bulk':return bulkEdit(t)
 case 'outline':t.outline=!t.outline;t.diff=false;t.md=false;break
 case 'editmenu':return pop(el,[['bulk','多行与列编辑','text-select'],['outline',t.outline?'返回编辑':'折叠视图','list-collapse'],['encoding','编码与换行符','file-cog'],['compare','与原始版本比较','columns-2'],['reloadfile','还原文件','rotate-ccw'],['settings:edit','编辑器设置','settings']])
 case 'docsave':return saveDoc(t)
 case 'docdownload':return download(t.file,t.eol==='CRLF'?t.body.replace(/\r?\n/g,'\r\n'):t.body)
 case 'md':t.outline=false;t.md=!t.md;t.diff=false;break
 case 'find':case 'compare':
 if(t?.kind!=='doc')return toast('请先激活一个文本文件')
 if(a==='find'){t.find=!t.find;t.outline=false;}else{t.outline=false;t.diff=!t.diff;t.md=false}
 render();if(t.find)$('[data-input=needle]',activePane())?.focus();return
 case 'nextmatch':case 'replaceall':return findAction(t,a==='replaceall')
 case 'regex':t.regex=!t.regex;break
 case 'wrap':S.settings.edit.wrap=!S.settings.edit.wrap;break
 case 'format':try{recordEdit(t,JSON.stringify(JSON.parse(t.body),null,2))}catch{return toast('JSON 格式有误，请检查内容')}break
 case 'undo':case 'redo':
 if(!t[a]?.length)return toast('没有更多记录')
 ;(t[a==='undo'?'redo':'undo']??=[]).push(t.body);t.body=t[a].pop();t.dirty=t.body!==t.original;break
 case 'reloadfile':return ask('重新加载文件','丢弃此标签中未保存的更改？',()=>{t.body=t.original=(t.remote?remoteFiles(t.remote):S.files)[t.file]??t.original;t.dirty=false;render()},'重新加载')
 case 'dbfold':{let n='db'+b;w.fold[n]=!(w.fold[n]??(b!==dbKey()));break}
 case 'table':{let name=Object.keys(S.schema)[Number(c)];let found=w.tabs.find(t=>t.kind==='table'&&t.rid===b&&t.table===name);if(found)return activate(found.id);return add(tab('db','table',name,{table:name,rid:b}))}
 case 'query':return add({...queryTab(b,'新建查询'),ran:false})
 case 'savedquery':{let q=(+c?S.sqlhistory:S.savedSQL)[+b];return add({...queryTab(dbKey(),q.name),sql:q.sql,ran:false})}
 case 'savesql':return askText('保存查询','查询名称',t.title,name=>{S.savedSQL.unshift({name,sql:t.sql});t.title=name;t.dirty=false;render()})
 case 'plan':return modal('执行计划 · 示例',`<pre class="sample">Limit  (cost=4.31..4.36)\n  Sort  ·  id DESC\n    Seq Scan  ·  ${esc(t.table)}\n      Filter  ·  status</pre>`,btn('dismiss','完成','','primary'))
 case 'runquery':return runQuery(t,w)
 case 'cancelquery':t.busy=false;t.err='模拟查询已取消。';break
 case 'examplesql':t.sql=sqlSample;return runQuery(t,w)
 case 'txn':t.txn=true;break
 case 'commit':return commitData(t)
 case 'rollback':t.txn=false;t.staged=[];toast('已回滚模拟事务');break
 case 'dbreadonly':S.settings.db.readonly=!S.settings.db.readonly;toast(S.settings.db.readonly?'只读保护已开启':'示例表允许编辑');break
 case 'inspect':w.inspect=!w.inspect;break
 case 'dbinfo':t.ddl=!!+b;break
 case 'fieldinfo':return modal('字段信息',line('名称','',esc(S.schema[t.table][+b]))+line('类型','',+b?'VARCHAR (120)':'INTEGER')+line('主键','',+b?'否':'是'),btn('dismiss','完成','','primary'),380)
 case 'sortcol':t.desc=t.sort===+b?!t.desc:false;t.sort=+b;break
 case 'page':t.pageNum=(t.pageNum||0)+(b==='next'?1:-1);break
 case 'refreshdb':t.filter='';t.pageNum=0;toast('示例数据已刷新');break
 case 'selectrow':t.row=+b;$$('tbody tr',activePane()).forEach(x=>x.classList.toggle('sel',x.dataset.a==='selectrow:'+b));return
 case 'addrow':if(S.settings.db.readonly)return toast('请先点击工具栏的锁，解除示例表只读状态')
 return modal('新增记录','<div class="stack">'+S.schema[t.table].map((n,i)=>field(n,'c'+i)).join('')+'</div>',foot('暂存'),405,'addrow')
 case 'dbmenu':return pop(el,[['design','设计表','table-properties'],['dbimport','导入 CSV','upload'],['dbexport','导出数据','download'],['bgquery','后台查询','play'],['settings:db','数据库设置','settings']])
 case 'bgquery':return makeTask('query',t.title,'后台查询 · 示例数据',{tool:'db',rid:t.rid})
 case 'design':return designView()
 case 'addcol':t.fields.push({name:'new_field',type:'TEXT',nullable:true});t.dirty=true;break
 case 'rmcol':if(t.fields.length<=1)return toast('请至少保留一个字段');t.fields.splice(+b,1);t.dirty=true;break
 case 'ddlsave':{
 const cols=t.fields.map(f=>f.name.trim())
 if(cols.includes('')||new Set(cols).size!==cols.length)return toast('字段名称不能为空或重复')
 if(S.settings.db.readonly)return ask('只读模式','是否允许编辑本地表结构示例？',()=>{S.settings.db.readonly=false;render();perform('ddlsave')},'允许编辑')
 return ask('预览结构调整',t.table+'\n'+t.fields.map(f=>f.name+'  '+f.type+(f.nullable?'':' NOT NULL')).join('\n'),()=>{S.rows[t.table]=S.rows[t.table].map(r=>cols.map(n=>r[S.schema[t.table].indexOf(n)]??''));S.schema[t.table]=cols;t.dirty=false;render();toast('模拟结构已更新')},'应用到示例表')
 }
 case 'dbexport':return dbExport(t)
 case 'dbimport':if(S.settings.db.readonly)return toast('请先在数据库设置中关闭示例只读模式');return pickFile('db')
 default:console.warn('Unknown action',a);return
 }
 render()
}
function submit(form,f){
 let [kind,k,id]=form.split(':'),w=win(),t=active()
 switch(kind){
 case 'workspace':return wsSubmit(k,id,f)
 case 'profile':return putProfile(k,id,f)
 case 'text':if(!f.value.trim())return toast('内容不能为空');{let cb=onConfirm;dismiss();return cb(f.value.trim())}
 case 'group':{
 let g=w.groups.find(o=>o.id===f.group)
 if(!g){g={id:uid(),name:f.name.trim()||'分组',color:f.color};w.groups.push(g)}
 tid(k).group=g.id;g.fold=false
 let rows=w.tabs.filter(t=>t.group===g.id),start=w.tabs.indexOf(rows[0]);w.tabs=w.tabs.filter(t=>t.group!==g.id);w.tabs.splice(start,0,...rows);break}
 case 'agent':return submitAgent(f)
 case 'first':{
 save();tools.forEach(k=>S.installed[k]=!!f[k]);S.edition=f.edition;S.windows=[blankWin()];S.tasks=[];toast('选择已应用 · 模拟首次启动');break}
 case 'version':S.edition=f.edition;S.installed.web=true;S.windows.forEach(w=>w.tabs.filter(t=>t.tool==='web').forEach(t=>{t.reader=t.hl=t.translated=false}));toast('浏览器'+(f.edition==='lite'?'轻量版':'完整版')+'已启用');break
 case 'uninstall':{
 S.installed[k]=false;S.windows.filter(w=>w.tool===k).forEach(w=>{w.tool='home';w.home='list'})
 if(f.clean){S.settings[k]=seed().settings[k];S.profiles=S.profiles.filter(p=>p.tool!==k)
 if(k==='ssh'){S.remote={};S.forwards=[]}if(k==='web')S.web={...seed().web,book:[],visits:[]};if(k==='edit')S.files={};if(k==='db'){S.rows=records();S.schema=cp(tableDefs);S.savedSQL=[];S.sqlhistory=[]}}
 toast('已模拟卸载'+toolname(k));break}
 case 'forward':if(!f.rid||!f.name.trim()||!f.remote.trim()||+f.local<1||+f.local>65535)return toast('请检查规则名称、连接与端口')
 if(k)Object.assign(S.forwards.find(r=>r.id===k),f);else S.forwards.push({...f,id:uid()});break
 case 'encoding':t.encoding=f.encoding;t.eol=f.eol;break
 case 'bulk':return applyBulk(t,f)
 case 'bookmarks':{
 const list=f.links.split(/\n/).map(s=>s.trim().replace(/^https?:\/\//,'')).filter(s=>s.length&&s.length<=250)
 S.web.book=[...new Set(S.web.book.concat(list))];w.side.web=true;w.sections.web='book';toast('已合并到全局书签');break}
 case 'addrow':(t.staged??=[]).push({add:S.schema[t.table].map((_,i)=>f['c'+i])});t.txn=true;break
 case 'exportdb':{
 const cols=S.schema[k],rows=S.rows[k],safe=v=>{let x=String(v);return '"'+(/^[\s]*[+=@-]/.test(x)?"'":'')+x.replace(/"/g,'""')+'"'}
 const s=f.type==='CSV'?[cols,...rows].map(r=>r.map(safe).join(',')).join('\n'):f.type==='JSON'?JSON.stringify(rows.map(row=>Object.fromEntries(cols.map((n,i)=>[n,row[i]]))),null,2):rows.map(row=>'INSERT INTO '+k+' VALUES ('+row.map(x=>"'"+String(x).replace(/'/g,"''")+"'").join(', ')+');').join('\n')
 download(k+'.'+f.type.toLowerCase(),s);break}
 default:return
 }
 dismiss();render()
}

// UI event routing. Window membership is checked again at drop time.
document.addEventListener('submit',e=>{e.preventDefault();submit(e.target.dataset.form,Object.fromEntries(new FormData(e.target)))})
function ctx(e){
 let w=S.windows.find(x=>x.id===e.target.closest('[data-wid]')?.dataset.wid),t=tid(e.target.closest('[data-pane]')?.dataset.pane,w||win())
 return {w,t}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]'),action=el?.dataset.a
 if(e.target.id==='modal')return dismiss()
 if(lastMenu===el&&el){closeMenu();return}
 if(!e.target.closest('#float'))closeMenu()
 let {w,t}=ctx(e),refresh=false
 if(w&&w!==win()){bring(w);refresh=true}
 if(t&&t.id!==w.active){
 activate(t.id,w,false,true);refresh=true
 if(e.target.matches('input,textarea,select')){const node=e.target,focus=node.dataset.input,sel=node.selectionStart;render();const x=$('[data-input="'+focus+'"]',activePane());if(x){x.focus();if(sel!=null)x.setSelectionRange(sel,sel)}return}
 }
 if(!action){
 if(refresh&&!e.target.closest('[data-cell]'))render()
 if(e.target.closest('.terminal')&&!e.target.matches('input,textarea')&&!String(getSelection()))activePane()?.querySelector('.termline input')?.focus()
 return
 }
 if(e.target.closest('#float'))closeMenu()
 perform(action,el,e)
})
document.addEventListener('dblclick',e=>{
 const el=e.target.closest('[data-cell]');if(el){let {t}=ctx(e);if(t)editCell(t,...el.dataset.cell.split(':').map(Number))}
 if(e.target.matches('.titlebar'))perform('maxwin')
})
document.addEventListener('contextmenu',e=>{
 let el=e.target.closest('[data-tab],[data-prof],[data-group],[data-book],[data-wsrow],.tabstrip button[data-a^="new:"]')
 if(!el)return;e.preventDefault()
 let {w}=ctx(e);if(w)bring(w)
 const a={left:e.clientX,bottom:e.clientY,top:e.clientY}
 let {tab,prof,group,book,wsrow}=el.dataset
 if(tab)return tabMenu(tab,a)
 if(prof)return profileMenu(prof,a)
 if(group)return groupEdit(group,a)
 if(wsrow)return wsRowMenu(wsrow,a)
 if(book){let [k,n]=book.split(':');return pop(a,[['delbook:'+n+':'+k,'移除记录','trash-2']])}
 pop(a,createEntries(w))
})
document.addEventListener('input',e=>{
 let el=e.target,key=el.dataset.input,{t,w}=ctx(e),v=el.value
 if(!key)return
 if(key==='feedback'){(feedback[topic]??={}).text=v;return persist(noteKey,feedback)}
 if(key==='wsfilter'||key==='filter'){
 let r=el.closest(key==='filter'?'.side':'.launchpage')
 $$('[data-search]',r).forEach(o=>o.hidden=!o.dataset.search.toLowerCase().includes(v.toLowerCase()))
 $$('.wsbucket',r).forEach(x=>x.hidden=!$('[data-search]:not([hidden])',x))
 if($('#noresult',r))$('#noresult',r).hidden=!!$('[data-search]:not([hidden])',r)
 return
 }
 if(!t)return
 if(key==='body'||key==='sql'){
 if(key==='body'){
 recordEdit(t,v)
 if(S.settings.edit.autosave&&!t.remote&&!t.fresh){S.files[t.file]=v;t.original=v;t.dirty=false}
 if(t.md){let preview=$('.mdpreview',el.closest('.pane'));if(preview)preview.outerHTML=mdPreview(v)}
 let count=$('[data-count]',el.closest('.pane'));if(count)count.textContent=v.length+' 字符'
 }else{t.sql=v;t.dirty=true}
 let item=$('[data-tab="'+t.id+'"]')
 if(t.dirty&&item&&!$('.dot',item))item.insertAdjacentHTML('beforeend','<span class="dot amber"></span>')
 syncCode(el,true)}
 if(key==='column'){t.fields[+el.dataset.n].name=v;t.dirty=true}
 if(['needle','replacement'].includes(key))t[key]=v
 if(key==='command')t.draft=v
 if(key==='webfind'){
 let page=$('.webarticle',el.closest('.pane'))
 if(page){let c=page.innerText.toLowerCase().split(v.toLowerCase()).length-1;$('[data-hits]',el.closest('.pane')).textContent=v?c+' 项':''}
 }
 saveLater()
})
document.addEventListener('scroll',e=>{if(e.target.matches?.('.editinput'))syncCode(e.target)},true)
document.addEventListener('selectionchange',()=>{if(document.activeElement?.matches('.editinput'))syncCode(document.activeElement)})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.name==='web'&&$('#versions'))$('#versions').hidden=!el.checked
 if(!el.dataset.change)return
 let [a,k,n]=el.dataset.change.split(':'),v=el.type==='checkbox'?el.checked:el.value,w=win(),t=active()
 let page=D?.form?.split(':')[1]
 switch(a){
 case 'mix':(page==='workspace'?ws().mix:w.previewMix||S.mix)[k]=Number(v);normalizeMix();break
 case 'mode':(page==='workspace'?ws():S).mode=v;normalizeMix();break
 case 'ownmix':ws().mix=v?cp(S.mix):null;ws().mode=v?S.mode:'';normalizeMix();break
 case 'set':S.settings[k][n]=['agent','font','rows'].includes(n)?+v:v;if(n==='agent'){for(const p of S.profiles)if(p.tool===k&&p.mode===-1)endForResource(p.id);if(['web','edit'].includes(k))S.windows.flatMap(o=>o.tabs).filter(t=>t.tool===k).forEach(endFront)}break
 case 'boot':case 'defaultTool':S[a]=v;break
 case 'scale':S.scale=+v;break
 case 'shortcut':S.shortcuts[k]=v;save();return
 case 'siteperm':{const site='site_'+(t.page?.split('/')[0]||'docs.example');(S.web.access[site]??={})[k]=v;save();return}
 case 'filldemo':S.web.allowFill=v;save();return
 case 'extension':S.web.plugins[Object.keys(S.web.plugins)[+k]]=v;render();return extensions()
 case 'route':t.rid=v;break
 case 'coltype':t.fields[k].type=v;t.dirty=true;break
 case 'nullable':t.fields[k].nullable=v;t.dirty=true;break
 }
 render();if(page)settings(page)
})
document.addEventListener('keydown',e=>{
 if(e.isComposing)return
 let m=e.metaKey||e.ctrlKey,el=e.target,k=e.key.toLowerCase(),{t,w}=ctx(e)
 if(k==='escape'){e.preventDefault();if(lastMenu)return closeMenu();if(D)return dismiss();if(win()?.maxPane){win().maxPane='';return render()}if(active()?.find)return perform('find');return}
 if(k==='f1'){e.preventDefault();return review()}
 if(D)return
 if(k==='enter'&&el.matches('.tab,.wsrow')){e.preventDefault();el.click();return}
 if(k==='enter'&&t){
 switch(el.dataset.input){
 case 'command':return command(t,el.value)
 case 'websearch':case 'address':return navigate(t,el.value)
 case 'rowfilter':t.filter=el.value;t.pageNum=0;return render()
 case 'needle':case 'replacement':return findAction(t,false)
 case 'sql':if(m){e.preventDefault();return runQuery(t,w)}
 }}
 if(k==='tab'&&el.matches('.editinput')&&!m&&!e.shiftKey){e.preventDefault();el.setRangeText('  ',el.selectionStart,el.selectionEnd,'end');return el.dispatchEvent(new Event('input',{bubbles:true}))}
 if(!m||!win())return
 const act=k==='b'?'side':k==='s'?(e.shiftKey?'savews':active()?.kind==='doc'?'docsave':active()?.kind==='sql'?'savesql':'savews'):k==='f'?(active()?.kind==='doc'?'find':active()?.tool==='web'?'webfind':''):''
 if(act){e.preventDefault();perform(act)}
})
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('[data-resize]'),{t,w}=ctx(e)
 if(!w||e.button!==0)return
 let r=e.target.closest('.win')
 if((e.target.matches('.titlebar,.titlebar nav')&&w.floating)||handle){
 let type=handle?.dataset.resize||'win'
 if(type==='win')bring(w)
 resizing={w,t,type,el:r,base:handle?.parentElement.getBoundingClientRect(),x:e.clientX,y:e.clientY,start:w.x,top:w.y}
 document.body.style.cursor=type==='win'?'move':type==='sql'?'row-resize':'col-resize';e.preventDefault()
 }
})
document.addEventListener('pointermove',e=>{
 if(!resizing)return
 let {w,t,type,el,base,x,y,start,top}=resizing,z=S.scale/100
 if(type==='win'){
 w.x=Math.max(0,Math.min(innerWidth/z-155,start+(e.clientX-x)/z));w.y=Math.max(0,Math.min(innerHeight/z-70,top+(e.clientY-y)/z))
 el.style.left=w.x+'px';el.style.top=w.y+'px'
 }else if(type==='side'){
 let sw=w.widths[w.tool]=Math.round(Math.min(460,Math.max(154,(e.clientX-base.left)/z)));$('.side',el).style.setProperty('--sw',sw+'px')
 }else if(type==='split'){
 let vert=w.horizontal&&w.panes.length===2
 w.ratio=Math.max(22,Math.min(78,100*(vert?(e.clientY-base.top)/base.height:(e.clientX-base.left)/base.width)))
 $('.panes',el).style.setProperty('--part',w.ratio+'%')
 }else{
 let area=$('[data-pane="'+t.id+'"] .dbarea',el).getBoundingClientRect()
 t.sqlHeight=Math.max(14,Math.min(70,(e.clientY-area.top)*100/area.height));$('[data-pane="'+t.id+'"] .sqleditor',el).style.height=t.sqlHeight+'%'
 }
})
document.addEventListener('pointerup',()=>{
 if(resizing){resizing=null;document.body.style.cursor='';render()}
 $$('.win.floating').forEach(el=>{let w=S.windows.find(w=>w.id===el.dataset.wid);if(w){w.width=el.offsetWidth;w.height=el.offsetHeight}})
})
const clearDrops=()=>{$$('[data-drop]').forEach(e=>e.removeAttribute('data-drop'));$$('.dragto').forEach(el=>el.classList.remove('dragto'))}
document.addEventListener('dragstart',e=>{
 const el=e.target.closest('[data-tab]');if(!el)return
 let {w}=ctx(e);dragItem={w,id:el.dataset.tab};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',appName+' Tab')
})
function dropzone(e){
 let p=e.target.closest('.pane');if(!p)return null
 let rect=p.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
 const {t}=ctx(e)
 return x<.2?'左侧分屏':x>.8?'右侧分屏':y<.2?'上方分屏':y>.8?'下方分屏':t?.agent?'发送给 Agent':'激活标签'
}
document.addEventListener('dragover',e=>{
 if(!dragItem)return
 clearDrops();let {w}=ctx(e)
 if(!w||rootId(w)!==rootId(dragItem.w)){e.preventDefault();e.dataTransfer.dropEffect='none';return}
 e.preventDefault();e.dataTransfer.dropEffect='move'
 const p=e.target.closest('.pane'),tab=e.target.closest('[data-tab]')
 if(p)p.dataset.drop=dropzone(e)
 if(tab)tab.classList.add('dragto')
})
document.addEventListener('dragend',()=>{dragItem=null;clearDrops()})
document.addEventListener('drop',e=>{
 e.preventDefault();clearDrops();if(!dragItem)return
 let {w:src,id}=dragItem,{w,t}=ctx(e);dragItem=null
 if(!w||rootId(w)!==rootId(src))return
 let el=e.target.closest('[data-tab]'),zone=dropzone(e),dragged=tid(id,src);if(!dragged)return
 if(zone==='发送给 Agent'){
 if(!allowed(dragged))return toast('目标未获前台授权')
 bring(w);render();return agentDialog(id,t.id)
 }
 if(src!==w){moveTab(src,w,id,true);bring(w);return render()}
 bring(w)
 if(el&&el.dataset.tab!==id){
 let n=w.tabs.findIndex(t=>t.id===el.dataset.tab);w.tabs=w.tabs.filter(t=>t!==dragged);w.tabs.splice(n,0,dragged);dragged.group=tid(el.dataset.tab,w)?.group
 return render()
 }
 if(e.target.closest('.titlebar'))return detach(w,id)
 if(zone?.endsWith('分屏'))return split(id,({'左侧分屏':'left','右侧分屏':'right','下方分屏':'down','上方分屏':'up'})[zone],w)
 if(zone)return activate(id,w)
})
window.addEventListener('resize',()=>{closeMenu();for(let w of S.windows.filter(x=>x.floating)){w.x=Math.max(0,Math.min(w.x,innerWidth*.08));w.y=Math.max(0,Math.min(w.y,innerHeight*.08))}render()})
window.addEventListener('pagehide',()=>save())
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>style())
function boot(){
 if(S.boot!=='restore'||!S.windows.length){
 S.windows=[blankWin('',S.boot==='tool'&&S.installed[S.defaultTool]?S.defaultTool:'home')]
 }else for(let w of S.windows){
 w.tabs=w.tabs.filter(t=>!t.private);w.panes=w.panes.filter(id=>tid(id,w));if(!w.panes.includes(w.maxPane))w.maxPane='';if(!tid(w.active,w))w.active=w.panes[0]||''
 w.tabs.forEach(t=>{t.control='';if(['term','local'].includes(t.kind)){t.restored=true;t.agent=false}t.txn=false;t.staged=[];t.busy=false})
 }
 S.tasks.filter(running).forEach(t=>t.state='已停止')
 render();setInterval(simulateProgress,700)
}
boot()
