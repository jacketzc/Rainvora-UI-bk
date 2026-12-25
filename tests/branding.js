// Verify the generated offline entry, including the assets that Lucide audits skip.
let passes=0
function check(value,label){
 if(!value)throw Error('FAIL '+label)
 passes++
}
const css=$('style').textContent
const embedded='background-image:url("data:image/svg+xml;base64,'
const apps=['home','ssh','web','edit','db']
check($('link[rel="icon"]').getAttribute('href').startsWith('data:image/svg+xml;base64,'),'favicon')
check($('.ws-title .rv-wordmark')?.textContent==='Rainvora','home wordmark')
for(const theme of ['light','dark']){
 S.theme=theme
 render(false)
 for(const variant of ['logo','wordmark']){
  check(css.includes(`:root[data-theme="${document.documentElement.dataset.theme}"] .rv-${variant}{${embedded}`),'embedded '+theme+' '+variant)
 }
}
for(const app of apps){
 check(css.includes(`.rv-icon[data-app="${app}"]{${embedded}`),'embedded '+app)
 $('.rail .logo').click()
 const entry=$(`.launch [data-a="tool:${app}"]`)
 check(entry?.querySelector('.rv-icon')?.dataset.app===app,'switcher '+app)
 entry.click()
 const icon=$('.rail .logo .rv-icon')
 check(icon.dataset.app===app&&icon.style.width==='31px'&&icon.style.height==='31px','rail '+app)
}
goCenter()
for(const app of apps)check($(`.launchpage .item .rv-icon[data-app="${app}"]`),'tool center '+app)
perform('about')
check($('#modal .rv-logo')?.textContent==='Rainvora','about logo')
console.log(passes,'branding checks passed')
