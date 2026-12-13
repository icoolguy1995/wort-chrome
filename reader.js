const db=chrome.storage.local
let prefs=defaults, hoverTimer, leaveTimer, current, version=0
let queue=Promise.resolve()
const cache=new Map()
const host=document.createElement('div')
const shadow=host.attachShadow({mode:'closed'})
shadow.innerHTML=`<style>
:host{all:initial!important;left:var(--wort-x,0px)!important;top:var(--wort-y,0px)!important;position:fixed!important;z-index:2147483647!important}
aside{box-sizing:border-box;width:min(342px,94vw);max-height:48vh;overflow:auto;overscroll-behavior:contain;border-radius:18px;border:1px solid #87999544;padding:15px 17px;background:#fff;color:#152720;box-shadow:0 10px 38px #091c272e;font:15px/1.45 system-ui;animation:show .12s ease-out}
.dark{background:#152222;color:#f1faf7}
header{display:flex;align-items:center;gap:6px}
b{flex:1;overflow-wrap:anywhere;font: bold 22px Georgia}
button{color:inherit;background:transparent;border:none;cursor:pointer;font-size:20px;padding:4px}
button:hover,small{color:#087964}.dark button:hover,.dark small{color:#74dfc3}
small{font:bold 11px system-ui;letter-spacing:1px}
div{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:6px}
footer{opacity:.68;font-size:12px;margin-top:10px}
aside.lesson{width:min(394px,94vw);padding:17px 19px;--accent:#086e59;--tint:#edf7f3;--line:#142f281c;scrollbar-width:thin}
.lesson.dark{--accent:#86e5c7;--tint:#203833;--line:#eefff124}
.lesson header{margin-top:5px}
.lesson b{font:600 25px/1.16 Georgia,serif;letter-spacing:-.4px}
.lesson button{border-radius:10px;min-width:32px}
.lesson button:hover{background:var(--tint)}
.lesson button:disabled{opacity:.5}
.lesson section{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
.lesson p{margin:4px 0 0;line-height:1.42}
.lesson .gloss{color:var(--accent);font:600 17px/1.3 system-ui}
.lesson .features{opacity:.78;font-size:13px}
.lesson .example{padding:12px 14px;background:var(--tint);border:0;border-radius:12px}
.lesson .de{font-weight:600}
.lesson .en{opacity:.78;font-size:14px}
.lesson footer{display:flex;justify-content:space-between;font-size:11px;margin-top:14px}
.lesson kbd{font:600 11px system-ui}
@media(prefers-reduced-motion:reduce){aside{animation:none}}
@keyframes show{from{opacity:0;transform:translateY(3px)}}
</style><aside><small></small><header><b></b><button title="Listen in German">🔊</button><button title="Save word">☆</button></header><div aria-live="polite"></div><footer>Shift · Grammar　⌥ · Full post　Esc · Close</footer></aside>`
const [panel,label,title,speak,star,answer]=shadow.querySelectorAll('aside,small,b,button,div')
const footer=shadow.querySelector('footer')
const normalFooter=footer.textContent
function part(parent,tag,text,cls=''){
 const el=document.createElement(tag)
 el.className=cls;el.textContent=text;parent.append(el)
 return el
}
function renderLesson(item,result){
 const {headword,meaning,grammar,context,german,english}=result
 title.textContent=headword
 label.textContent='WORT  /  GRAMMAR'
 answer.textContent=''
 part(answer,'p',meaning,'gloss')
 part(answer,'p',grammar,'features')
 const usage=part(answer,'section','')
 part(usage,'small','IN THIS POST')
 if(item.request.parts)part(usage,'p',item.request.parts,'de')
 part(usage,'p',context)
 const sample=part(answer,'section','','example')
 part(sample,'small','EXAMPLE')
 part(sample,'p',german,'de').lang='de'
 part(sample,'p',english,'en')
 item.meaning=[headword+' · '+meaning,grammar,context,german,english].join('\n')
}
const engine=nanoEngine()
const release=engine.release
function closeCard(){
 clearTimeout(hoverTimer);clearTimeout(leaveTimer);leaveTimer=null
 engine.cancel();current=null;version++;host.remove()
}
function reset(){
 closeCard();release();cache.clear()
}
db.get(defaults).then(p=>prefs=p)
chrome.storage.onChanged.addListener(changes=>{
 for(const k in defaults)if(k in changes){
  prefs[k]=changes[k].newValue??defaults[k]
  if(!prefs.enabled)reset()
  if(k==='idle')release()
 }
 if(current && vocabKey(current.lemma??current.word) in changes)star.textContent=changes[vocabKey(current.lemma??current.word)].newValue?'★':'☆'
})
addEventListener('pagehide',reset)
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
function position(){
 if(!current)return
 const r=current.rect
 const below=innerHeight-r.bottom-12,above=r.top-12
 const lesson=current.mode==='ai'
 panel.style.maxHeight=lesson?Math.max(80,Math.min(innerHeight*.76,Math.max(above,below)))+'px':''
 const h=panel.offsetHeight
 host.style.setProperty('--wort-x',Math.max(4,Math.min(innerWidth-panel.offsetWidth-6,r.left-16))+'px','important')
 host.style.setProperty('--wort-y',Math.max(4,(lesson?below>=above:r.bottom+h+10<innerHeight)?r.bottom+5:r.top-h-5)+'px','important')
}
speak.onclick=()=>{
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('de'))
 if(!voice){answer.textContent='Install a local German system voice to listen.';position();return}
 const speech=new SpeechSynthesisUtterance(current.lemma??current.word)
 speech.lang=voice.lang;speech.voice=voice;speech.rate=.88;speechSynthesis.speak(speech)
}
star.onclick=async()=>{
 const item=current,key=vocabKey(item.lemma??item.word)
 if(star.textContent==='★')await db.remove(key)
 else await db.set({[key]:{word:item.lemma??item.word,meaning:item.meaning||'',date:Date.now()}})
}
function offerActivation(item,id,error){
 const activate=document.createElement('button')
 activate.textContent='Enable Gemini Nano on X'
 activate.style.cssText='display:block;font:600 14px system-ui;margin-top:8px;padding:8px 14px;background:#087964;color:white;border-radius:20px'
 answer.textContent='Chrome needs a click to start this model here.'
 answer.append(activate)
 activate.onclick=()=>{
  if(id!==version)return
  answer.textContent='Starting…'
  queue=run(item,id,true)
 }
}
async function run(item,id,clicked=false){
 if(id!==version)return
 const request=item.request
 const key=JSON.stringify(request)
 try{
  let result=cache.get(key)
  if(!result){
   try{
    result=await engine.translate(request,prefs.idle)
   }catch(e){
    if(id!==version)return
    if(!clicked&&e.name==='NotAllowedError')return offerActivation(item,id,e)
    if(e.name==='QuotaExceededError')throw e
    const response=await chrome.runtime.sendMessage({type:'wort-local',request})
    if(!response?.result)throw e
    result=response.result
   }
   if(id!==version)return
   if(!result)throw new Error('Empty response')
   if(cache.size>=200)cache.delete(cache.keys().next().value)
   cache.set(key,result)
  }
  if(item.mode==='ai')renderLesson(item,result)
  else{
   answer.textContent=result
   if(item.mode!=='post')item.meaning=result
  }
  star.disabled=false
 }catch(e){
  if(id===version)answer.textContent=e.name==='QuotaExceededError'?'This post is too long for Nano. Hover over individual words instead.':'Gemini Nano could not respond ('+e.name+'). Open Wort → Open in a tab, check Nano is ready and leave that tab open. Then hover again.'
 }finally{
  if(id===version)position()
 }
}
function show(item){
 if(!item.node.isConnected||!prefs.enabled)return closeCard()
 engine.cancel()
 const id=++version
 const full=item.mode==='post'
 label.textContent='WORT   /   '+({post:'FULL POST',ai:'GERMAN TUTOR',word:'NANO · DE → EN'})[item.mode]
 const request=item.request=requestFor(item)
 item.lemma=request.parts?request.word:item.word
 title.textContent=item.lemma
 if(request.parts)label.textContent='WORT   /   '+request.parts
 panel.className=Number(getComputedStyle(document.body).backgroundColor.match(/\d+/)?.[0])<120?'dark':''
 const lesson=item.mode==='ai'
 footer.textContent=lesson?'':normalFooter
 if(lesson){
  panel.className+=' lesson'
  part(footer,'kbd','Release Shift for quick view')
  part(footer,'kbd','Esc · Close')
  const quick=cache.get(JSON.stringify({...request,mode:'word'}))
  answer.textContent=''
  if(quick)part(answer,'p',quick)
  part(answer,'p','Reading the sentence…','features')
 }else answer.textContent='Translating…'
 star.hidden=full;star.disabled=true;star.textContent='☆'
 const key=vocabKey(item.lemma??item.word)
 db.get(key).then(data=>{if(id===version)star.textContent=data[key]?'★':'☆'})
 document.documentElement.append(host);panel.scrollTop=0;position()
 speechSynthesis.getVoices()
 queue=queue.then(()=>run(item,id))
}
const segmenter=new Intl.Segmenter('de',{granularity:'word'})
function pick(e){
 const post=e.target.closest?.('[data-testid="tweetText"],article [lang],article [dir=auto]')
 if(!post||e.target.closest('a,button,[contenteditable=true]')||post.closest('[contenteditable=true]'))return
 const caret=document.caretPositionFromPoint?.(e.clientX,e.clientY) ?? document.caretRangeFromPoint?.(e.clientX,e.clientY)
 const node=caret?.offsetNode??caret?.startContainer
 if(node?.nodeType!==3||!post.contains(node))return
 const segments=segmenter.segment(node.data)
 const index=caret.offset??caret.startOffset
 for(const offset of [index,index-1]){
  const part=segments.containing(offset)
  if(!part?.isWordLike||!/[a-zäöüß]/i.test(part.segment))continue
  const range=new Range()
  range.setStart(node,part.index);range.setEnd(node,part.index+part.segment.length)
  for(const rect of range.getClientRects()){
   if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)
    {
     const before=new Range()
     before.setStart(post,0);before.setEnd(node,part.index)
     return {node,index:part.index,word:part.segment,rect,post:post.textContent,offset:before.toString().length}
    }
  }
 }
}
const mode=e=>e.altKey?'post':e.shiftKey?'ai':'word'
function changeMode(e){
 if(!current||current.mode===mode(e))return
 current={...current,mode:mode(e)}
 clearTimeout(hoverTimer);show(current)
}
function leave(){
 if(!current||leaveTimer)return
 clearTimeout(hoverTimer)
 leaveTimer=setTimeout(closeCard,220)
}
host.onmouseenter=()=>{clearTimeout(leaveTimer);leaveTimer=null}
host.onmouseleave=leave
document.addEventListener('mousemove',e=>{
 if(!prefs.enabled||e.target===host)return
 if(e.buttons)return closeCard()
 const item=pick(e)
 if(!item)return leave()
 clearTimeout(leaveTimer);leaveTimer=null
 if(current?.node===item.node&&current.index===item.index)return changeMode(e)
 closeCard();leaveTimer=null
 current={...item,mode:mode(e)}
 hoverTimer=setTimeout(()=>show(current),prefs.delay)
},{passive:true,capture:true})
for(const type of ['keydown','keyup'])document.addEventListener(type,e=>{
 if(e.key==='Escape')closeCard()
 else if(['Alt','Shift'].includes(e.key))changeMode(e)
})
document.addEventListener('mousedown',e=>{if(e.target!==host)closeCard()},true)
document.addEventListener('scroll',e=>{if(e.target===document||e.target.contains?.(current?.node??null))closeCard()},true)
document.addEventListener('mouseleave',closeCard)
addEventListener('resize',closeCard)

chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(message==='wort-status')reply({posts:document.querySelectorAll('[data-testid="tweetText"],article [lang]').length,version:chrome.runtime.getManifest().version})
})
