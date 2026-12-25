function dbSide(w){
 let current=profile(active(w)?.rid)?.tool==='db'?active(w).rid:firstConnection('db')
 let k=section(w),hist=k==='history'
 if(['queries','history'].includes(k))return sideHead(hist?'查询历史':'已保存查询',ib('new:db','plus','新建查询'))+`<div class="tree">${(hist?(S.sqlhistory||[]):S.savedSQL).map((s,i)=>treeRow('savedquery:'+i+':'+Number(hist),'scroll-text',s.name)).join('')||'<small>暂无查询记录</small>'}</div>`
 let tree=S.profiles.filter(p=>p.tool==='db').map(p=>{let open=!(w.fold['db'+p.id]??(p.id!==current))
 return treeRow('dbfold:'+p.id,ic(open?'chevron-down':'chevron-right',13)+ic('database'),p.name,false,'','branch',`data-prof="${p.id}"`)+(open?
 `<div class="dbschema small">${esc(p.engine)}　/　${p.engine==='PostgreSQL'?'public':'main'}</div>`+
 Object.keys(S.schema).map((f,i)=>treeRow('table:'+p.id+':'+i,'table-2',f,current===p.id&&active(w)?.table===f,'','deep',`data-search="${esc(f)}"`)).join('')+treeRow('query:'+p.id,'square-plus','新建查询',false,'','deep blue'):'')}).join('')
 return sideHead('数据库对象',ib('profile:db','plus','新建数据库连接')+ib('new:db','square-plus','新建 SQL 查询')+(current?ib('profile:db:'+current,'pencil','编辑连接'):''))+filterInput('查找表')+`<div class="tree">${tree}</div><div class="sidefoot"><hr>${btn('design','设计表','table-properties','snav') }${btn('rail:queries','已保存的查询','scroll-text','snav')}</div>`
}
function dbKey(){return active()?.tool==='db'&&active().rid||firstConnection('db')}
function dbTable(t){
 const name=Object.hasOwn(S.schema,t.table)?t.table:'orders',cols=S.schema[name],raw=S.rows[name]
 let rows=raw.map((r,i)=>({i,r:r.slice()}))
 for(let edit of t.staged||[])if(rows[edit.i])rows[edit.i].r[edit.j]=edit.val
 const s=t.kind==='sql'?t.executed||'':'',status=s.match(/status\s*=\s*'(\w+)'/i)?.[1]
 if(status)rows=rows.filter(x=>x.r[2]===status)
 if(t.filter)rows=rows.filter(x=>x.r.join(' ').toLowerCase().includes(t.filter.toLowerCase()))
 if(t.sort!==undefined)rows.sort((a,b)=>String(a.r[t.sort]).localeCompare(String(b.r[t.sort]),'zh',{numeric:true})*(t.desc?-1:1))
 const lim=Number(s.match(/limit\s+(\d+)/i)?.[1]||1000)
 rows=rows.slice(0,lim)
 if(/count\s*\(/i.test(s))return `<div class="zone"><small>COUNT(*)</small><h1>${rows.length}</h1></div>`
 let pageSize=Number(S.settings.db.rows),pages=Math.ceil(rows.length/pageSize)||1,page=t.pageNum=Math.min(t.pageNum||0,pages-1)
 return `<div class="scroll grow result"><table><thead><tr><th>#</th>${cols.map((c,j)=>`<th class="hit" data-a="sortcol:${j}">${esc(c)} ${t.sort===j?ic(t.desc?'arrow-down':'arrow-up',12):''}</th>`).join('')}</tr></thead>
 <tbody>${rows.slice(page*pageSize,(page+1)*pageSize).map(({r,i},n)=>`<tr data-a="selectrow:${i}" class="${t.row===i?'sel':''}"><td class="faint">${page*pageSize+n+1}</td>${r.map((val,j)=>`<td data-cell="${i}:${j}" class="${(t.staged||[]).some(x=>x.i===i&&x.j===j)?'changed':''}" title="双击编辑单元格">${j===2&&name==='orders'?`<span class="dbval ${val==='paid'?'green':val==='pending'?'amber':val==='failed'?'red':'blue'}"><span class="dot"></span>${esc(val)}</span>`:esc(val)}</td>`).join('')}</tr>`).join('')}</tbody></table>
 ${rows.length?'':empty('table-2','无匹配行','调整筛选条件后再试。')}</div>
 <div class="docfoot"><span>${rows.length} 行 · 模拟结果</span>${spacer}${ib('page:prev','chevron-left','上一页','',15,page?'':'disabled')}${page+1} / ${pages}${ib('page:next','chevron-right','下一页','',15,page<pages-1?'':'disabled')}</div>`
}
function dbContent(t,w){
 const p=profile(t.rid);if(!p)return empty('database','还没有连接','添加示例连接继续。',btn('profile:db','添加连接','plus','primary'))
 if(t.kind==='design'){
 let cols=t.fields||[]
 return `<div class="scroll zone grow"><div class="between"><h2>设计表 · ${esc(t.table)}</h2>${btn('ddlsave','预览变更','save','primary')}</div><div class="spacer16"></div><table><thead><tr><th>字段</th><th>类型</th><th>允许为空</th><th></th></tr></thead><tbody>${cols.map((c,i)=>`<tr><td><input data-input="column" data-n="${i}" value="${esc(c.name)}" aria-label="字段名"></td><td>${choose('coltype:'+i,['INTEGER','VARCHAR','DECIMAL','DATETIME','TEXT'],c.type,'字段类型')}</td><td>${toggle('nullable:'+i,c.nullable,'允许为空',false)}</td><td>${ib('rmcol:'+i,'trash-2','移除字段')}</td></tr>`).join('')}</tbody></table><br>${btn('addcol','添加字段','plus','edge')}</div>`
 }
 const sql=t.kind==='sql',ready=t.kind!=='sql'||t.ran,cols=S.schema[t.table]||S.schema.orders
 return `<div class="toptools">
 ${sql?btn(t.busy?'cancelquery':'runquery',t.busy?'取消':'运行',t.busy?'square':'play',t.busy?'edge':'primary')+ib('savesql','save','保存查询')+ib('plan','workflow','执行计划'):btn('query:'+p.id,'新建查询','square-plus','edge')+ib('refreshdb','refresh-cw','刷新数据')}
 ${sep}${!t.txn?btn('txn','事务','square-stack',''):btn('commit','提交','check','green')+btn('rollback','回滚','undo-2','red')}
 ${spacer}${ib('dbreadonly',S.settings.db.readonly?'lock-keyhole':'lock-keyhole-open',S.settings.db.readonly?'当前只读，切换到可编辑':'允许编辑，切换为只读',S.settings.db.readonly?'':'amber')}
 ${ib('inspect','panel-right','对象信息',w.inspect?'sel':'') }${ib('dbmenu','ellipsis','数据库操作')}</div>
 <div class="dbpath"><span class="dot green"></span><span class="truncate">${esc(p.name)}　/　${p.engine==='PostgreSQL'?'public':'main'}　/　${esc(t.table)}</span>${spacer}<small>${t.txn?'事务中':S.settings.db.readonly?'只读':'可编辑'}</small></div>
 <div class="grow dbarea"><div class="col grow">
 ${sql?`<div class="sqleditor" style="height:${t.sqlHeight||33}%">${codeArea(t,true)}</div><div class="sqlresize" data-resize="sql"></div>`:''}
 <div class="toptools"><b class="small">${sql?'结果 1':'数据'}</b>${t.staged?.length?`<button class="tight amber" data-a="commit">提交 ${t.staged.length} 项</button>${ib('rollback','undo-2','放弃暂存') }`:''}${spacer}<input data-input="rowfilter" placeholder="筛选 · 回车" aria-label="筛选结果" value="${esc(t.filter)}">${ib('addrow','plus','添加记录') }${ib('dbexport','download','导出数据')}</div>
 ${t.busy?empty('loader-circle','正在查询','等待示例结果',btn('cancelquery','取消查询','','edge')):t.err?empty('circle-alert','查询提示',t.err,btn('examplesql','载入示例','','edge')):ready?dbTable(t):empty('play','运行查询','按 Ctrl + Enter 执行示例查询。')}</div>
 ${w.inspect?`<aside class="inspect scroll"><div class="between"><b>对象信息</b>${ib('inspect','x','隐藏信息')}</div>
 <h3>${esc(t.table)}</h3><small>${esc(p.engine)}　·　表</small>
 ${segment('dbinfo',[[0,'字段'],[1,'DDL']],t.ddl?1:0)}
 ${t.ddl?`<pre>${esc(ddlFor(t.table))}</pre>`:cols.map((c,j)=>`<button data-a="fieldinfo:${j}">${ic(j?'columns-2':'key-round',14)}${esc(c)}</button>`).join('')}</aside>`:''}</div>`
}
function ddlFor(n){return 'CREATE TABLE '+n+' (\n  '+(S.schema[n]||[]).map((c,j)=>c+(j?' VARCHAR(120)':' INTEGER PRIMARY KEY')).join(',\n  ')+'\n);'}
function runQuery(t,w){
 if(!t||t.kind!=='sql')return
 if(t.txn||t.staged?.length)return toast('请先提交或回滚当前变更')
 t.busy=true;t.err='';t.ran=false;t.pageNum=0;render()
 const id=t.id,query=t.sql.trim()
 setTimeout(()=>{
 if(!t.busy||!tid(id,w))return
 t.busy=false;let name=query.match(/\bfrom\s+(\w+)/i)?.[1]?.toLowerCase()
 if(!/^select\b/i.test(query)||!name||!Object.hasOwn(S.schema,name)){t.err='离线原型仅演示 SELECT、状态筛选、COUNT 和 LIMIT。修改数据请使用表格。'}
 else{t.table=name;t.ran=true;t.executed=query;(S.sqlhistory??=[]).unshift({name:now()+' · '+name,sql:query});S.sqlhistory=S.sqlhistory.slice(0,40)}
 render()
 },750)
}
function editCell(t,i,j){
 if(S.settings.db.readonly)return ask('只读模式','是否允许编辑本地示例数据？不会连接真实数据库。',()=>{S.settings.db.readonly=false;render();editCell(t,i,j)},'允许编辑')
 let text=t.staged?.find(e=>e.i===i&&e.j===j)?.val||S.rows[t.table]?.[i]?.[j]
 askText('编辑单元格',t.table+' · '+S.schema[t.table][j],text,value=>{
 (t.staged??=[]).push({i,j,val:value});t.txn=true;render()
 })
}
function commitData(t){
 const edits=t.staged||[]
 if(!edits.length){t.txn=false;render();return toast('已结束模拟事务')}
 ask('提交更改',`将对示例表 ${t.table} 应用 ${edits.length} 项修改。`,()=>{for(let e of edits){if(e.add)S.rows[t.table].unshift(e.add);else if(S.rows[t.table][e.i])S.rows[t.table][e.i][e.j]=e.val}
 t.staged=[];t.txn=false;render();toast('模拟事务已提交')},'提交')
}
function designView(){
 const n=active()?.table||'orders',rid=dbKey();if(!rid)return profileDialog('db')
 add(tab('db','design','设计 · '+n,{rid,table:n,fields:S.schema[n].map((name,j)=>({name,type:j?'VARCHAR':'INTEGER',nullable:j>0}))}))
}
function dbExport(t){
 let name=t?.table||'orders',rows=S.rows[name]
 modal('导出数据',`<div class="stack">${line('示例表 '+name,'导出整表，不包含未提交的修改。',rows.length+' 行') }${select('格式','type',opt(['CSV','JSON','SQL'],'CSV'))}</div>`,foot('导出文件'),410,'exportdb:'+name)
}
