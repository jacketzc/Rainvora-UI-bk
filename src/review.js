// Review routes use the same components and event handlers as normal navigation.
const topics=[
 ['启动与工作空间','检查 Logo 入口、收藏、打开与固定布局。','home'],
 ['工具切换与侧栏','点击左上角 Logo，切换工具主页。拖动侧栏边缘检查宽度记忆。','terminal'],
 ['混合标签与分屏','订单服务包含四个工具。切换 SQL 和终端，检查 A / B 模式及分屏焦点。','split'],
 ['工具栏与地址栏','浏览器与编辑器并排。地址栏及扩展应只占用网页分屏。','web'],
 ['工具页面与对话框','检查数据表、只读编辑、事务、对象信息和错误提示。','data'],
 ['Agent 与后台任务','已打开本地 Shell。试用显式前台目标、后台连接和用户接管。','agent'],
 ['多窗口与布局恢复','主窗口加一个附属窗口，试着拖回标签。另开工作空间时禁止跨入。','child'],
 ['工具中心与空状态','检查首次选择、浏览器二选一、更新和卸载。','tools'],
 ['明暗主题与密度','在常规设置中调整外观、缩放与紧凑度。','theme']
]
let topic=0
function review(n=topic){
 topic=Number(n);let [title,desc,scene]=topics[topic],v=feedback[topic]||{}
 modal('第七批 · 整体 UI 联合评审',`<div class="setlayout reviewlayout"><div class="setnav tree">
 ${topics.map(([l],i)=>treeRow('review:'+i,`<span class="reviewno">7.${i+1}</span>`,l,i===topic,feedback[i]?.result?ic(feedback[i].result==='通过'?'circle-check':'pencil',13):'')).join('')}</div>
 <div class="setbody scroll"><div class="stack"><h2>${title}</h2><p class="muted">${desc}</p>
 <div class="row wrap">${btn('scene:'+scene,'打开评审场景','arrow-up-right','primary') }${btn('scenes','全部页面入口','layout-grid','edge')}</div>
 <hr><div class="between"><b>评审意见</b><small>${Object.values(feedback).filter(x=>x.result).length} / ${topics.length} 项已有结论</small></div>
 ${segment('vote',[['待定','待定'],['需修改','需修改'],['通过','通过']],v.result||'')}
 <textarea data-input="feedback" rows="5" aria-label="评审意见" placeholder="记录需要保留或调整的界面细节…">${esc(v.text)}</textarea>
 <small>${storageOK?'意见保存在当前浏览器，导出后可交给下一轮修改。':'当前浏览器不支持本地保存，请及时导出。'}　F1 重新打开评审。</small>
 </div></div></div>`,btn('exportnotes','导出评审记录','download','edge')+spacer+btn('dismiss','继续体验','','primary'),810,'review',false)
}
function exportNotes(){
 let md='# '+appName+' · 第七批 UI 联合评审\n\n'+topics.map(([title,desc],i)=>'## 7.'+(i+1)+' '+title+'　'+(feedback[i]?.result||'未评审')+'\n\n'+desc+'\n\n'+(feedback[i]?.text||'暂无意见')).join('\n\n')
 download(appName+'-UI-Review-R1.md',md,'text/markdown')
}
function allScenes(){
 modal('全部页面入口',`<div class="scenegrid">${[
 ['工作空间',[['home','主页'],['child','附属窗口'],['split','混合分屏'],['four','四分屏'],['missing','缺失工具']]],
 ['终端',[['terminal','SSH 会话'],['agent','本地 Shell'],['sftp','SFTP 传输'],['ports','端口映射'],['disconnected','断线恢复']]],
 ['浏览器',[['web','网页与文档'],['browser','浏览器主页'],['download','下载任务']]],
 ['文本编辑器',[['editor','配置文件'],['markdown','Markdown 预览'],['json','JSON 编辑'],['diff','远程文件比较']]],
 ['数据库',[['data','表数据'],['sql','SQL 查询'],['design','表结构设计'],['error','查询错误']]],
 ['全局',[['tools','工具中心'],['theme','偏好设置'],['first','首次安装'],['shortcuts','交互说明']]]
 ].map(([h,links])=>`<div><h3>${h}</h3><div class="row wrap">${links.map(([k,l])=>btn('scene:'+k,l,'','edge')).join('')}</div></div>`).join('')}</div>`,btn('review','返回评审','arrow-left','edge'),720)
}
function scene(k){
 dismiss()
 if(k==='home')return openTool('home')
 if(k==='tools')return goCenter()
 if(k==='first')return firstInstall()
 if(k==='theme')return settings('general')
 if(k==='shortcuts')return shortcuts()
 const required={terminal:'ssh',agent:'ssh',sftp:'ssh',ports:'ssh',disconnected:'ssh',data:'db',sql:'db',design:'db',error:'db',browser:'web',web:'web',download:'web',editor:'edit',markdown:'edit',json:'edit',diff:'edit',child:'ssh',split:'ssh',four:'ssh'}
 const need=k==='four'?tools:k==='split'||k==='agent'?['ssh','db']:k==='web'?['edit','web']:[required[k]]
 if(need.some(t=>t&&!S.installed[t]))return ask('此场景需要更多工具','模拟添加 '+need.filter(t=>!S.installed[t]).map(toolname).join('、')+' 后继续。',()=>{need.forEach(t=>S.installed[t]=true);scene(k)},'添加并继续')
 if(k==='missing'){
 let miss=tools.find(t=>!S.installed[t])
 if(!miss)return ask('预览缺失工具','将保存当前窗口并关闭示例工作现场，模拟移除浏览器。可在保留的标签位置重新安装。',()=>{save();S.windows=[blankWin()];S.tasks=[];S.installed.web=false;scene('missing')},'继续')
 const w=newWindow(blankWin('',tools.find(x=>S.installed[x])||'ssh'))
 const t={web:webTab(),edit:docTab('config.yml',samples['config.yml']),db:queryTab('pg'),ssh:termTab('dev','Ubuntu-Dev')}[miss]
 w.tabs=[t];w.active=t.id;w.panes=[t.id];w.tool=miss;return render()
 }
 const wseed=seed(),base=wseed.workspaces[0].fixed[0].tabs
 let [st,qt,et,wt,at]=base
 const doc=name=>docTab(name,S.files[name]??samples[name])
 let data={
 terminal:[st,at],agent:[at,st,qt],split:[st,qt,et,wt,at],four:[st,qt,et,wt],child:[st,at],
 web:[wt,doc('README.md')],browser:[webTab()],download:[webTab(4)],editor:[et,doc('main.go')],json:[doc('settings.json')],markdown:[Object.assign(doc('README.md'),{md:true})],diff:[Object.assign(et,{remote:'dev',diff:true,body:et.body.replace('20','32'),dirty:true})],
 data:[tab('db','table','orders',{rid:'pg',table:'orders'}),qt],sql:[qt],error:[{...qt,sql:'SELECT * FROM archive;',err:'演示数据中没有 archive 表。请载入示例后重试。'}],design:[qt],sftp:[tab('ssh','sftp','文件传输',{rid:'dev'})],ports:[tab('ssh','ports','端口映射')],disconnected:[{...st,disconnected:true}]
 }[k]
 const label='评审 · '+({child:'窗口',four:'四分屏',split:'混合标签'}[k]||data[0].title)
 let other=S.windows.find(w=>w.sample===k)
 if(other){bring(other);return render()}
 let prior=win()
 if(prior?.sample&&!siblings(prior).some(w=>w.tabs.some(t=>t.dirty||t.txn||t.control))&&!localTasks(prior).some(running)){
 S.windows=S.windows.filter(w=>rootId(w)!==rootId(prior))
 }
 if(prior&&!prior.wid&&!prior.tabs.length&&!prior.child&&!localTasks(prior).some(running)&&siblings(prior).length===1)S.windows=S.windows.filter(w=>w!==prior)
 const w=newWindow(blankWin('',data[0].tool),false);w.sample=k;w.sampleLabel=label;w.tabs=data;w.previewMix={ssh:1,web:1,db:1,edit:1}
 w.active=data[0].id;w.panes=data.slice(0,k==='four'?4:['web','split'].includes(k)?2:1).map(x=>x.id)
 w.inspect=k==='data'
 if(k==='child')return detach(w,at.id)
 if(k==='design')return designView()
 if(k==='download')return makeTask('download','atlas-example.zip','浏览器下载',{tool:'web'})
 render()
}
function shortcuts(){modal('交互说明',hint('这是本地 HTML 交互稿。多窗口在同一浏览器画布内模拟，右下角的窗口列表可切换已打开的窗口。')+
 [['联合评审与页面入口','F1'],['关闭菜单、对话框','Esc'],['侧边栏展开或收起','Ctrl / ⌘ + B'],['保存固定工作空间布局','Ctrl / ⌘ + Shift + S'],['编辑器保存 / 查找','Ctrl / ⌘ + S / F'],['运行模拟 SQL','Ctrl / ⌘ + Enter'],['命令提示','在示例终端输入 help'],['分屏','拖至内容边缘，或右键标签'],['附属窗口','拖到标题栏，或右键移出'],['标签上下文','右键标签、连接、分组或书签'],['编辑数据','双击数据单元格'],['发送给 Agent','拖到已启动 Agent 的本地 Shell 中间区域']].map(([l,v])=>line(l,'','<small>'+v+'</small>')).join(''),btn('review','联合评审','','edge')+btn('dismiss','知道了','','primary'),555)}
