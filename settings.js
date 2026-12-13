const el=id=>document.getElementById(id)
for(const button of document.querySelectorAll('[data-model]')){
 const id=button.dataset.model,[api,opts]=models[id],status=el(id)
 async function check(){
  try{
   const state=await api.availability(opts)
   status.textContent=({available:'Ready',downloadable:'Download required',downloading:'Downloading…',unavailable:'Unavailable in this browser'})[state]
   button.hidden=['available','unavailable'].includes(state)
  }catch{status.textContent='Unavailable · check Chrome version';button.hidden=true}
 }
 button.onclick=async()=>{
  button.disabled=true
  status.textContent='Preparing…'
  try{
   const session=await api.create({...opts,monitor(m){m.addEventListener('downloadprogress',e=>status.textContent=Math.round(e.loaded*100)+'%')}})
   session.destroy()
   await check()
  }catch(e){status.textContent='Setup failed · '+e.name+'. Check free space and connection.'}
  finally{button.disabled=false}
 }
 check()
}
const db=chrome.storage.local
db.get(defaults).then(p=>{
 for(const id in defaults){
  const field=el(id),toggle=id==='enabled'
  field[toggle?'checked':'value']=p[id]
  field.onchange=()=>db.set({[id]:toggle?field.checked:Number(field.value)})
 }
})
async function render(){
 const words=Object.entries(await db.get(null)).filter(([k])=>k.startsWith('word:')).sort((a,b)=>b[1].date-a[1].date)
 el('count').textContent='Saved words · '+words.length
 el('list').textContent=words.length?'':'Click ☆ beside a translation to save it here.'
 for(const [key,{word,meaning}] of words){
  const row=document.createElement('article'),title=document.createElement('div'),detail=document.createElement('small'),remove=document.createElement('button')
  title.textContent=word;detail.textContent=meaning;title.append(detail)
  remove.textContent='Remove';remove.onclick=()=>db.remove(key)
  row.append(title,remove);el('list').append(row)
 }
}
chrome.storage.onChanged.addListener(render)
render()
async function connection(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
 try{
  const result=await chrome.tabs.sendMessage(tab.id,'wort-status')
  el('connection').textContent='Wort '+result.version+' · Connected to X · '+(result.posts?'Post text detected':'Waiting for post text')
 }catch{
  el('connection').textContent='Wort 1.2.0 · Open or refresh X to connect. Check site access if this persists.'
 }
}
connection()

// A full extension tab can provide local models when a site's policy limits them.
if(innerWidth>400 || location.search==='?local'){
 const local=nanoEngine()
 let pending=Promise.resolve()
 window.addEventListener('pagehide',local.release)
 async function processRequest({request}){
  const {idle}=await db.get(defaults)
  return local.translate(request,idle)
 }
 chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(message.type!=='wort-local'||!/^https:\/\/(www\.)?x\.com\//.test(sender.url))return
  pending=pending.then(()=>processRequest(message)).then(result=>reply({result}),()=>reply({error:true}))
  return true
 })
}
