let count=0;function ok(v,msg){if(!v)throw Error('FAIL '+msg);count++}
function act(a){const q=document.querySelector('[data-a="'+a+'"]');if(!q)throw Error('Missing '+a);q.click()}
function reset(){dismiss();S=seed();render()}
const screens=['home','child','split','four','missing','terminal','agent','sftp','ports','disconnected','web','browser','download','editor','markdown','json','diff','data','sql','design','error','tools','theme','first','shortcuts']
let icons=new Set()
function inspect(){for(let el of $$('[data-icon]'))if(!glyphs[el.dataset.icon])icons.add(el.dataset.icon)}
for(let name of screens){
 reset();scene(name)
 if(name==='missing')act('yes')
 ok($('#desktop').textContent.includes('工作空间')||$('.pane')||$('.launchpage')||D,name)
 inspect();console.log(name,'panes',$$('.pane').length,'buttons',$$('button').length, D?.title||'')
}
for (let k of ['general','mix','ssh','db','web','edit']){
 settings(k);inspect();ok($('.setbody'),k)
}
if(icons.size)throw Error('Unknown icons '+[...icons].join(', '))
reset();review();inspect();act('scenes');ok($$('.scenegrid button').length===25,'25 routes')
console.log(count,'passed')
