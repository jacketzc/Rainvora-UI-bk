// Shell owns chrome and placement. Tools own the contents of each pane.
const rails={home:[['list','layout-grid','工作空间'],['center','blocks','工具中心']],ssh:[['connect','server','连接'],['sftp','arrow-down-up','文件传输'],['ports','network','端口映射'],['local','square-terminal','本地 Shell']],edit:[['files','files','文件'],['find','search','查找替换'],['diff','git-compare-arrows','文件比较']],web:[['book','bookmark','书签'],['history','history','历史记录'],['down','download','下载'],['ext','puzzle','扩展管理']],db:[['objects','database','对象'],['sql','square-plus','新建查询'],['queries','scroll-text','已保存的查询'],['history','history','查询历史']]}
const section=w=>w.sections[w.tool]||rails[w.tool][0][0]
const showSide=w=>w.side[w.tool]??(innerWidth>540&&w.tool!=='web'&&!(w.floating&&w.width<690))
function railView(w){
 let tool=w.tool
 return `<div class="rail"><button class="logo" data-a="launcher" aria-expanded="false" aria-label="${toolname(tool)} · 切换工具" title="${toolname(tool)} · 切换工具">${trIcon(tool,31)}</button>
 ${rails[tool].filter(([k])=>k!=='ext'||S.edition==='full').map(([k,i,l])=>ib('rail:'+k,i,l,section(w)===k&&(tool==='home'||showSide(w))?'sel':'',18)).join('')}
 ${spacer}${ib('settings:'+ (tool==='home'?'general':tool),'settings',tool==='home'?'全局设置':toolname(tool)+'设置','',18)}</div>`
}
function launcher(anchor){
 anchor.setAttribute('aria-expanded','true')
 let w=win();const link=(t)=>`<button class="menuitem ${w.tool===t?'sel':''}" data-a="tool:${t}">${tsig(t)}<span><b>${toolname(t)}</b>${t==='home'?'<small>'+esc(ws()?.name||'工作空间主页')+'</small>':''}</span>${spacer}${w.tool===t?ic('check',15):''}</button>`
 pop(anchor,link('home')+'<hr>'+tools.filter(t=>S.installed[t]).map(link).join('')+menuHTML(['-',['savews','保存工作空间','save'],['wslist','打开工作空间','folder-open'],'-',['center','工具中心','blocks'],['settings:general','全局设置','settings']]),'popover launch')
}
function workspaceMenu(w){
 return [ws(w)?.name||'临时窗口',['savews','保存工作空间','save','Ctrl ⇧ S'],['saveas','另存为工作空间','copy'],w.wid&&['restore','恢复已保存布局','rotate-ccw'],'-',['newws','新建工作空间','folder-plus'],['wslist','打开工作空间','folder-open'],['importws','导入工作空间','upload'],w.wid&&['exportws:'+w.wid,'导出工作空间','download'],w.wid&&['settings:workspace','工作空间设置','settings'],'-', ['windows','切换窗口','panels-top-left'],w.wid&&['closews','关闭工作空间','x']]
}
function createEntries(w){
 return [...(S.installed.ssh?[['profile:ssh','新建 SSH 连接','server'],['local','本地 Shell','square-terminal'],['sftp','文件传输','arrow-down-up'],['ports','端口映射','network']]:[]),S.installed.web&&['new:web','新建网页','globe'],S.installed.edit&&['new:edit','新建文本文件','file-plus'],S.installed.edit&&['openfile','打开文件','folder-open'],S.installed.db&&['new:db','新建 SQL 查询','database'],S.installed.db&&['profile:db','新建数据库连接','unplug'],'-',['center','工具中心','blocks']]
}
function mainMenu(k,el){
 const w=win(),t=active(w)
 const lists={
 file:[...createEntries(w),'-',['newwin','新建窗口','app-window'],t&&['close:'+t.id,'关闭标签页','x'],['closewindow','关闭窗口','log-out']],
 edit:[['copyselection','复制选中内容','copy'],S.installed.edit&&['openfile','打开文件','folder-open'],t?.kind==='doc'&&['find','查找与替换','search','Ctrl F'],t?.kind==='doc'&&['docsave','保存文件','save','Ctrl S'],['settings:'+w.tool,'当前工具设置','settings']],
 view:[['side',showSide(w)?'隐藏侧边栏':'显示侧边栏','panel-left','Ctrl B'],['theme','切换深浅主题','sun-moon'],['scale:up','放大','zoom-in'],['scale:down','缩小','zoom-out'],['scale:reset','实际大小','scan'],w.panes.length>1&&['unsplit','结束分屏','square'],['tabs','所有标签','panels-top-left'],['windows','窗口列表','app-window']],
 tools:[...tools.filter(t=>S.installed[t]).map(t=>['tool:'+t,toolname(t)]),'-',['tasks','后台任务','list-checks'],['center','工具中心','blocks'],['settings:general','全局设置','settings']],
 help:[['review','第七批 · 联合评审','clipboard-check','F1'],['shortcuts','快捷键与操作说明','keyboard'],['first','首次安装体验','package-open'],['checkall','检查更新','refresh-cw'],['about','关于 '+appName,'info']],
 workspace:workspaceMenu(w),
 ssh:[['local','本地 Shell','terminal'],['profile:ssh','新建连接','plus'],['sftp','文件传输','arrow-down-up'],['ports','端口映射','network'],['profiles','连接导入与导出','folder-sync']],
 web:[['new:web','新建网页','globe'],['incognito','新建无痕网页','hat-glasses'],['rail:book','书签','bookmark'],['rail:history','历史记录','history'],['webdev','开发者工具','code'],S.edition==='full'&&['extensions','扩展管理','puzzle']],
 edittool:[['new:edit','新建文档','file-plus'],['openfile','打开文件','folder-open'],['openfolder','打开文件夹','folder'],['find','查找和替换','search'],['compare','文件比较','git-compare-arrows']],
 db:[['profile:db','新建连接','database'],['new:db','新建 SQL 查询','square-plus'],['design','设计表','table-properties'],['dbimport','导入数据','upload'],['dbexport','导出数据','download']]
 }
 pop(el,lists[k]||lists.tools)
}
function titlebar(w){
 const x=ws(w),tool=w.tool
 const homeTitle=!x&&!w.sampleLabel&&tool==='home'&&!w.child
 return `<header class="titlebar"><nav>${[['file','文件'],...(tool==='home'?[['workspace','工作空间']]:[['edit','编辑']]),['view','视图'],...(tool==='home'?[]:[[tool==='edit'?'edittool':tool,toolname(tool)]]),['tools','工具'],['help','帮助']].map(([k,l])=>btn('menu:'+k,l)).join('')}</nav>
 <button class="ws-title" data-a="wsmenu" title="工作空间操作">${x?`<span style="color:${x.color}">${ic(x.ico,15)}</span>`:homeTitle?'':trIcon(tool)}<span class="truncate${homeTitle?' rv-wordmark':''}">${esc(x?.name||w.sampleLabel||toolname(tool))}${w.child?' · 附属窗口':''}</span>${ic('chevron-down',13)}</button>
 <div class="bar actions">${btn('review','联合评审','clipboard-check','review','第七批联合评审 · F1') }${ib('scenes','layout-grid','全部页面入口','',15)}${ib('theme',document.documentElement.dataset.theme==='dark'?'sun':'moon','切换深浅主题','',15)}${sep}${ib('mini','minus','最小化','',15)}${ib('maxwin',w.floating?'square':'copy',w.floating?'最大化':'还原窗口','',13)}${ib('closewindow','x','关闭窗口','x',16)}</div></header>`
}
function treeRow(a,i,l,on=false,extra='',cl='',attr=''){
 return `<button type="button" data-a="${a}" class="${on?'sel':''} ${cl}" ${attr} title="${esc(l)}">${typeof i==='string'&&i.startsWith('<')?i:ic(i,16)}<span class="truncate">${esc(l)}</span>${extra}</button>`
}
function sideHead(title,acts=''){return `<div class="sidehead"><b>${title}</b>${acts}</div>`}
function filterInput(label){return `<div class="search">${ic('search',15)}<input data-input="filter" aria-label="${label}" placeholder="${label}" spellcheck="false"></div>`}
function sideView(w){
 if(!showSide(w))return ''
 if(w.tool!=='home'&&!S.installed[w.tool])return ''
 const part={home:homeSide,ssh:sshSide,web:webSide,edit:editSide,db:dbSide}[w.tool](w)
 return `<aside class="side" style="--sw:${w.widths[w.tool]|| (w.tool==='home'?219:236)}px">${part}<div class="resize" data-resize="side" title="拖动调整宽度"></div></aside>`
}
function tabIcon(t,n=15){return `<span style="color:${tabColors[t.tool]};display:inline-flex">${ic(t.private?'hat-glasses':names[t.kind],n)}</span>`}
function tabbar(w){
 let seen=[]
 let items=visibleTabs(w).map(t=>{
 let g=w.groups.find(g=>g.id===t.group),label=''
 if(g&&!seen.includes(g.id)){seen.push(g.id);label=`<button class="tabgroup" data-a="foldgroup:${g.id}" data-group="${g.id}" style="--grp:${g.color}" title="折叠或展开 · 右键管理">${ic(g.fold?'chevron-right':'chevron-down',13)}<span class="truncate">${esc(g.name)}</span>${g.fold?' · '+visibleTabs(w).filter(tt=>tt.group===g.id).length:''}</button>`}
 if(g?.fold)return label
 return label+`<div role="button" tabindex="0" class="tab ${t.id===w.active?'current':w.panes.includes(t.id)?'companion':''} ${t.pinned?'pinned':''} ${g?'grouped':''}" draggable="true" data-a="tab:${t.id}" data-tab="${t.id}" style="--grp:${g?.color||'transparent'}" title="${esc(t.title)} · 右键管理标签">${tabIcon(t)}${t.pinned?ic('pin',12):`<span class="grow truncate">${esc(t.title)}</span>`}${t.control?ic('bot',14):t.mute?ic('volume-x',13):t.sleep?ic('moon',13):''}${t.dirty?'<span class="dot amber"></span>':''}${!t.pinned?ib('close:'+t.id,'x','关闭 '+t.title,'closebtn',13):''}</div>`
 }).join('')
 return `<div class="tabstrip">${ib('tool:'+w.tool,'house',toolname(w.tool)+'主页','homekey '+(!w.active?'sel':''),15)}<div class="tabs">${items}</div>${ib('tabs','chevron-down','所有标签') }${sep}${ib('tabmore','ellipsis','标签与分屏') }${ib('new:'+w.tool,'plus','新建标签页') }${ib('plus','chevron-down','选择新建类型','compact',13)}</div>`
}
function paneContent(t,w){
 if(!S.installed[t.tool])return empty('package-open','尚未安装'+toolname(t.tool),'此标签位置已保留，可以随时重新安装。',btn('install:'+t.tool,'安装工具','download','primary')+btn('close:'+t.id,'关闭标签','','edge'))
 if(t.rid&&!profile(t.rid))return empty('unplug','连接尚未关联','选择已保存的本机连接后即可继续。',btn('remap:'+t.id,'关联连接','link','primary'))
 return ({ssh:sshContent,web:webContent,db:dbContent,edit:editContent}[t.tool])(t,w)
}
function bodyView(w){
 if(w.tool==='home')return w.home==='center'?centerPage(w):homePage(w)
 let panes=(w.maxPane?[w.maxPane]:w.panes).map(id=>tid(id,w)).filter(Boolean)
 const mult=w.panes.length>1
 return tabbar(w)+(panes.length?`<div class="panes n${panes.length} ${w.horizontal?'horizontal':''}" style="--part:${w.ratio||50}%">
 ${panes.map(t=>`<section class="pane ${t.id===w.active&&mult?'focus':''}" data-pane="${t.id}">
 ${mult?`<div class="phead">${tabIcon(t,14)}<span class="grow truncate">${esc(t.title)}</span>${ib('maxpane:'+t.id,w.maxPane?'minimize':'maximize',w.maxPane?'恢复分屏':'最大化分屏','',14)}${ib('unpane:'+t.id,'x','移出分屏并保留标签','',14)}</div>`:''}
 ${t.control?`<div class="toptools blue">${ic('bot')}<span class="grow">Agent 正在操作 · ${esc(t.control)}</span>${btn('takefront:'+t.id,'接管','','edge')}</div>`:''}
 ${paneContent(t,w)}</section>`).join('')}${panes.length>1?'<div class="pdivider" data-resize="split"></div>':''}</div>`:`<div class="plain col">${toolHome(w)}</div>`)
}
function statusbar(w){
 const t=active(w),tasks=localTasks(w).filter(running).length
 const status=t?(t.rid?profile(t.rid)?.name+'  /  ':'')+t.title:w.tool==='home'?(w.home==='center'?'工具中心':'工作空间'):toolname(w.tool)+'主页'
 return `<footer class="status"><div class="statleft">${ib('side','panel-left',showSide(w)?'收起侧栏':'展开侧栏','',14)}${t?tabIcon(t,14):trIcon(w.tool,14)}<span>${esc(status)}</span></div>
 ${t?.kind==='doc'?`<button data-a="encoding" class="hide-small">${t.encoding||'UTF-8'}　${t.eol||'LF'}</button><span class="hide-small" data-position>行 1，列 1</span>`:''}
 ${spacer}<span class="hide-small">离线评审 · 模拟数据</span>${w.tool!=='home'?btn('settings:mix',currentMix(w)[w.tool]?'共享栏 '+currentMix(w)[w.tool]+' · '+mode(w):'独立标签栏','panels-top-left','hide-small'):''}
 ${btn('tasks','任务'+(tasks?' '+tasks:''),tasks?'loader-circle':'list-checks',tasks?'blue':'') }${btn('windows','窗口 '+S.windows.length,'app-window') }${btn('scale:reset',S.scale+'%','','hide-small','还原缩放')}</footer>`
}
function drawWindow(w,i){
 let pos=w.floating?`left:${w.x}px;top:${w.y}px;width:${w.width}px;height:${w.height}px;`:''
 return `<article class="win ${w.floating?'floating':''} ${w!==win()?'dim':''}" style="${pos}z-index:${i+1}" data-wid="${w.id}">
 ${titlebar(w)}<div class="frame">${railView(w)}${sideView(w)}<main class="main">${bodyView(w)}</main></div>${statusbar(w)}</article>`
}
function render(doSave=true){
 closeMenu();style();const prev={}
 const positions=()=>$$('#desktop .tree,#desktop .tabs,#desktop .scroll,#desktop .editinput,#desktop .launchpage')
 function pos(el){return [el.closest('[data-wid]')?.dataset.wid,el.closest('[data-pane]')?.dataset.pane,el.className].join('_')}
 positions().forEach(el=>prev[pos(el)]=[el.scrollLeft,el.scrollTop])
 const wins=S.windows.filter(w=>!w.mini)
 let start=wins.findLastIndex(w=>!w.floating)
 $('#desktop').innerHTML=wins.length?wins.slice(Math.max(start,0)).map(drawWindow).join(''):`<div class="desk-empty">${brandLogo()} ${btn('newwin','打开新窗口','app-window','edge')}</div>`
 $('#tray').innerHTML=!wins.length?S.windows.map(w=>btn('window:'+w.id,ws(w)?.name||'临时窗口','app-window','edge')).join(''):''
 positions().forEach(el=>{let a=prev[pos(el)];if(a){el.scrollLeft=a[0];el.scrollTop=a[1]}})
 $$('.tabs .current').forEach(el=>el.scrollIntoView({block:'nearest',inline:'nearest'}))
 $$('.terminal').forEach(el=>el.scrollTop=el.scrollHeight)
 $$('.editinput').forEach(el=>syncCode(el))
 if(doSave)save()
}
function narrow(w){return (w.floating?w.width:innerWidth*100/S.scale)<=540}
function keepPanes(w){
 if(w.active)w.lastActive=w.active
 if(w.panes.length>1)w.parked={ids:[...w.panes],ratio:w.ratio,horizontal:w.horizontal}
}
function openTool(k,w=win()){
 if(k!=='home'&&!S.installed[k])return install(k)
 keepPanes(w)
 w.tool=k;w.home='list';if(k==='home')w.sections.home='list'
 if(narrow(w))w.side[k]=false
 w.panes=[];w.active='';w.maxPane='';render()
}
function activate(id,w=win(),force=false,silent=false){
 const t=tid(id,w);if(!t)return
 const nextTool=t.tool
 const old=w.tool,keep=old!=='home'&&inMix(w,old,t.tool)
 if(!keep)keepPanes(w)
 if(old==='home'||force||mode(w)==='A'||!keep)w.tool=nextTool
 if(keep&&old!==w.tool&&!narrow(w)){
  w.side[w.tool]=w.side[old]??(old!=='web'&&!(w.floating&&w.width<690))
  w.widths[w.tool]=w.widths[old]||236
 }
 if(narrow(w))w.side[w.tool]=false
 if(!w.active&&w.parked?.ids.includes(id)){
  w.panes=w.parked.ids.filter(q=>tid(q,w)&&inMix(w,t.tool,tid(q,w).tool))
  w.ratio=w.parked.ratio;w.horizontal=w.parked.horizontal;delete w.parked
 }
 if(!w.panes.includes(id)){
  const n=w.panes.indexOf(w.active)
  if(n>=0)w.panes[n]=id;else w.panes=[id]
 }
 w.panes=w.panes.filter(k=>tid(k,w)&&inMix(w,tid(k,w).tool,t.tool))
 w.active=id;if(w.maxPane)w.maxPane=id
 const g=w.groups.find(x=>x.id===t.group);if(g)g.fold=false
 if(!silent)render()
}
function add(t,w=win()){
 if(!S.installed[t.tool])return install(t.tool)
 let current=w.tool
 w.tabs.push(t);activate(t.id,w,current!==t.tool&&!inMix(w,current,t.tool))
 return t
}
function split(id,dir,w=win()){
 let t=tid(id,w);if(!t)return
 if(!w.active)return activate(id,w)
 if(!inMix(w,w.tool,t.tool))return toast('请先在设置中将两个工具放入同一个共享栏')
 if(!w.panes.includes(id)&&w.panes.length>=4)return toast('当前窗口最多预览四个分屏')
 if(id===w.active&&w.panes.length===1){let dup=duplicate(t);if(!dup)return;w.tabs.push(dup);id=dup.id}
 w.panes=w.panes.filter(k=>k!==id)
 w.horizontal=['up','down'].includes(dir)
 if(['left','up'].includes(dir))w.panes.unshift(id);else w.panes.push(id)
 w.maxPane='';activate(id,w)
}
function duplicate(t){
 const dup=cp(t);dup.id=uid();dup.control='';dup.pinned=false;delete dup.pending;delete dup.txn
 delete dup.staged;dup.busy=false;if(dup.kind==='term'||dup.kind==='local')dup.log=[]
 return dup
}
function closeTabs(ids,w=win(),ok=false){
 let all=w.tabs.filter(t=>ids.includes(t.id))
 if(!ok&&all.some(t=>t.dirty||t.control||t.txn||t.staged?.length))return ask('关闭前确认','选中的标签含未保存的编辑、事务或前台任务。关闭会丢弃更改并停止相关前台操作。',()=>closeTabs(ids,w,true),'放弃并关闭',true)
 for(let t of all){endFront(t);if(t.kind==='local')releaseAgent(t)}
 w.tabs=w.tabs.filter(t=>!ids.includes(t.id));w.panes=w.panes.filter(i=>!ids.includes(i))
 if(ids.includes(w.maxPane))w.maxPane=''
 if(ids.includes(w.active)){
  w.active='';let next=w.panes.at(-1)||visibleTabs(w).at(-1)?.id
  if(next)activate(next,w,false,true)
 }
 if(!S.installed[w.tool]&&!w.active)w.tool='home'
 render()
}
function tabMenu(id,anchor){
 const w=win(),t=tid(id);if(!t)return pop(anchor,createEntries(w))
 const other=w.panes.find(i=>i!==id)||visibleTabs(w).find(x=>x.id!==id)?.id
 pop(anchor,[t.title,['pin:'+id,t.pinned?'取消固定':'固定标签','pin'],['duplicate:'+id,'复制标签','copy'],['rename:'+id,'重命名标签','pencil'],['group:'+id,'加入分组…','folder-plus'],t.group&&['ungroup:'+id,'移出分组','folder-minus'],'-',
 ['split:'+id+':right','向右分屏','columns-2'],['split:'+id+':down','向下分屏','rows-2'],w.panes.length>1&&['unsplit','结束分屏','square'],
 ['detach:'+id,'移到附属窗口','external-link'],siblings().length>1&&['move:'+id,'移到同一工作空间窗口…','panels-top-left'],
 t.kind!=='local'&&['send:'+id,'发送给 Agent…','bot'],'-', ['close:'+id,'关闭标签','x'],['others:'+id,'关闭其他未固定标签','circle-x']])
}
function chooseGroup(id){
 const w=win()
 modal('标签分组',`<div class="stack">${select('选择分组','group',opt([['','新建分组'],...w.groups.map(g=>[g.id,g.name])],''))}${field('新分组名称','name','开发环境')}${colorPicker(colors[0])}</div>`,foot('加入分组'),390,'group:'+id)
}
function showTabs(el){const w=win();pop(el,['当前窗口',...w.tabs.map(t=>['tab:'+t.id,t.title,names[t.kind],t.id===w.active?'当前':toolname(t.tool)]),'-',['settings:mix','标签共享与切换','settings']])}
function groupEdit(id,el){pop(el,[['foldgroup:'+id,'展开或折叠','chevrons-up-down'],['renamegroup:'+id,'重命名分组','pencil'],['rmgroup:'+id,'解散分组','folder-minus']])}
function toolHome(w){
 const k=w.tool
 let acts={ssh:[['profile:ssh','新建连接','plus'],['local','本地 Shell','terminal'],['sftp','文件传输','folder-sync'],['ports','端口映射','network']],web:[['new:web','新建网页','plus'],['rail:book','书签','bookmark'],['rail:history','历史记录','history']],edit:[['new:edit','新建文件','file-plus'],['openfile','打开文件','folder-open'],['openfolder','打开文件夹','folder']],db:[['profile:db','新建连接','plus'],['new:db','新建查询','square-plus'],['design','设计表','table-2']]}[k]
 let rows=k==='web'?S.web.book.map((u,i)=>['book:'+i,pageName(u),u]):k==='edit'?Object.keys(S.files).map((f,i)=>['file:'+i,f,'项目文件']):S.profiles.filter(x=>x.tool===k).map(x=>['connect:'+x.id,x.name,x.engine||x.host])
 return `<div class="toolhome"><div class="row gap">${tsig(k,true)}<div><h1>${toolname(k)}</h1><small>${purposes[k]}</small></div></div><div class="quick">${acts.map(r=>btn(...r)).join('')}</div>
 <div class="section" style="margin-left:0">${k==='web'?'常用书签':k==='edit'?'项目文件':'已保存连接'}</div>
 ${rows.slice(0,8).map(([a,l,d])=>`<button class="recent" data-a="${a}">${trIcon(k)}<span class="truncate">${esc(l)}</span><small>${esc(d)}</small></button>`).join('')}</div>`
}
