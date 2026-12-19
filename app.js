'use strict';
const $=id=>document.getElementById(id)
const picker=[...document.querySelectorAll('.picker a')]
let current, last, demo=false, transfer,active,version=0
const rounds=(n,d=3)=>n===0?'0':Math.abs(n)<.001?Number(n.toPrecision(3)).toString():Number(n.toFixed(d)).toString()
function trend(a,b,c,d,e){
 const t=[0,d,d+e],mean=(2*d+e)/3
 return [a,b,c].reduce((s,v,i)=>s+(t[i]-mean)*Math.log(v),0)/t.reduce((s,x)=>s+(x-mean)**2,0)
}
function renal(a,b,c,d){return [a<=4?1:a<7?2:3,b>=50?1:b>0?2:3,c>=7?1:c>4?2:3,d+1]}
const choices=(name,i)=>active===15&&i===3?['Entirely beyond a polar line','Crosses a polar line only','Over half across, crosses axial midline or entirely between lines']:active===15&&i===4?['Anterior','Posterior','Indeterminate']:name==='CHA₂DS₂-VA'&&i===2?['Under 65','65–74','75 or older']:name==='Duke treadmill score'&&i===2?['None','Nonlimiting','Exercise-limiting']:null
function field([label,min,max,example],i){
 const k='v'+i,opt=choices(current.name,i)
 const unit=label.match(/ \(([^()]+)\)$/)?.[1]||''
 const title=label.replace(/ \([^()]+\)$/,'')
 if(unit==='yes/no')return '<div class="field" role="group" aria-labelledby="label'+i+'"><span id="label'+i+'">'+title+'</span><div class="switch">'+['No','Yes'].map((x,j)=>'<label><input type="radio" name="'+k+'" value="'+j+'">'+x+'</label>').join('')+'</div></div>'
 if(opt)return '<label class="field">'+title+'<span class="control"><select id="'+k+'"><option value="">Choose</option>'+opt.map((x,j)=>'<option value="'+j+'">'+x+'</option>').join('')+'</select></span></label>'
 const integer=unit==='integer'
 return '<label class="field">'+title+'<span class="control"><input id="'+k+'" type="text" autocomplete="off" inputmode="'+(integer?'numeric':min<0?'text':'decimal')+'" placeholder="'+(integer||unit==='fraction'?min+'–'+max:'Enter value')+'" maxlength="18"><span class="unit">'+(integer?'':unit)+'</span></span></label>'
}
function raw(i){return $('v'+i)?.value??document.querySelector('[name=v'+i+']:checked')?.value??''}
function set(i,v){if($('v'+i))$('v'+i).value=v;else document.querySelectorAll('[name=v'+i+']').forEach(e=>e.checked=String(v)===e.value)}
function cross(name,[a,b,c,d,e]){
 if(active===8&&a>b)return 'Free PSA exceeds total PSA. Check both concentrations.'
 if(active===9&&(!(a<b&&b<c)||d+e<3||d+e>12))return 'Use a rising series spanning 3 to 12 months.'

 if(active===4&&a+b===0)return 'At least one measured volume must be above zero.'
 if(active===5&&a>b)return 'Night volume cannot exceed the 24-hour total.'
 if(active===7&&a>b*(c+1)+1e-8)return 'Check night volume against maximum void size and number of voids.'
 return ''
}
function calculate(){
 for(const el of document.querySelectorAll('#fields select')){
  const label=el.closest('label')
  let text=label.querySelector('small')
  if(!text){text=document.createElement('small');label.append(text)}
  text.textContent=el.value===''?'':el.selectedOptions[0].textContent
 }

 version++;$('fields').inert=demo;if($('quick'))$('quick').inert=demo;$('breakdown').replaceChildren();$('mode').hidden=!demo;$('clear').textContent=demo?'Start blank':'Clear';last=null;transfer=null;$('copy').disabled=true;$('copy').textContent='Copy result';$('pair').hidden=true;$('value').textContent='';$('summary').textContent=''
 const nums=[];let error='',missing=0
 current.fields.forEach(([label,min,max],i)=>{
  const rawValue=raw(i).trim().replace('−','-'),x=Number(rawValue)
  const invalid=rawValue!==''&&(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(rawValue)||!Number.isFinite(x)||x<min||x>max||(label.endsWith('(integer)')&&!Number.isInteger(x)))
  $('v'+i)?.setAttribute('aria-invalid',String(invalid))
  if(invalid&&!error)error=label.replace(' (integer)','')+' requires '+(label.endsWith('(integer)')?'a whole number':'a value')+' from '+min+' to '+max+'.'
  if(rawValue==='')missing++
  nums.push(x)
 })
 if(!missing&&!error)error=cross(current.name,nums)
 $('status').textContent=error?'Check measurements':demo?'Example result':missing?'Measurements':'Result'
 if(error||missing){$('summary').textContent=error||('Complete '+missing+' more '+(missing===1?'field':'fields')+' to calculate.');return}
 const result=functions[active](...nums)
 if(!Number.isFinite(result)){$('summary').textContent='Check the values and units.';return}
 explain(nums,result);last=rounds(result)+' '+current.unit+(active===15?' · '+result+['a','p','x'][nums[4]]+(nums[5]?'h':''):'')
 $('value').textContent=rounds(result);$('summary').textContent=' '+current.unit
 $('copy').disabled=false
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('value').animate([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:180})
 const pair=(id,values,text)=>{transfer={id,values,demo};$('pair').hidden=false;$('pair').textContent=text+' →'}
 if(current.name==='Prostate volume'&&result>=.1&&result<=1500)pair(0,[null,rounds(result,9)],'Use this volume for PSA density')
 if(['Bladder outlet obstruction index','Bladder contractility index'].includes(current.name))pair(5-active,nums,active===2?'Calculate contractility':'Calculate outlet obstruction')
}
function show(idx,carry){
 active=idx;current=models[idx];demo=carry?.demo??false;const m=current
 picker.forEach((e,i)=>Number(e.dataset.i)===idx?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'))
 document.title=m.name+' · Urofold'
 $('title').textContent=m.name;$('purpose').textContent=m.purpose;$('hint').textContent=m.limit
 $('fields').innerHTML=m.fields.map(field).join('')
 $('equation').textContent=m.formula
 $('paper').href=m.url;$('paper').textContent=(m.title.length>145?(m.title.slice(0,140).split(' ').slice(0,-1).join(' ')+'…'):m.title)+' ↗';$('paper').title=m.title;$('ref').textContent=m.cite;$('loc').textContent=m.locator
 if(carry?.demo)m.fields.forEach((f,i)=>set(i,f[3]));if(carry)carry.values.forEach((v,i)=>{if(v!==null)set(i,v)})
 calculate()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('work').animate([{opacity:.98,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:240})
}
function go(i){
 if(location.protocol==='file:'){show(i,transfer?.selected?transfer:null);return}
 history.pushState(null,'','../'+models[i].slug+'/');route();$('title').focus()
}
addEventListener('popstate',()=>{transfer=null;route()})
function route(){
 const id=Math.max(0,models.findIndex(m=>location.pathname.split('/').includes(m.slug)))
 const carry=transfer?.id===id&&transfer?.selected?transfer:null;show(id,carry)
}
$('pair').onclick=()=>{if(transfer){transfer.selected=true;go(transfer.id)}}
$('example').onclick=()=>{current.fields.forEach((f,i)=>set(i,f[3]));demo=true;calculate()}
$('clear').onclick=()=>{show(active);$('fields').querySelector('input,select')?.focus({preventScroll:true})}
$('fields').oninput=()=>{calculate()}
$('copy').onclick=async()=>{
 if(last===null)return
 const v=version,text=diaryText||(demo?'Example · ':'')+current.name+' — '+last+'\n'+current.fields.map(([l],i)=>l+' '+(l.includes('yes/no')?(raw(i)==='1'?'Yes':'No'):$('v'+i)?.selectedOptions?.[0]?.textContent??raw(i))).join(' · ')+'\n'+current.url
 try{await navigator.clipboard.writeText(text);if(v===version)$('copy').textContent='Copied'}catch{if(v===version){const range=document.createRange();range.selectNodeContents($('readout'));getSelection().removeAllRanges();getSelection().addRange(range);$('copy').textContent='Select and copy'}}
}
addEventListener('hashchange',()=>{route();$('title').focus({preventScroll:true});if(innerWidth<761)$('work').scrollIntoView({block:'start'})})
addEventListener('pageshow',e=>{if(e.persisted)show(active)})
route()

function explain([a,b,c,d,e,f,g,h],r){
 const box=$('breakdown'),fmt=x=>rounds(x,3)
 const facts=(...pairs)=>pairs.map(([l,v])=>'<div class="fact"><span>'+l+'</span><b>'+v+'</b></div>').join('')
 const segments=(arr,lab)=>'<div class="meter" aria-label="'+lab+'">'+arr.map(x=>'<i style="flex:'+x+'"></i>').join('')+'</div>'
 const split=(values,labels)=>segments(values,'Relative contributions')+facts(...values.map((v,i)=>[labels[i],fmt(v)]))
 const rule=(x,y,xlab,ylab,unit='mm')=>{
  const w=240/Math.max(x,y,1)
  return '<div class="rule">'+[[x,xlab],[y,ylab]].map(([z,l])=>'<div><div>'+l+' <b>'+fmt(z)+' '+unit+'</b></div><svg viewBox="0 0 252 15" aria-hidden="true"><path d="M4 8H248" stroke="currentColor" opacity=".15"/><path d="M4 2V14M4 8H'+(4+z*w)+'m0 -6v12" stroke="currentColor" stroke-width="2.5"/></svg></div>').join('')+'</div>'
 }
 const ring=(n,label)=>{
   const size=226.195
   return '<div class="dial"><svg viewBox="0 0 86 86" aria-hidden="true"><circle cx="43" cy="43" r="36" fill="none" stroke="currentColor" opacity=".12" stroke-width="8"/><circle cx="43" cy="43" r="36" fill="none" stroke="currentColor" transform="rotate(-90 43 43)" stroke-dasharray="'+size+'" stroke-dashoffset="'+(size*(1-n/100))+'" stroke-width="8" class="dialline"/></svg><div><b>'+fmt(n)+'%</b><br>'+label+'</div></div>'
 }
 const marks=n=>'<div class="marks">'+Array.from({length:n},(_,i)=>'<span class="'+(i<r?'on':'')+'">'+(i+1)+'</span>').join('')+'</div>'
 let body=''
 if(active===8)body=ring(r,'Free')
 if(active===9)body=facts(['Fit slope',fmt(trend(a,b,c,d,e))+' / month'],['Duration',fmt(d+e)+' months'])
 if(active===10)body=facts(['Equivalent volume',rounds(r/1000,5)+' mL'])
 if(active===11)body=facts(['Urate U/P',fmt(a/c)],['Creatinine U/P',fmt(d/b)])
 if(active===12)body=facts(['Coefficient','0.71'],['Measured axes',[a,b,c].join(' × ')+' mm'])
 if(active===13)body=facts(['Difference',fmt(abs(a-b))+' mL'],['Smaller side',a===b?'Equal':a<b?'Right':'Left'])
 if(active===14)body=facts(['Total',fmt(a*b)+' million'],['Motile fraction',fmt(c)+'%'])
 if(active===15)body=facts(['R + E + N + L',renal(a,b,c,d).join(' + ')],['With descriptors',r+['a','p','x'][e]+(f?'h':'')])
 switch(current.name){
 case 'Voiding efficiency':body=ring(r,'Emptied')+facts(['Starting volume',fmt(a+b)+' mL']);break
 case 'Nocturnal polyuria index':body=ring(r,'Night share')+facts(['Daytime',fmt(b-a)+' mL']);break
 case 'Nocturia index':body=facts(['Night volume',fmt(a)+' mL'],['Largest void',fmt(b)+' mL']);break
 case 'Nocturnal bladder capacity index':body=facts(['Observed',fmt(c)],['Predicted',fmt(a/b-1)]);break
 case 'PSA density':body=facts(['PSA',fmt(a)+' ng/mL'],['Gland volume',fmt(b)+' mL']);break
 case 'Prostate volume':body=facts(['AP',fmt(a/10)+' cm'],['Length',fmt(b/10)+' cm'],['Width',fmt(c/10)+' cm']);break
 case 'Bladder outlet obstruction index':case 'Bladder contractility index':body=facts(['BOOI',fmt(a-2*b)],['BCI',fmt(a+5*b)]);break
 }
 box.innerHTML=body
}


function drawStudy(){
 $('tech').textContent=notes[active];$('reading').href=extra[active]
 if(active>=8){
 $('study').textContent=active<=9?'PSA laboratory':active===15||active<12?'Upper tract':'Andrology'
 $('linkvolume').hidden=true
 const path=active<=9?'M15 116H205M30 124V16M32 101L104 83L180 30M31 98v6m73-24v6m76-59v6':active===15||active<12?'M149 24C84 -10 35 40 59 99S133 149 138 117S98 85 130 68S182 39 149 24ZM49 38H179M49 105H179':'M93 80a32 49 20 1 1 0 -1M182 80a32 49 -20 1 1 0 -1'
 $('sketch').innerHTML='<svg viewBox="0 0 220 150"><path d="'+path+'" fill="none" stroke="#15697a" stroke-width="4" stroke-linecap="round"/></svg>';return}
 if(active>=4){$('study').textContent=active===4?'Free uroflowmetry':'Frequency–volume chart';$('linkvolume').hidden=true;$('sketch').innerHTML='<svg viewBox="0 0 220 150" aria-hidden="true">'+[32,62,99,55,41,87,32,68,117].map((v,i)=>'<rect rx="5" x="'+(10+22*i)+'" y="'+(142-v)+'" width="15" height="'+v+'" fill="'+(i>5?'#18807c':'#9cbfe6')+'"/>').join('')+'</svg>';return}
 $('study').textContent=active<2?'Prostate imaging':'Male pressure–flow study'
 $('linkvolume').hidden=active!==0
 const chart=active<2?Array.from({length:12},(_,i)=>'<ellipse cx="110" cy="80" rx="'+(79-i*4.6)+'" ry="54" transform="rotate('+(i*8-18)+' 110 80)" fill="#5288eb" fill-opacity=".035" stroke="#699ee0" stroke-width="1.2"/>').join('')+
 '<g transform="rotate(-18 110 80)" stroke="#0c4492" stroke-width="2" fill="none"><path d="M110 22V138M105 22H115M105 138H115"/><path d="M28 80H192M28 75V85M192 75V85"/><path d="M65 37L155 123M60 42L70 32M150 128L160 118"/></g>':
 '<g stroke="#3b7ac8" stroke-width="3" fill="none"><path d="M10 67C47 66 36 12 95 27S157 64 210 67"/><path d="M10 142C78 142 74 98 106 98S171 142 210 142"/><path d="M106 12V150" stroke-dasharray="4 5" stroke-width="1.5"/></g><g fill="#12498e"><circle cx="106" cy="30" r="5"/><circle cx="106" cy="98" r="5"/></g>'
 $('sketch').innerHTML='<svg viewBox="0 0 220 160">'+chart+'</svg>'
}
$('linkvolume').onclick=()=>{go(1)}
const studyShow=show
show=function(...args){studyShow(...args);drawStudy()}
drawStudy()
$('fields').addEventListener('focusin',e=>{
 const index=Number(e.target.id.slice(1))
 $('sketch').querySelectorAll('path').forEach((p,i)=>p.style.strokeWidth=(active===1||active>=2)&&i===index?'5':'2')
})
$('fields').addEventListener('focusout',()=>{$('sketch').querySelectorAll('path').forEach(p=>p.style.strokeWidth='')})

document.querySelector(".skip").onclick=e=>{e.preventDefault();$("title").focus()}
function reflectInputs(){
 const invalid=Array.from(document.querySelectorAll('#fields [aria-invalid="true"]'))
 document.querySelectorAll('.inlineIssue').forEach(e=>e.remove())
 for(const node of invalid){
  const issue=document.createElement('span')
  issue.className='inlineIssue'
  issue.textContent=$('summary').textContent
  const row=node.closest('.field')
  if(row&&node===invalid[0])row.append(issue)
 }
}
new MutationObserver(reflectInputs).observe($('summary'),{childList:true})

let diaryText=''
if($('diary')){
 const panel=document.createElement('section')
 panel.className='diary-report'
 panel.setAttribute('aria-live','polite')
 $('diary').after(panel)
 const resetReport=()=>{panel.replaceChildren();panel.hidden=true;diaryText=''}
 resetReport()
 const clearDiary=()=>{resetReport();for(const k of ['day','night','am'])$(k).value='';$('feedback').textContent='';$('diary').open=false}
 for(const k of ['example','clear'])$(k).addEventListener('click',clearDiary)
 $('diary').addEventListener('input',()=>{resetReport();if(demo)show(active);current.fields.forEach((_,i)=>set(i,''));calculate();$('feedback').textContent=''})
 $('fill').onclick=()=>{
  resetReport()
  const parse=k=>$(k).value.trim()?$(k).value.trim().split(/\s+/).map(v=>/^\d+(?:\.\d+)?$/.test(v)?Number(v):NaN):[]
  const day=parse('day'),night=parse('night'),am=parse('am'),all=day.concat(night,am)
  if(night.length>60||!day.length||am.length!==1||all.length>150||all.some(v=>!(v>0&&v<=5000))){
   $('feedback').textContent='Enter up to 60 night voids. Enter daytime volumes and one morning volume. Use positive mL values separated by spaces.';return
  }
  const sum=a=>Number(a.reduce((s,x)=>s+x,0).toFixed(6))
  const total=sum(all),nuv=sum(night.concat(am)),peak=Math.max(...all)
  if(total>20000||nuv>15000||nuv<1||peak<1){$('feedback').textContent='Check volumes in mL. Night total must be 1–15,000 mL, day and night together at most 20,000 mL.';return}
  if(demo)show(active)
  set(0,sum(night.concat(am)));set(1,active===5?sum(all):Math.max(...all));if(active===7)set(2,night.length)
  calculate();$('feedback').textContent=last===null?'Check the calculated totals below.':all.length+' voids • '+sum(all)+' mL in 24 hours • '+night.length+' night awakenings'
  if(last===null)return
  const rows=[['Night share',rounds(functions[5](nuv,total))+'%'],['Nocturia index',rounds(functions[6](nuv,peak))+' ×'],['Capacity index',rounds(functions[7](nuv,peak,night.length))]]
  const heading=document.createElement('h3')
  heading.textContent='24-hour diary'
  panel.append(heading)
  for(const [label,value] of rows){
   const line=document.createElement('div'),num=document.createElement('strong')
   num.textContent=value;line.append(label,num);panel.append(line)
  }
  const note=document.createElement('p')
  note.textContent=nuv+' mL overnight including '+am[0]+' mL on waking · '+peak+' mL largest void · '+night.length+' night voids'
  panel.append(note);panel.hidden=false
  diaryText='24-hour diary · '+total+' mL total\n'+note.textContent+'\n'+rows.map(r=>r.join(' ')).join(' · ')+'\n'+current.url
 }
 $('fields').addEventListener('input',clearDiary)
}
