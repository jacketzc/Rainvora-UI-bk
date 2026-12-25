// Scope = the window's workspace. The prototype queues illustrative activity only.
function makeTask(kind,name,desc,data={}){
 const task={id:uid(),wid:rootId(win()),kind,name,desc,time:now(),state:'运行中',progress:0,...data}
 S.tasks.unshift(task);render();toast('已加入当前工作空间任务');return task
}
function releaseAgent(agent){
 for(let task of S.tasks.filter(t=>t.agent===agent.id&&running(t))){
  task.state='已停止'
  for(let w of S.windows)for(let t of w.tabs)if(t.id===task.target)t.control=''
 }
}
function endFront(t){
 S.tasks.filter(r=>r.target===t.id&&running(r)).forEach(r=>r.state='已停止')
 t.control=''
}
function endForResource(id){
 for(let w of S.windows)for(let t of w.tabs)if(t.rid===id)endFront(t)
 S.tasks.filter(r=>r.rid===id&&r.kind==='agent'&&running(r)).forEach(r=>r.state='已停止')
}
function taskList(data,compact=false){
 if(!data.length)return `<div class="empty" style="min-height:70px">暂无任务</div>`
 return data.map(r=>`<div class="item" data-task="${r.id}">${trIcon(r.tool||'ssh',18)}
 <div class="col grow"><span class="truncate">${esc(r.name)}</span><small class="truncate">${esc(r.desc)} · ${r.time}</small>${['file','download','query'].includes(r.kind)&&running(r)?`<progress value="${r.progress}" max="100"></progress>`:''}</div>
 <small class="${r.state==='运行中'?'green':''}">${r.state}</small>
 <div class="bar">${ib('taskdetail:'+r.id,'eye','查看任务') }${running(r)?(r.kind==='agent'&&!r.target?ib('takeover:'+r.id,'arrow-up-right','转为前台并接管'):['file','download','query'].includes(r.kind)?ib('pause:'+r.id,r.state==='运行中'?'pause':'play',r.state==='运行中'?'暂停':'继续'):'')+ib('stop:'+r.id,'square','停止任务'):ib('rmtask:'+r.id,'x','移除记录')}</div></div>`).join('')
}
function tasksDialog(){
 modal('后台任务 · '+(ws()?.name||'临时窗口'),`<div data-tasklist>${taskList(localTasks())}</div>`,btn('cleartasks','清除已结束的任务','','edge')+spacer+btn('dismiss','完成','','primary'),590,'tasks')
}
function taskDetail(r){
 modal('任务详情',`<div class="stack"><h3>${esc(r.name)}</h3><p>${esc(r.desc)} · ${r.state}</p>
 ${r.kind==='agent'?`<pre class="sample">任务　${esc(r.request||'查看运行状态')}\n处理方式　${r.target?'使用指定标签':'独立后台会话'}\n回执　${running(r)?'正在等待下一步操作':'已结束'}</pre>`:hint('该任务使用示例数据，仅供交互评审。')}</div>`,
 btn('tasks','返回任务列表','','edge')+(running(r)&&r.kind==='agent'?btn(r.target?'takefront:'+r.target:'takeover:'+r.id,'接管','arrow-up-right','primary'):''))
}
function simulateProgress(){
 let change=false,stop=false
 for(let r of S.tasks){
 if(r.state!=='运行中'||!['file','download','query'].includes(r.kind))continue
 r.progress=Math.min(100,r.progress+4);change=true
 if(r.progress===100){
 r.state='完成';stop=true
 if(r.kind==='file'){const store=r.down?S.files:remoteFiles(r.rid);const name=Object.hasOwn(store,r.file)?'副本-'+r.file:r.file;store[name]=r.body;delete r.body}
 }
 $$('[data-task="'+r.id+'"] progress').forEach(p=>p.value=r.progress)
 }
 if(change)persist()
 if(stop){
 if(D?.form==='tasks')tasksDialog()
 if(!D&&!lastMenu&&!document.activeElement?.matches('textarea,input,select'))render()
 }
}
function allowed(t){
 if(!t||!S.installed[t.tool]||t.kind==='local'||t.private||t.disconnected||t.restored||t.control)return false
 if(t.rid&&!profile(t.rid))return false
 const m=t.rid?agentMode(profile(t.rid)):S.settings[t.tool].agent
 return (m===1||m===3)&&['term','sql','table','web','doc'].includes(t.kind)
}
function extraAgentResources(){
 let list=[]
 if(S.installed.web&&S.settings.web.agent)S.web.book.forEach((url,i)=>list.push({name:pageName(url),id:'web'+i,tool:'web',url,m:S.settings.web.agent}))
 if(S.installed.edit&&S.settings.edit.agent)Object.keys(S.files).forEach((name,i)=>list.push({name,id:'edit'+i,tool:'edit',m:S.settings.edit.agent}))
 return list
}
function agents(){
 return siblings().flatMap(w=>w.tabs.filter(t=>t.kind==='local'&&t.agent&&!t.disconnected&&!t.restored))
}
function sendAgent(id){
 let t=tid(id);if(!allowed(t))return toast('该标签当前无法提供前台访问，请检查连接、占用状态或 Agent 设置')
 if(!agents().length)return toast('请先在此工作空间打开本地 Shell 并启动 Agent')
 agentDialog(id)
}
function agentDialog(target='',forcedAgent=''){
 const w=win(),list=agents(),agent=list.find(a=>a.id===forcedAgent)||list.find(a=>a.id===w.active)||list[0]
 if(!agent)return toast('当前工作空间没有运行中的 Agent')
 const open=siblings().flatMap(o=>o.tabs.filter(allowed))
 const saved=S.profiles.filter(p=>S.installed[p.tool]&&agentMode(p)!==0)
 const options=[]
 saved.forEach(p=>{
 let m=agentMode(p);if(m===2||m===3)options.push(['bg_'+p.id,p.name+' · 独立后台'])
 })
 const extra=extraAgentResources()
 extra.filter(x=>x.m>=2).forEach(x=>options.push(['bg_'+x.id,x.name+' · 独立后台']))
 open.forEach(t=>options.push(['fg_'+t.id,t.title+' · 指定前台标签']))
 const pick=target?'fg_'+target:options[0]?.[0]
 modal('Agent · 选择操作目标',`<div class="stack">
 ${select('本地 Shell','agent',opt(list.map((t,i)=>[t.id,t.title+' · '+(i+1)]),agent.id))}
 ${field('任务说明（仅模拟）','request',agent.request||'查看运行状态')}
 ${options.length?select('目标与工作方式','target',opt(options,pick)):hint('没有可用目标。请打开允许前台工作的标签或调整连接权限。',true)}
 <div><b>可感知的已保存连接</b>${saved.map(p=>line(p.name,modes[agentMode(p)],agentMode(p)===1&&!open.some(t=>t.rid===p.id)?btn('manualopen:'+p.id,'手动打开','','edge'):'<span class="pill">'+toolname(p.tool)+'</span>')).join('')}</div>
 ${extra.length?'<details><summary>可见书签与项目文件 · '+extra.length+'</summary>'+extra.map(x=>line(x.name,modes[x.m],'<span class="pill">'+toolname(x.tool)+'</span>')).join('')+'</details>':''}
 ${hint('默认优先独立后台。指定前台仅列出当前工作空间已授权的标签。此处不执行真实命令或读写。')}
 </div>`,options.length?foot('模拟调用'):btn('dismiss','完成','','edge'),515,'agent')
}
function submitAgent(f){
 if(!agents().some(t=>t.id===f.agent))return toast('Agent 已结束')
 const [type,id]=f.target.split('_')
 const p=type==='bg'?(profile(id)||extraAgentResources().find(x=>x.id===id)):null
 const t=type==='fg'?siblings().flatMap(o=>o.tabs).find(t=>t.id===id):null
 if(p?![2,3].includes(p.m??agentMode(p)):!allowed(t))return toast('当前目标不可用')
 dismiss()
 if(t){
 t.control='Codex'
 if(t.kind==='term')(t.log??=[]).push({out:'[模拟] Codex · '+(f.request||'查看状态')+'\n演示任务正在运行，可随时接管。',ok:true})
}
 makeTask('agent','Codex · '+(p?.name||t.title),p?'独立后台会话':'操作前台标签',{rid:p?.id||t?.rid,tool:p?.tool||t.tool,extra:p?.m===undefined?null:p,request:f.request,target:t?.id,agent:f.agent})
 tasksDialog()
}
function taskAct(action,id){
 const r=S.tasks.find(t=>t.id===id&&t.wid===rootId(win()));if(!r)return
 if(action==='taskdetail')return taskDetail(r)
 if(action==='stop'){
 const t=siblings().flatMap(o=>o.tabs).find(t=>t.id===r.target)
 if(t)t.control=''
 r.state='已停止'
 }else if(action==='pause')r.state=r.state==='已暂停'?'运行中':'已暂停'
 else if(action==='rmtask')S.tasks=S.tasks.filter(x=>x!==r)
 else if(action==='takeover'){
 let p=profile(r.rid)||r.extra
 if(!p||!running(r))return toast('会话已结束')
 r.state='已接管';dismiss()
 const t=p.tool==='ssh'?termTab(p.id,p.name):p.tool==='edit'?docTab(p.name,S.files[p.name]||''):p.tool==='web'?{...webTab(),title:p.name,page:p.url,history:[p.url]}:queryTab(p.id,'已接管 · '+p.name)
 if(t.log)t.log.push({out:'已从后台接管。Agent 已停止操作。',ok:true})
 add(t);return toast('已接管，Agent 不再控制此会话')
 }
 render();if(D)tasksDialog()
}
