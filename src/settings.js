// Installed tools and shared preferences
function goCenter(){dismiss();const w=win();keepPanes(w);w.home='center';w.sections.home='center';w.tool='home';w.active='';w.panes=[];w.maxPane='';if(narrow(w))w.side.home=false;render()}
function usage(k){return S.windows.reduce((n,w)=>n+w.tabs.filter(t=>t.tool===k).length,0)+S.tasks.filter(t=>t.tool===k&&running(t)).length}
function firstInstall(){
 modal('选择需要的工具',`<p class="muted">可以只使用工作空间，稍后再从工具中心添加。</p><div class="setup">
 ${tools.map(k=>`<label class="item">${tsig(k,true)}<span class="col grow"><b>${toolname(k)}</b><small>${purposes[k]}</small></span><input name="${k}" type="checkbox" ${k==='ssh'?'checked':''}></label>${k==='web'?'<div id="versions" hidden>'+select('浏览器版本','edition',opt([['lite','轻量版'],['full','完整版 · 含扩展']],'lite'))+'</div>':''}`).join('')}</div>
 ${hint('只改变评审项目中的工具状态。已打开的工作现场会记录，其他窗口将收起。')}</div>`,foot('应用选择'),510,'first')
}
function centerPage(){
 const card=k=>{
 let on=S.installed[k],used=usage(k)
 return `<div class="item installitem">${tsig(k,true)}<div class="grow"><div class="row"><b>${toolname(k)}</b>${k==='web'&&on?'<span class="pill">'+(S.edition==='lite'?'轻量版':'完整版')+'</span>':''}${on?'<small>v'+S.versions[k]+'</small>':''}</div><small>${purposes[k]}</small></div>
 ${on?`<span class="${used?'green':'muted'} small usage">${used?'使用中':'未运行'}</span>${btn('tool:'+k,'打开','','edge') }${ib('installmenu:'+k,'ellipsis','管理'+toolname(k))}`:btn('install:'+k,'安装','download','edge')}</div>`}
 return `<div class="launchpage"><div class="content"><div class="pageheading"><h1>工具中心</h1>${btn('checkall','检查更新','refresh-cw','edge')}</div>
 ${[true,false].map(on=>tools.some(k=>S.installed[k]===on)?`<div class="sectionhead">${on?'已安装':'可安装'}</div>${tools.filter(k=>S.installed[k]===on).map(card).join('')}`:'').join('')}
 <div class="sectionhead">主程序</div><div class="item"><span class="sigil big brand">${mark('home',29)}</span><div class="grow"><b>${appName}</b><br><small>v${S.versions.app}　·　工作空间与窗口管理</small></div>${btn('first','体验首次安装','package-open','edge')}</div>
 <p class="section small">本页模拟安装、停止与更新，未下载任何系统组件。</p></div></div>`
}
function installMenu(k,el){
 pop(el,[toolname(k),['settings:'+k,'工具设置','settings'],k==='web'&&['version','切换浏览器版本','arrow-left-right'],['update:'+k,'检查更新','refresh-cw'],['shortcut:'+k,'系统关联与快捷方式','app-window'],'-',['uninstall:'+k,'卸载工具','trash-2',null,'red']])
}
function install(k,switching=false){
 if(k==='web'){
 modal(switching?'更换浏览器版本':'添加浏览器',`<div class="stack">${[['lite','轻量版','日常网页、书签、历史与下载','feather'],['full','完整版','额外提供扩展管理和页面扩展入口','globe']].map(([val,l,d,i])=>`<label class="item choice">${sig(i,'var(--acc)',true)}<span class="col grow"><b>${l}</b><small>${d}</small></span><input type="radio" name="edition" value="${val}" ${S.edition===val?'checked':''}></label>`).join('')}
 ${hint('两个版本任选一个。示例书签和普通网页登录状态全局共享，切换到轻量版时不加载扩展。')}</div>`,foot(switching?'更换版本':'安装'),470,'version')
 }else ask('安装'+toolname(k),purposes[k]+'。将在所有工作空间中可用。',()=>{S.installed[k]=true;render();toast('已模拟安装'+toolname(k))},'安装')
}
function uninstall(k){
 if(usage(k))return modal('工具正在使用',`<p>请先关闭使用${toolname(k)}的标签和后台任务。保存的工作空间布局会保留相应的恢复位置。</p>`,btn('dismiss','稍后处理','','edge')+btn('windows','查看窗口','','primary'))
 modal('卸载'+toolname(k),`<div class="stack"><div>所有工作空间都会移除此工具，默认保留示例数据。</div><label class="row"><input type="checkbox" name="clean">同时清除这个工具的专属示例数据</label></div>`,foot('卸载'),430,'uninstall:'+k)
}
function shortcut(k){
 const type={web:'系统默认浏览器',db:'.db、.sqlite、.sql',ssh:'在此处打开终端',edit:'.txt、.json、.log'}[k]
 modal('快捷方式与关联 · '+toolname(k),line('独立启动','直接进入工具主页',toggle('shortcut:'+k,S.shortcuts[k],'独立启动'))+line('系统关联',type,toggle('shortcut:file'+k,S.shortcuts['file'+k],'系统关联'))+hint('仅预览设置，不会修改系统快捷方式或文件关联。'),btn('dismiss','完成','','primary'))
}
function updates(k){
 let keys=k?[k]:['app',...tools.filter(t=>S.installed[t])]
 const names={app:appName,...Object.fromEntries(tools.map(t=>[t,toolname(t)]))}
 modal('检查更新',hint('下列版本用于模拟独立更新与延迟更新。')+keys.map(t=>line(names[t],'v'+S.versions[t],S.versions[t].endsWith('.1')?'<span class="green">已是最新</span>':btn('updateone:'+t,usage(t)?'延迟更新':'更新','download','edge'))).join(''),btn('dismiss','关闭','','edge')+btn('updateall','更新全部','','primary'))
}
function updateTool(k){if(usage(k)){(S.later??={})[k]=true}else S.versions[k]=S.versions[k].split('.').slice(0,2).join('.')+'.1'}
function mixSettings(work){
 const x=ws(),mix=work?x.mix||S.mix:win().previewMix||S.mix
 return `<h2>标签共享与切换</h2>${!work&&win().previewMix?hint('临时评审场景使用独立的示例分组。此处分组更改只影响本场景。'):''}
 ${work?line('独立设置','关闭后继承全局规则',toggle('ownmix',!!x.mix,'独立设置')):''}
 <div class="mixgrid" ${work&&!x.mix?'inert style="opacity:.55"':''}>
 ${tools.map(k=>line(toolname(k),purposes[k].split('、')[0],choose('mix:'+k,gate(flags),mix[k],'标签共享 · '+toolname(k)))).join('')}
 ${line('点击混合标签时','A 跟随标签切换整个工具，B 保留原入口及侧栏。',choose('mode',[['A','A · 跟随标签'],['B','B · 固定入口']],work?x.mode||S.mode:S.mode,'切换模式'))}</div>
 ${hint('同一共享栏内的工具显示相同标签。调整分组不会关闭标签或改变 Agent 的权限。')}
 ${!work&&x?.mix?btn('settings:workspace','当前工作空间有独立设置','arrow-right','link'):''}`
}
function settings(k='general'){
 if(k==='home')k='general'
 if(k==='workspace'&&!ws())return toast('请先创建或打开工作空间')
 if(!['general','mix','workspace'].includes(k)&&!S.installed[k])k='general'
 let cfg=S.settings[k],x=ws(),nav=[['general','常规','settings-2'],['mix','标签栏','panels-top-left'],...(x?[['workspace','工作空间',x.ico]]:[]),...tools.filter(t=>S.installed[t]).map(t=>[t,toolname(t),vs[t][1]])]
 const chooseSet=(l,d,n,data)=>line(l,d,choose('set:'+k+':'+n,data,cfg[n],l))
 const check=(l,d,n)=>line(l,d,toggle('set:'+k+':'+n,cfg[n],l))
 let body=''
 if(k==='general'){
 body=`<h2>常规</h2>${line('外观','所有窗口使用相同主题',segment('appear',[['light','浅色'],['dark','深色'],['system','跟随系统']],S.theme))}
 ${line('界面密度','调整字号与列表行高',segment('density',[['normal','标准'],['dense','紧凑']],S.density))}
 ${line('缩放比例','影响全部工具',choose('scale',[85,90,100,110,125,150].map(n=>[n,n+'%']),S.scale,'缩放比例'))}
 ${line('启动时','下次重新载入时生效',choose('boot',[['home',appName+' 主页'],['restore','恢复上次窗口'],['tool','默认工具']],S.boot,'启动时'))}
 ${S.boot==='tool'?line('默认工具','',choose('defaultTool',tools.filter(k=>S.installed[k]).map(t=>[t,toolname(t)]),S.defaultTool,'默认工具')):''}
 ${line('管理工具','安装、更新及系统关联',btn('center','工具中心','blocks','edge'))}
 ${line('界面语言','本轮提供简体中文界面','简体中文')}
 ${line('演示数据','恢复示例内容，评审笔记保留',btn('reset','恢复初始状态','rotate-ccw','edge'))}`
 }else if(k==='mix')body=mixSettings(false)
 else if(k==='workspace')body=line(x.name,'工作空间名称、图标与颜色',btn('editws:'+x.id,'编辑','pencil','edge'))+mixSettings(true)
 else{
 body=`<h2>${toolname(k)}</h2>`+chooseSet(k==='web'?'页面缩放':'字号','', 'font',k==='web'?[80,90,100,110,125,150].map(n=>[n,n+'%']):[12,13,14,15,16,18,20])
 if(k==='ssh')body+=chooseSet('光标样式','终端输入区域','cursor',['块状','竖线','下划线'])+line('连接管理','保存的连接全局共享',btn('profiles','导入与导出','folder-sync','edge'))
 if(k==='edit')body+=check('自动换行','长行换行显示','wrap')+check('显示行号','代码区左侧','nums')+check('自动保存','仅写入本地示例项目，不自动上传远程文件','autosave')
 if(k==='web')body+=line('浏览器版本',S.edition==='lite'?'轻量版':'完整版',btn('version','更换版本','','edge'))+(S.edition==='full'?line('扩展','仅在浏览器页面生效',btn('extensions','管理扩展','puzzle','edge')):'')+line('示例站点登录',S.web.login?'Alex · 全局共享':'未登录',btn('loginsetting',S.web.login?'退出登录':'模拟登录','','edge'))+line('历史记录',S.web.visits.length+' 条',btn('clearhistory','清空历史','','edge'))
 if(k==='db')body+=chooseSet('每页记录数','影响表格与查询结果','rows',[8,12,20,50])+check('只读模式','限制本地模拟数据编辑','readonly')
 body+=chooseSet('Agent 默认访问模式','单个连接可覆盖默认值','agent',gate(modes))+line('启动与关联','',btn('shortcut:'+k,'管理系统关联','app-window','edge'))
 }
 modal('设置',`<div class="setlayout"><div class="setnav tree">${nav.map(([n,l,i])=>treeRow('settings:'+n,i,l,k===n)).join('')}</div><div class="setbody scroll">${body}</div></div>`,btn('dismiss','完成','','primary'),750,'set:'+k,false)
}
function normalizeMix(){
 for(const w of S.windows){
 if(w.tool==='home'||!w.active)continue
 const t=active(w)
 if(!t)continue
 if(!inMix(w,w.tool,t.tool)||mode(w)==='A')w.tool=t.tool
 w.panes=w.panes.filter(i=>tid(i,w)&&inMix(w,w.tool,tid(i,w).tool))
 if(!w.panes.includes(w.maxPane))w.maxPane='';if(w.parked)w.parked.ids=w.parked.ids.filter(id=>tid(id,w))
 }
}
