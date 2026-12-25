const namesToTry=['home','child','split','four','terminal','agent','sftp','ports','disconnected','web','browser','download','editor','markdown','json','diff','data','sql','design','error','tools','theme','first','shortcuts']
let errors=[],n=0,seen=new Set(),missingIcons=new Set()
function audit(){for(let el of $$('[data-icon]'))if(!glyphs[el.dataset.icon])missingIcons.add(el.dataset.icon)}
function snapshot(){return cp(S)}
function restore(x){S=cp(x);dismiss();render(false)}
for(let sceneName of namesToTry){
 S=seed();dismiss();render();if(sceneName!=='home')scene(sceneName)
 const state=snapshot()
 const entries=$$('button[data-a]').filter(x=>!x.hasAttribute('disabled')).map(x=>x.dataset.a)
 for(let a of entries){
 let code=a.split(':')[0],uniq=code+':'+(['rail','new','menu','settings','tool','scene','review','goto','webzoom','installmenu'].includes(code)?a.split(':')[1]:'')+(code==='tabmore'||code==='dbmenu'?sceneName:'')
 if(seen.has(uniq)||['openfile','openfolder','importws','dbexport','exportws','exportnotes','exportprof','copyselection','copyapi','docdownload','dbimport','importprof'].includes(code))continue
 seen.add(uniq);restore(state)
 let el=$('[data-a="'+a+'"]')||$('#desktop')
 try{perform(a,el);audit();n++
 const list=$$('#float button[data-a]').map(x=>x.dataset.a)
 for(let next of list){
 let k2=next.split(':')[0]
 if(['openfile','openfolder','importws','dbexport','exportws','exportnotes','exportprof','copyselection','copyapi','docdownload','dbimport','importprof','visit','book'].includes(k2)||seen.has(k2+':'))continue
 seen.add(k2+':');restore(state);try{perform(next,el);audit();n++}catch(e){errors.push([next,e.message])}
 }
 }catch(e){errors.push([sceneName,a,e.message])}
 }
}
console.log('actions checked',n,'issues',JSON.stringify(errors),'icons',missingIcons)
if(errors.length||missingIcons.size)throw Error('actions failed')
