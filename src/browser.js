// The web panel renders local sample documents only. Its chrome never leaves its pane.
const pageName=u=>webPages.find(p=>p[0]===u)?.[1]||String(u||'新标签页')
const pluginOn=k=>S.edition==='full'&&S.web.plugins[k]
function webSide(w){
 let k=section(w),items=k==='history'?S.web.visits:S.web.book
 return sideHead(k==='history'?'历史记录':'书签',k==='history'?ib('clearhistory','trash-2','清空历史'):ib('bookmark','bookmark-plus','添加当前页面'))+filterInput('搜索')+`<div class="tree">${items.map((u,i)=>treeRow((k==='history'?'visit:':'book:')+i,'globe',pageName(u),active(w)?.page===u,'','',`data-search="${esc(pageName(u))}" data-book="${k}:${i}"`)).join('')||'<small>还没有记录</small>'}</div>`
}
function navigate(t,u,replace=false){
 u=String(u).trim().replace(/^https?:\/\//,'').replace(/\/$/,'')||webPages[0][0]
 if(!t||t.tool!=='web'){t=webTab();add(t)}
 t.page=u;t.title=pageName(u);t.sleep=false;t.webfind=false
 if(!replace){t.history=(t.history||[]).slice(0,(t.index??-1)+1);t.history.push(u);t.index=t.history.length-1}
 if(!t.private)S.web.visits=[u,...S.web.visits.filter(x=>x!==u)].slice(0,25)
 render()
}
function webContent(t){
 let full=S.edition==='full',book=S.web.book.includes(t.page),i=webPages.findIndex(p=>p[0]===t.page),login=!t.private&&S.web.login
 const go=(n,l)=>btn('goto:'+n,l,'','tight')
 let body=[
 `<div class="navstart"><div class="navbrand">${ic('compass',35)}<h1>工程导航</h1></div><label class="startsearch">${ic('search',18)}<input data-input="websearch" placeholder="搜索示例站点或输入网址" aria-label="搜索示例站点"></label><div class="shortlinks">${webPages.slice(1).map((x,j)=>`<button data-a="goto:${j+1}">${sig(x[2],colors[j])}<span>${x[1]}</span></button>`).join('')}</div></div>`,
 `<div class="webkicker">开发指南　/　订单服务　/　v1.3</div><h1>${t.translated?'Orders API':'订单接口文档'}</h1><p>${t.translated?'Read an order and its current state using the order ID.':'使用订单编号查询订单详情与当前处理状态。以下内容为本地演示数据。'}</p><div class="apicall"><b class="green">GET</b>　/api/orders/{id} ${spacer}${ib('copyapi','copy','复制示例路径')}</div><h2>返回字段</h2><table><thead><tr><th>名称</th><th>类型</th><th>说明</th></tr></thead><tbody><tr><td>id</td><td>integer</td><td>订单编号</td></tr><tr><td>status</td><td>string</td><td>处理状态</td></tr><tr><td>total</td><td>decimal</td><td>订单总额</td></tr></tbody></table><h2>示例响应</h2><pre>{ "id": 1088, "status": "pending", "total": 139.00 }</pre>`,
 `<div class="webkicker">Atlas　/　服务监控</div><h1>服务状态</h1><p>开发环境的模拟服务</p>${['订单接口','数据库','队列消费者','构建服务'].map((x,i)=>line(x,['orders-api','pg-dev','worker','build'][i],'<span class="green">●　运行正常</span>')).join('')}`,
 `<div class="webkicker">代码托管　/　示例项目</div><h1>Atlas / orders-api</h1><div class="item"><span class="pill">main</span><span>更新服务配置</span>${spacer}<small>2 小时前</small></div>${Object.keys(samples).map(f=>line(f,'',ic('file-code',15))).join('')}`,
 `<h1>版本记录</h1><h2>Atlas 1.3.0</h2><p>新增订单筛选和调试信息，优化批量导出。</p>${btn('webdownload','下载示例归档','download','primary')}<h2>Atlas 1.2.0</h2><p>改进连接稳定性与数据库分页。</p>`
 ][i]
 if(i<0)body=`<h2>离线浏览预览</h2><p>${esc(t.page)}</p><p>原型不访问外部站点。可切换到以下示例页面。</p>${webPages.map((p,j)=>go(j,p[1])).join('')}`
 const ext=full?Object.keys(S.web.plugins).map((name,j)=>pluginOn(name)?ib('plugin:'+j,['languages','book-open','highlighter'][j],name,'extension '+([t.translated,t.reader,t.hl][j]?'sel':'')):'' ).join('')+ib('extensions','puzzle','管理浏览器扩展'):''
 return `<div class="toptools webtools">${ib('webback','arrow-left','后退','',16,t.index>0?'':'disabled') }${ib('webforward','arrow-right','前进','',16,t.index<t.history.length-1?'':'disabled') }${ib('webrefresh','rotate-cw','刷新')}
 <div class="address">${ib('siteperm',t.private?'hat-glasses':'sliders-horizontal','网站设置','',14)}<input data-input="address" value="${esc(t.page)}" spellcheck="false" aria-label="地址栏">${ib('bookmark','star',book?'取消收藏':'添加书签',book?'marked':'',15)}</div>
 ${ext}${ib('webmenu','ellipsis-vertical','浏览器菜单')}</div>
 ${t.webfind?`<div class="toptools"><input data-input="webfind" autofocus placeholder="在页面中查找"><span class="muted" data-hits></span>${spacer}${ib('webfind','x','关闭查找')}</div>`:''}
 ${t.private?'<div class="private">无痕标签 · 不记录历史，不沿用普通标签的登录状态</div>':''}
 ${t.sleep?empty('moon','标签已休眠','恢复后继续查看。',btn('sleep','唤醒','','primary')):`<div class="webpage scroll grow ${t.reader&&pluginOn('专注阅读')?'reader':''} ${t.hl&&pluginOn('段落高亮')?'hl':''}" style="font-size:${S.settings.web.font}%">
 <div class="webnav"><button data-a="goto:0">${ic('hexagon',20)}<b>Atlas</b></button>${go(1,'文档') }${go(2,'状态') }${go(4,'版本') }${spacer}${btn('login',login?'Alex · 退出':'模拟登录',login?'circle-user-round':'log-in','tight',t.private?'无痕页不共享账户':'模拟站点登录')}</div>
 <article class="webarticle">${body}</article></div>`}
 ${t.devtools?`<div class="devtools"><div class="between"><b>开发者工具 · 离线检查</b>${ib('webdev','x','关闭')}</div><div class="mono">document　${esc(t.page)}<br>外部网络请求　0<br>扩展　${full?Object.values(S.web.plugins).filter(Boolean).length:'轻量版未加载'}<br>模拟账户　${login?'Alex':'未登录'}</div></div>`:''}`
}
function extensions(){
 if(S.edition!=='full')return ask('扩展仅在完整版中提供','前往工具中心更换浏览器版本？',()=>goCenter(),'工具中心')
 modal('浏览器扩展',hint('扩展设置全局共享，仅作用于浏览器页面。此处的扩展均为内置演示。')+Object.entries(S.web.plugins).map(([k,on],i)=>line(k,['切换订单文档标题及简介语言','隐藏站点导航，聚焦正文','标记正文段落'][i],toggle('extension:'+i,on,k))).join(''),btn('dismiss','完成','','primary'))
}
function browserMenu(t,el){pop(el,[S.edition==='full'?'浏览器 · 完整版':'浏览器 · 轻量版',['new:web','新建网页','plus'],['incognito','新建无痕网页','hat-glasses'],['rail:book','书签','bookmark'],['rail:history','历史记录','history'],['tasks','下载管理','download'],'-',['siteperm','网站设置','sliders-horizontal'],['bookimports','导入书签','bookmark-plus'],['webfind','查找','search'],['webzoom:up','放大页面','zoom-in'],['webzoom:down','缩小页面','zoom-out'],['printpage','打印预览','printer'],['sleep',t.sleep?'唤醒标签':'休眠标签','moon'],['mute',t.mute?'取消静音':'标签静音',t.mute?'volume-2':'volume-x'],['webdev','开发者工具','code'],S.edition==='full'&&['extensions','管理扩展','puzzle'],['settings:web','浏览器设置','settings']])}


function siteDialog(){
 const full=S.edition==='full',site=active()?.page?.split('/')[0]||'docs.example'
 S.web.access??={}
 const config=S.web.access['site_'+site]||{}
 const permissions=full?['通知','弹出窗口','自动下载','剪贴板','位置信息','摄像头','麦克风']:['通知','弹出窗口']
 modal('网站设置 · '+site,hint('权限选择只影响评审稿中的记录。不会向系统申请权限。')+permissions.map((l,i)=>line(l,'',choose('siteperm:'+i,['询问','允许','禁止'],config[i]||'询问',l))).join('')+
 (full?line('自动填充','仅展示模拟账户，无法读取或存储真实密码。',toggle('filldemo',S.web.allowFill??true,'自动填充'))+line('已保存的账户','Atlas · Alex',btn('demoaccount','查看','key-round','edge')):''),
 btn('dismiss','完成','','primary'),465,'permissions')
}
function importBookmarks(){
 modal('导入书签',`<div class="stack"><p>每行填写一个示例网址，导入到全部工作空间共用的书签列表。</p><textarea rows="5" name="links">docs.example/releases
code.example/atlas</textarea></div>`,foot('导入'),440,'bookmarks')
}
