function homeSide(w){
 return sideHead('工具',ib('center','blocks','管理工具'))+`<div class="tree toolside">
 ${tools.filter(k=>S.installed[k]).map(k=>treeRow('tool:'+k,tsig(k),toolname(k),false,`<span class="push faint">${ic('chevron-right',14)}</span>`,'toolrow')).join('')}
 ${tools.some(k=>S.installed[k])?'<hr>':''}
 ${treeRow('center','package-plus','工具中心',w.home==='center')}
 <div class="section">当前窗口</div>
 ${treeRow('tool:home','layout-grid','工作空间',w.home==='list')}
 ${w.tabs.map(t=>treeRow('tab:'+t.id,tabIcon(t),t.title,false,'','indent')).join('')}
 </div><div class="sidefoot">${btn('windows','切换窗口','app-window','snav') }${btn('settings:general','全局设置','settings-2','snav') }</div>`
}
function homePage(w){
 let order=S.workspaces.slice()
 if(S.sort==='name')order.sort((a,b)=>a.name.localeCompare(b.name,'zh'))
 function entry(x){
 let tabs=x.live.flatMap(y=>y.tabs),n=x.live[0]?.panes.length||1,open=S.windows.find(o=>o.wid===x.id)
 let toolset=tools.filter(k=>tabs.some(t=>t.tool===k))
 return `<div class="wsrow" role="button" tabindex="0" data-a="load:${x.id}" data-search="${esc(x.name)}" data-wsrow="${x.id}">
 ${sig(x.ico,x.color)}
 <div class="wsname"><div class="row"><b class="truncate">${esc(x.name)}</b>${open?'<span class="pill green">已打开</span>':''}</div>
 <small class="truncate">${tabs.length} 个标签页　·　${x.live.length} 个窗口${x.mode?'　·　'+x.mode+' 模式':''}</small></div>
 <div class="mini">${toolset.map(k=>`<span title="${toolname(k)}">${trIcon(k,16)}</span>`).join('')}</div>
 <span class="layoutmark n${n}" title="${n} 个分屏">${'<i></i>'.repeat(n)}</span>
 <time class="truncate">${esc(x.last)}</time>
 <div class="bar">${ib('star:'+x.id,'star',x.star?'取消收藏':'收藏',x.star?'marked':'fav',15)}${ib('wsrow:'+x.id,'ellipsis','更多工作空间操作')}</div></div>`
 }
 return `<div class="launchpage"><div class="content">
 <div class="pageheading"><h1>工作空间</h1><div class="row">${btn('importws','导入','folder-open','edge') }${btn('newws','新建工作空间','plus','primary')}</div></div>
 <div class="wstools"><label class="searchbox">${ic('search',15)}<input placeholder="查找工作空间" aria-label="查找工作空间" data-input="wsfilter"></label>${spacer}${btn('sort',S.sort==='name'?'名称排序':'最近使用','arrow-down-wide-narrow','tight muted','更改排序') }${ib('savews','save','保存当前窗口')}</div>
 <div class="wslist">${[true,false].map(f=>order.some(x=>x.star===f)?`<section class="wsbucket"><header>${ic(f?'star':'history',15)}${f?'已收藏':'最近使用'} <span class="faint">${order.filter(x=>x.star===f).length}</span></header>${order.filter(x=>x.star===f).map(entry).join('')}</section>`:'').join('')}</div>
 <div class="empty" id="noresult" ${order.length?'hidden':''}>${ic('folder-search',25)}没有匹配的工作空间</div>
 <div class="workspacefoot">${btn('newwin','新建临时窗口','app-window','tight muted') }${btn('wslist','打开工作空间','folder-open','tight muted') }${ws(w)?btn('restore','恢复固定布局','rotate-ccw','tight muted'):''}</div>
 </div></div>`
}
function wsRowMenu(id,el){let x=S.workspaces.find(x=>x.id===id);pop(el,[['load:'+id,'打开工作空间','folder-open'],['star:'+id,x.star?'取消收藏':'收藏','star'],['editws:'+id,'名称、图标和颜色','pencil'],['exportws:'+id,'导出布局','download'],'-', ['deletews:'+id,'删除工作空间','trash-2',null,'red']])}
function wsList(){
 modal('打开工作空间',`<div class="tree">${S.workspaces.map(x=>treeRow('load:'+x.id,sig(x.ico,x.color),x.name,false,'<small class="push">'+esc(S.windows.some(w=>w.wid===x.id)?'已打开':x.last)+'</small>','toolrow')).join('')||'暂无工作空间'}</div>`,btn('importws','导入','folder-open','edge')+btn('newws','新建工作空间','plus','primary'))
}
function colorPicker(c){return `<div class="field"><span>标识颜色</span><div class="row wrap">${colors.map(col=>`<label class="swatch" style="--c:${col}"><input type="radio" name="color" value="${col}" ${col===c?'checked':''} aria-label="${col}">${ic('check',14)}</label>`).join('')}</div></div>`}
function wsDialog(action,id){
 const x=S.workspaces.find(x=>x.id===id),y=ws()
 modal(x?'编辑工作空间':action==='newws'?'新建工作空间':'保存工作空间',`<div class="stack">
 ${field('名称','name',x?.name||(action==='saveas'&&y?y.name+' 副本':''),'text','例如　订单服务 · 开发').replace('<input ','<input required autofocus ')}
 <div class="field"><span>工作空间图标</span><div class="row wrap">${wsIcons.map((icon,i)=>`<label class="iconpick"><input type="radio" name="ico" value="${icon}" ${icon===(x?.ico||wsIcons[0])?'checked':''} aria-label="${icon}">${ic(icon,19)}</label>`).join('')}</div></div>
 ${colorPicker(x?.color||colors[0])}<label class="row"><input type="checkbox" name="star" ${x?.star?'checked':''}>收藏此工作空间</label>
 ${!x?hint(action==='newws'?'以空白布局开始，已打开的工作会留在原窗口。':'保存当前标签与分屏布局。后续工作现场会单独自动记录。'):''}</div>`,foot(x?'保存':action==='newws'?'创建并打开':'保存'),475,'workspace:'+action+':'+(id||''))
}
function wsSubmit(action,id,f){
 const old=S.workspaces.find(x=>x.id===id),name=f.name.trim()
 if(!name||S.workspaces.some(x=>x.name===name&&x!==old))return toast('请输入尚未使用的工作空间名称')
 const data={name,ico:f.ico,color:f.color,star:!!f.star}
 dismiss()
 if(old){Object.assign(old,data);return render()}
 let x=layout(name,f.color,f.ico,[],[],!!f.star,now()),curr=win()
 S.workspaces.unshift(x)
 if(action!=='newws'){
  save();let snaps=cp(siblings(curr));if(curr.previewMix)x.mix=cp(curr.previewMix);snaps.forEach(o=>{o.wid=x.id;delete o.previewMix;delete o.sample;delete o.sampleLabel});x.live=cp(snaps);x.fixed=cp(snaps)
  if(ws(curr)){x.mix=cp(ws(curr).mix);x.mode=ws(curr).mode}
  if(!curr.wid){S.tasks.filter(t=>t.wid===rootId(curr)).forEach(t=>t.wid=x.id);siblings(curr).forEach(o=>{o.wid=x.id;delete o.previewMix;delete o.sample;delete o.sampleLabel});render();return toast('当前窗口已保存为 '+name)}
 }
 loadWS(x.id)
}
function newWindow(w,small=true){
 const z=S.scale/100,width=innerWidth/z,height=innerHeight/z
 w.floating=small;w.width=Math.round(width*.81);w.height=Math.round(height*.82);w.x=Math.round((width-w.width)*.6);w.y=Math.round((height-w.height)*.48)
 w.mini=false;S.windows.push(w);return w
}
function cleanScene(scene,wid,firstDemo=false){
 const map={}
 const wins=cp(scene).map(w=>{
 w.wid=wid;w.id=uid();w.mini=false
 w.tabs=w.tabs.filter(t=>!t.private)
 w.tabs.forEach(t=>{t.control='';t.busy=false;if(!firstDemo&&(t.kind==='term'||t.kind==='local')){t.log=[];t.agent=false;t.restored=true}
 if(t.txn||t.staged?.length){t.txn=false;t.staged=[]}delete t.historyDraft
 const id=t.id;t.id=uid();map[id]=t.id})
 w.lastActive=map[w.lastActive]||''
 if(w.parked)w.parked.ids=w.parked.ids.map(id=>map[id]).filter(Boolean);w.panes=w.panes.map(id=>map[id]).filter(Boolean);w.active=map[w.active]||w.panes[0]||'';w.maxPane=map[w.maxPane]||''
 if(w.tool!=='home'&&!S.installed[w.tool]&&!w.active)w.tool='home'
 return w
 })
 return wins
}
function loadWS(id,force=false){
 const x=S.workspaces.find(x=>x.id===id);if(!x)return
 dismiss();let old=win(),found=S.windows.find(w=>w.wid===id&&!w.child)
 if(found&&!force){
  bring(found)
  if(!found.active&&found.tabs.length)activate((tid(found.lastActive,found)||found.tabs[0]).id,found,true,true)
  return render()
 }
 const replace=old&&!old.wid&&!old.tabs.length&&!old.child&&!localTasks(old).some(running)&&!old.mini
 if(force)S.windows=S.windows.filter(w=>w.wid!==id)
 else if(replace)S.windows=S.windows.filter(w=>w!==old)
 const scene=cleanScene(force?x.fixed:x.live,id,!!x.demo&&!force);x.demo=false
 const main=scene.find(w=>!w.child)||scene[0];main.child=false
 const small=force?!!old?.floating:!replace&&S.windows.length>0
 if(!main.active&&main.tool==='home'&&main.tabs.length)activate((tid(main.lastActive,main)||main.tabs[0]).id,main,true,true)
 newWindow(main,small);scene.filter(w=>w!==main).forEach(w=>newWindow(w))
 x.last=now();S.workspaces=[x,...S.workspaces.filter(y=>y!==x)];render()
 if(small)toast('已在新窗口打开 · '+x.name)
}
function saveWS(){
 const x=ws();if(!x)return wsDialog('savews')
 save();x.fixed=cp(x.live);x.last=now();render();toast('已保存固定布局 · '+x.name)
}
function stopScene(w){localTasks(w).filter(running).forEach(t=>t.state='已停止')}
function closeWindow(w,home=false){
 const children=siblings(w),all=!w.child||home
 const close=()=>{
 save()
 if(all){stopScene(w);S.windows=S.windows.filter(o=>!children.includes(o))}
 else{const main=children.find(o=>!o.child);w.tabs.slice().forEach(t=>moveTab(w,main,t.id,true));S.windows=S.windows.filter(o=>o!==w);bring(main)}
 if(home)newWindow(blankWin(),S.windows.length>0)
 render()
 }
 if(!all)return close()
 if(w.wid||w.tabs.length||localTasks(w).some(running))ask(home?'关闭工作空间':'关闭窗口',w.wid?'自动记录当前布局。附属窗口将一并关闭，进行中的模拟任务将停止。重新打开时不会重放命令或恢复事务。':'临时窗口中的标签及未保存内容将关闭，模拟任务将停止。',close,'关闭')
 else close()
}
function windowsMenu(el){
 pop(el,['当前窗口列表',...S.windows.map(w=>['window:'+w.id,(ws(w)?.name||w.sampleLabel||'临时窗口')+(w.child?' · 附属窗口':''),w.child?'panels-top-left':'app-window',w.mini?'已最小化':w===win()?'当前':w.tabs.length+' 个标签']),'-',['newwin','新建临时窗口','plus'],['wslist','打开工作空间','folder-open'],['tool:home','返回主页','layers']])
}
function moveTab(from,to,id,silent=false){
 if(!from||!to||rootId(from)!==rootId(to))return
 const t=tid(id,from);if(!t||from===to)return
 from.tabs=from.tabs.filter(x=>x!==t);from.panes=from.panes.filter(x=>x!==id)
 if(from.active===id){from.active=from.panes.at(-1)||'';if(!from.active&&visibleTabs(from).length)activate(visibleTabs(from)[0].id,from,false,true)}
 from.maxPane='';let g=from.groups.find(g=>g.id===t.group);if(g&&!to.groups.some(a=>a.id===g.id))to.groups.push(cp(g))
 to.tabs.push(t);activate(id,to,true,true);if(!silent){bring(to);render()}
}
function detach(w,id){
 const n=blankWin(w.wid,w.tool);n.previewMix=w.previewMix?cp(w.previewMix):null;n.child=true;n.owner=rootId(w);n.side[n.tool]=false
 newWindow(n);moveTab(w,n,id)
}
function exportWS(id){
 save();const x=S.workspaces.find(x=>x.id===id);if(!x)return
 const windows=x.live.slice().sort((a,b)=>Number(!!a.child)-Number(!!b.child)).map(w=>({tool:w.tool,tabs:w.tabs.filter(t=>!t.private).map(t=>({id:t.id,kind:t.kind,tool:t.tool,title:t.title,profile:profile(t.rid)?.name,file:t.file,page:t.page?.split('?')[0],table:t.table,pinned:t.pinned,group:t.group})),groups:w.groups.map(g=>({...g})),panes:w.active?w.panes:w.parked?.ids||[],active:w.active||w.lastActive,horizontal:w.horizontal,ratio:w.ratio,child:w.child}))
 download('workspace-'+id+'.json',JSON.stringify({format:workspaceFormat,name:x.name,color:x.color,ico:x.ico,mix:x.mix,mode:x.mode,windows},null,2),'application/json');toast('布局已导出，不包含文档正文、登录状态及授权')
}
function importWS(data){
 if(![workspaceFormat,'Rainbow-UI-1','AIO-UI-1'].includes(data.format)||!data.windows?.length)throw Error()
 const x=layout(String(data.name||'导入工作空间').slice(0,80)+' · 导入',colors.includes(data.color)?data.color:colors[0],wsIcons.includes(data.ico)?data.ico:wsIcons[0],[],[],false,now())
 x.mix=data.mix?Object.fromEntries(tools.map(t=>[t,[1,2].includes(data.mix[t])?data.mix[t]:0])):null;x.mode=['A','B'].includes(data.mode)?data.mode:''
 x.live=data.windows.slice(0,8).map((y,i)=>{
  const w=blankWin(x.id,tools.includes(y.tool)?y.tool:'home'),ids=new Map(),groups=new Map()
  w.child=!!i;w.horizontal=!!y.horizontal;w.ratio=Math.min(80,Math.max(20,Number(y.ratio)||50))
  for(const raw of (y.groups||[]).slice(0,20)){let g={id:uid(),name:String(raw.name),color:colors.includes(raw.color)?raw.color:colors[0],fold:!!raw.fold};groups.set(raw.id,g.id);w.groups.push(g)}
  for(const v of y.tabs.slice(0,60)){
   if(!({ssh:['term','local','sftp','ports'],edit:['doc'],db:['sql','table','design'],web:['web']})[v.tool]?.includes?.(v.kind))continue
   const f=String(v.file||'未命名'),t=tab(v.tool,v.kind,String(v.title||'标签页'),{group:groups.get(v.group),pinned:!!v.pinned})
   if(['term','sftp','sql','table','design'].includes(v.kind))t.rid=S.profiles.find(p=>p.tool===v.tool&&p.name===v.profile)?.id||'unknown'
   if(t.tool==='edit')Object.assign(t,{file:f,body:Object.hasOwn(S.files,f)?S.files[f]:'',original:Object.hasOwn(S.files,f)?S.files[f]:''})
   if(t.tool==='web'){t.page=String(v.page||'portal.example');t.history=[t.page];t.index=0}
   if(t.tool==='db'){t.table=Object.hasOwn(S.schema,v.table)?v.table:'orders';t.sql=sqlSample;if(t.kind==='design')t.fields=S.schema[t.table].map((name,i)=>({name,type:i?'VARCHAR':'INTEGER',nullable:!!i}))}
   ids.set(v.id,t.id);w.tabs.push(t)
  }
  w.panes=y.panes.map(p=>ids.get(p)).filter(Boolean).slice(0,4);w.active=ids.get(y.active)||w.panes[0]||'';if(w.active&&!w.panes.includes(w.active))w.panes=[w.active];if(w.active&&w.tool==='home')w.tool=tid(w.active,w).tool;return w
 })
 x.fixed=cp(x.live);S.workspaces.unshift(x);loadWS(x.id)
}
