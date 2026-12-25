// Profiles are mock objects. No secrets are accepted or stored.
function branch(w,id,label,rows,collapsed=false){
 if(!rows)return ''
 let closed=w.fold[id]??collapsed
 return treeRow('fold:'+id+':'+(+collapsed),ic(closed?'chevron-right':'chevron-down',14)+ic('folder',15),label,false,'','branch')+(closed?'':rows)
}
function savedTree(w,k){
 const profiles=S.profiles.filter(p=>p.tool===k)
 return [...new Set(profiles.map(p=>p.cat))].map((cat,i)=>branch(w,k+'cat'+i,cat||'默认',profiles.filter(p=>p.cat===cat).map(p=>{
 let selected=active(w)?.rid===p.id,open=w.tabs.some(t=>t.rid===p.id&&!t.disconnected)
 return treeRow('connect:'+p.id,k==='ssh'?'server':'database',p.name,selected,`<span class="push"></span>${open?'<span class="dot green"></span>':''}`,'indent',`data-prof="${p.id}" data-search="${esc(p.name)}"`)
 }).join(''))).join('')
}
function sshSide(w){
 const p=profile(active(w)?.rid)?.tool==='ssh'?active(w).rid:S.profiles.find(p=>p.tool==='ssh')?.id
 return sideHead('连接',ib('profiles','folder-sync','导入与导出')+ib('profile:ssh','plus','新增连接')+(p?ib('profile:ssh:'+p,'pencil','编辑连接')+ib('delprof:'+p,'trash-2','删除连接'):''))+filterInput('查找连接')+`<div class="tree">${treeRow('local','square-terminal','本地 Shell',active(w)?.kind==='local',ic('plus',13),'','data-search="本地 Shell"')}
 ${savedTree(w,'ssh')}</div><div class="sidefoot"><hr>${btn('sftp','文件传输','arrow-down-up','snav') }${btn('ports','端口映射','network','snav')}</div>`
}
function profileMenu(id,el){
 const p=profile(id)
 pop(el,[p.name,['connect:'+id,'打开会话',p.tool==='ssh'?'terminal':'database'],['profile:'+p.tool+':'+id,'编辑连接','pencil'],p.tool==='ssh'&&['sftp:'+id,'文件传输','folder-sync'],p.tool==='ssh'&&['ports:'+id,'端口映射','network'],['profilecopy:'+id,'复制连接','copy'],'-',['delprof:'+id,'删除连接','trash-2',null,'red']])
}
function profileDialog(k,id,link){
 const db=k==='db',p=profile(id)||{name:'',user:'demo',cat:'开发环境',host:'',port:db?5432:22,mode:-1}
 modal((id?'编辑':'新建')+(db?'数据库连接':' SSH 连接'),`<div class="stack">
 <div class="two">${field('连接名称','name',p.name,'text','示例连接') }${field('分组','cat',p.cat)}</div>
 ${db?select('数据库类型','engine',opt(['PostgreSQL','MySQL','MariaDB','SQLite'],p.engine)):''}
 <div class="two" style="grid-template-columns:2fr 1fr">${field(db?'主机或数据库文件':'主机','host',p.host,'text','demo.example') }${field('端口','port',p.port,'number')}</div>
 <div class="two">${field('用户名','user',p.user)}${db?select('SSH 隧道','via',opt([['','直连'],...(S.installed.ssh?S.profiles.filter(x=>x.tool==='ssh').map(x=>[x.id,x.name]):[])],p.via)):select('认证方式','auth',opt(['密码','私钥','SSH Agent','键盘交互'],p.auth))}</div>
 ${db&&!S.installed.ssh?btn('install:ssh','安装终端工具以使用 SSH 隧道','package-plus','edge'):''}
 ${select('Agent 访问模式','mode',opt([[-1,'继承工具设置'],...gate(modes)],p.mode))}
 ${hint('离线演示只保存示例配置。请勿填写真实主机、账号或凭据。')}<small id="testresult"></small>
 </div>`,foot('保存',btn('testprof','测试连接','zap','edge')),505,'profile:'+k+':'+(id||'')+':'+(link||''))
}
function putProfile(k,id,f){
 if(!f.name.trim()||!f.host.trim())return toast('请输入示例连接名称和主机')
 if(!(Number(f.port)>0&&Number(f.port)<=65535))return toast('端口范围为 1–65535')
 if(id)endForResource(id)
 let p=profile(id)||{tool:k,id:uid()}
 Object.assign(p,f,{mode:Number(f.mode)})
 if(!id)S.profiles.push(p)
 S.windows.forEach(w=>w.tabs.forEach(t=>{if(t.rid===id&&t.kind==='term')t.title=p.name}))
 dismiss();render();toast('连接已保存 · '+p.name)
}
function connect(id){
 const p=profile(id);if(!p)return
 if(p.tool==='ssh')return add(termTab(id,p.name))
 add(tab('db','table','orders',{rid:id,table:'orders'}))
}
function firstConnection(k){return S.profiles.find(p=>p.tool===k)?.id}
function terminalView(t){
 const p=profile(t.rid),local=t.kind==='local',name=local?'local':p?.name,host=local?'desktop':p?.host
 if(t.disconnected||t.restored)return empty('unplug',t.restored?'待恢复会话':'已断开连接','现场保留，历史命令不会自动执行。',btn('reconnect',local?'打开本地 Shell':'重新连接','refresh-cw','primary'))
 let prompt=`<span class="termuser">${esc(local?'alex':p.user)}@${esc(host)}</span> <span class="termdir">~/${local?'Projects':'orders'}</span> <span>$</span>`
 let demo=local?`<div>${prompt} ${t.agent?'codex':''}</div>`:`<div>${prompt} ls -1</div><div>config.yml<br>README.md<br>app.log<br>orders.sql</div><div class="termspace"></div><div>${prompt} service status</div><div><span class="termuser">●</span> orders-api     running   14:32:01</div><div><span class="termuser">●</span> worker         running   14:32:02</div><div class="termspace"></div>`
 return `<div class="toptools"><span class="dot green"></span><span class="truncate">${esc(local?'本机 · Bash':p.user+'@'+p.host+' · '+p.port)}</span>${spacer}
 ${local?btn('toggleagent',t.agent?'退出 Agent':'启动 Agent','bot',t.agent?'blue':''):ib('sftp:'+p.id,'folder-open','打开远程目录')+ib('ports:'+p.id,'network','端口映射')}
 ${ib('clear','eraser','清屏') }${ib('disconnect','unplug','断开')}</div>
 <div class="terminal scroll grow" style="font-size:${S.settings.ssh.font}px" data-shell="${t.id}">
 ${!t.cleared?`<div class="termbanner">${esc(name)}　<span>/</span>　${local?'Local Shell':'SSH'}</div>${demo}`:''}
 ${(t.log||[]).map(l=>`<div>${l.cmd?prompt+' '+esc(l.cmd):''}</div><div class="${l.ok?'termuser':''}">${esc(l.out)}</div>`).join('')}
 ${local&&t.agent?`<div class="agentbox"><div class="row">${ic('bot',17)}<b>Codex</b><small>当前工作空间 · 模拟</small></div>
 <div class="small">选择资源并预览前台或后台操作。支持拖入同一工作空间的标签。</div><div class="row wrap">${btn('agent','选择资源','panels-top-left','edge') }${btn('tasks','查看任务','list-checks','edge')}</div></div>`:''}
 <div class="termline" data-cursor="${S.settings.ssh.cursor}">${local&&t.agent?'<span class="termdir">›</span>':prompt}<input aria-label="终端输入" data-input="command" placeholder="${local&&t.agent?'输入任务后选择目标':'help'}" value="${esc(t.draft||'')}" spellcheck="false" autocomplete="off" ${t.control?'disabled':''}></div></div>`
}
function command(t,line){
 let cmd=line.trim();t.draft=''
 if(t.agent){t.request=cmd;return agentDialog()}
 if(cmd==='clear'){t.log=[];t.cleared=true}
 else if(cmd==='exit')t.disconnected=true
 else if(cmd==='codex'&&t.kind==='local')t.agent=true
 else {let out=({'help':'可试用  ls  ·  pwd  ·  date  ·  whoami  ·  clear  ·  exit'+(t.kind==='local'?'  ·  codex':''),'ls':Object.keys(S.files).join('   '),'pwd':t.kind==='local'?'/home/alex/Projects':'/home/dev/orders','date':stamp(),'whoami':profile(t.rid)?.user||'alex','service status':'orders-api   running\nworker       running'})[cmd]
 ;(t.log??=[]).push({cmd,out:typeof out==='string'?out:'模拟终端未执行此命令。输入 help 查看可试用内容。'})}
 render();$('.termline input',activePane()||document)?.focus()
}
function remoteFiles(id){return S.remote[id]??={...samples}}
function sftpView(t){
 let p=profile(t.rid)
 if(!p)return empty('server','未选择服务器','新建 SSH 连接以查看示例文件。',btn('profile:ssh','新建连接','plus','primary'))
 function part(remote){
 let files=remote?remoteFiles(t.rid):S.files
 return `<div class="col grow filepart"><div class="toptools">${ic(remote?'server':'monitor')}<b class="truncate">${remote?esc(p.name):'本地'}</b>${spacer}${ib('newfile:'+Number(remote),'file-plus','新建文件')}</div>
 <div class="pathbar">${ic('folder-open',15)}${remote?'/srv/orders':'~/Projects/orders'}</div><div class="scroll grow"><table><thead><tr><th>名称</th><th>大小</th><th></th></tr></thead><tbody>
 ${Object.keys(files).map((f,i)=>`<tr class="hit" data-file="${+remote}:${i}" title="双击打开"><td>${btn('openpath:'+(+remote)+':'+i,f,'file-text','tight')}</td><td class="muted">${new Blob([files[f]]).size} B</td><td>${ib('transfer:'+(+remote)+':'+i,remote?'arrow-left':'arrow-right',remote?'下载':'上传')}</td></tr>`).join('')}</tbody></table></div></div>`
 }
 return `<div class="toptools">${choose('route',S.profiles.filter(x=>x.tool==='ssh').map(x=>[x.id,x.name]),p.id,'文件传输连接') }${spacer}${btn('tasks','传输任务','list-checks')}</div><div class="row grow ftpbody">${part(false)}${part(true)}</div>
 <div class="ftptasks scroll"><div class="between"><b>传输队列</b><small>模拟传输</small></div>${taskList(localTasks().filter(r=>r.kind==='file'),true)}</div>`
}
function portView(t,w){
 return `<div class="scroll zone grow"><div class="between"><h2>端口映射</h2>${btn('forward','新增规则','plus','primary')}</div><div class="spacer16"></div>
 ${S.forwards.map(f=>{const r=localTasks(w).find(r=>r.forward===f.id&&running(r));return line(f.name,`${profile(f.rid)?.name||'未关联'} · ${f.type} · ${f.local} → ${f.remote}`,`<div class="bar">${r?'<span class="green small">运行中</span>':''}${ib('fstart:'+f.id,r?'square':'play',r?'停止':'启动') }${ib('forward:'+f.id,'pencil','编辑规则') }${ib('fdel:'+f.id,'trash-2','删除规则')}</div>`)}).join('')||empty('network','暂无映射','通过右上角添加端口映射。')}</div>`
}
function forwardDialog(id){
 let f=S.forwards.find(f=>f.id===id)||{}
 modal('端口映射规则',`<div class="stack">${field('规则名称','name',f.name||'开发服务') }${select('连接','rid',opt(S.profiles.filter(x=>x.tool==='ssh').map(x=>[x.id,x.name]),f.rid))}${select('类型','type',opt(['本地转发','远程转发','SOCKS5'],f.type))}${field('监听端口','local',f.local||'18081','number') }${field('目标地址','remote',f.remote||'127.0.0.1:8080') }${hint('仅演示状态变化，不会监听真实端口。')}</div>`,foot(),430,'forward:'+(id||''))
}
function sshContent(t,w){return t.kind==='sftp'?sftpView(t):t.kind==='ports'?portView(t,w):terminalView(t)}
function openRemote(t,r,i,transfer=false){
 let f=Object.keys(r?remoteFiles(t.rid):S.files)[i],txt=(r?remoteFiles(t.rid):S.files)[f]
 if(transfer)return makeTask('file',(r?'下载 ':'上传 ')+f,profile(t.rid)?.name,{rid:t.rid,file:f,down:!!r,body:txt,tool:'ssh'})
 if(!S.installed.edit)return fallback('edit','系统编辑器')
 add(docTab(f,txt,r?t.rid:''))
}
