(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var KEY='gcp-handbook-done-v1',SKEY='gcp-handbook-self-v1',TKEY='gcp-handbook-theme';
function ls(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}}
function lw(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var done=ls(KEY,{}),self=ls(SKEY,{});
var boxes=$$('input[data-q]');
function upd(){var n=boxes.filter(function(b){return b.checked}).length;
 $('#pbar').style.width=(100*n/boxes.length)+'%';$('#ptxt').textContent=n+' / '+boxes.length+' mastered';}
boxes.forEach(function(b){b.checked=!!done[b.dataset.q];
 b.addEventListener('change',function(){if(b.checked)done[b.dataset.q]=1;else delete done[b.dataset.q];lw(KEY,done);upd()})});
upd();
/* quiz mode */
var qb=$('#quizbtn');
function quiz(on){document.body.classList.toggle('quiz',on);qb.setAttribute('aria-pressed',on);if(!on)$$('.ans.show').forEach(function(a){a.classList.remove('show')})}
qb.addEventListener('click',function(){quiz(!document.body.classList.contains('quiz'))});
$$('.ans').forEach(function(a){a.addEventListener('click',function(){a.classList.add('show')});
 a.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){a.classList.add('show');e.preventDefault()}})});
/* overlays */
function open(id){$$('.overlay').forEach(function(o){o.classList.remove('open')});var o=$('#'+id);o.classList.add('open');return o}
function closeAll(){$$('.overlay').forEach(function(o){o.classList.remove('open')})}
$$('.overlay').forEach(function(o){o.addEventListener('click',function(e){if(e.target===o)closeAll()});
 var x=$('.x',o);if(x)x.addEventListener('click',closeAll)});
/* theme */
function theme(t){if(t==='dark')document.documentElement.setAttribute('data-theme','dark');else document.documentElement.removeAttribute('data-theme');
 try{localStorage.setItem(TKEY,t)}catch(e){}}
var t0=null;try{t0=localStorage.getItem(TKEY)}catch(e){}
if(!t0&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)t0='dark';
theme(t0||'light');
$('#themebtn').addEventListener('click',function(){theme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark')});
/* search index */
var idx=[];
$$('section.chap').forEach(function(ch){
 var cn=$('h2',ch).textContent,num=ch.id.replace('ch','');
 $$('h3,h4,h5',ch).forEach(function(h){
  if(h.closest('.q'))return;
  var sec=h.closest('.sec,.call,.card,.fig,section')||h;
  if(!h.id)h.id='h-'+ch.id+'-'+idx.length;
  idx.push({id:h.id,t:h.textContent.trim(),x:(sec.textContent||'').replace(/\s+/g,' ').slice(0,600),c:'Ch '+num+' · '+cn})});
 $$('.q',ch).forEach(function(q){idx.push({id:q.id,t:$('h4',q).textContent.trim(),x:q.textContent.replace(/\s+/g,' '),c:'Ch '+num+' · '+$('.qb',q).textContent.replace(/\u00a0/g,' ')})});
});
function esc(s){return s.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function search(){
 var q=$('#sbox').value.trim().toLowerCase(),out=$('#sres');
 if(q.length<2){out.innerHTML='<p style="color:#46526b">Type at least 2 letters. Try: RAG, IAM, drift, CFO, Vertex, cost.</p>';return}
 var words=q.split(/\s+/),res=[];
 idx.forEach(function(e){var T=e.t.toLowerCase(),X=e.x.toLowerCase(),s=0;
  for(var i=0;i<words.length;i++){var w=words[i];if(T.indexOf(w)>-1)s+=5;else if(X.indexOf(w)>-1)s+=1;else{s=0;break}}
  if(s)res.push({e:e,s:s})});
 res.sort(function(a,b){return b.s-a.s});
 out.innerHTML=res.slice(0,30).map(function(r){var e=r.e,p=e.x.toLowerCase().indexOf(words[0]),sn=p>-1?e.x.slice(Math.max(0,p-50),p+110):e.x.slice(0,120);
  return '<a href="#'+e.id+'" data-go="'+e.id+'"><b>'+esc(e.t)+'</b><small>'+esc(e.c)+' — '+esc(sn)+'</small></a>'}).join('')||'<p>No matches.</p>';
}
$('#sbox').addEventListener('input',search);
$('#sres').addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();closeAll();
 var el=document.getElementById(a.dataset.go);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},2000)}});
function openSearch(){open('ov-search');$('#sbox').focus();search()}
$('#searchbtn').addEventListener('click',openSearch);
/* flashcards */
var cards=$$('.q').map(function(q){return {code:q.id.slice(2),lab:$('.qb',q).textContent.replace(/\u00a0/g,' '),t:$('h4',q).textContent,s:$('.scn',q).textContent,
 a:$('.a1',q).textContent,w:$('.why',q).textContent,ch:'ch'+(q.closest('section.chap').id.slice(2))}});
var deck=[],pos=0,flipped=false;
function mkDeck(){var m=$('#fc-mode').value,ser=$('#fc-ser').value;
 deck=cards.filter(function(c){return (ser==='all'||c.code[0]===ser)&&(m!=='todo'||!done[c.code])});
 if($('#fc-shuf').checked)deck.sort(function(){return Math.random()-.5});pos=0;flipped=false;draw()}
function draw(){var el=$('#fc-card');
 if(!deck.length){el.className='fcard';el.innerHTML='<h3>Nothing here 🎉</h3><p>No cards match this filter.</p>';$('#fc-n').textContent='';return}
 var c=deck[pos];$('#fc-n').textContent=(pos+1)+' / '+deck.length;
 if(!flipped){el.className='fcard';el.innerHTML='<div class="lab">'+esc(c.lab)+' · tap to flip</div><h3>'+esc(c.t)+'</h3><p>'+esc(c.s)+'</p>'}
 else{el.className='fcard back';el.innerHTML='<div class="lab">Answer</div><p><b>'+esc(c.a)+'</b></p><p>'+esc(c.w)+'</p>'}}
function step(d){if(!deck.length)return;pos=(pos+d+deck.length)%deck.length;flipped=false;draw()}
$('#fc-card').addEventListener('click',function(){flipped=!flipped;draw()});
$('#fc-prev').addEventListener('click',function(){step(-1)});$('#fc-next').addEventListener('click',function(){step(1)});
$('#fc-know').addEventListener('click',function(){if(!deck.length)return;var c=deck[pos];done[c.code]=1;lw(KEY,done);var b=$('#chk-'+c.code);if(b)b.checked=true;upd();step(1)});
['fc-mode','fc-ser','fc-shuf'].forEach(function(i){$('#'+i).addEventListener('change',mkDeck)});
$('#cardsbtn').addEventListener('click',function(){open('ov-cards');mkDeck()});
/* scorecard */
var chs=$$('section.chap').map(function(c){return {id:c.id,t:$('h2',c).textContent,q:$$('.q',c).map(function(q){return q.id.slice(2)})}});
var CHK=['I can explain the difference between a foundation model, RAG and fine-tuning in one minute.','I can name the 3 discovery questions that expose data readiness.','I know how to cost an LLM use case (tokens, traffic, caching) on a napkin.','I can describe agent guardrails: separate agents, identity, gateway, least privilege.','I can explain drift vs skew and how to monitor each.','I can map each CXO (CEO, CFO, CIO, CDO, CISO, COO, CHRO) to their top worry.','I can run a 30-minute discovery call using a structured agenda.','I can suggest a small pilot with a measurable success metric.'];
$('#scbtn').addEventListener('click',function(){open('ov-score');renderScore()});
function renderScore(){
 var tot=boxes.length,n=boxes.filter(function(b){return b.checked}).length;
 var h='<div class="big">'+Math.round(100*n/tot)+'%</div><p>'+n+' of '+tot+' practice questions marked mastered.</p>';
 chs.forEach(function(c){if(!c.q.length)return;var d=c.q.filter(function(k){return done[k]}).length;
  h+='<div class="sc-row"><span class="lbl">'+esc(c.t)+'</span><span class="tr"><i style="width:'+(100*d/c.q.length)+'%"></i></span><span>'+d+'/'+c.q.length+'</span></div>'});
 h+='<h3 style="margin-top:18px">Presales readiness self-check</h3>';
 CHK.forEach(function(t,i){h+='<label class="chk"><input type="checkbox" data-s="'+i+'"'+(self[i]?' checked':'')+'><span>'+esc(t)+'</span></label>'});
 var s=Object.keys(self).length;h+='<p><b>Readiness: '+s+' / '+CHK.length+'</b>'+(s===CHK.length?' — you are ready for the meeting.':' — revisit the chapters for any unchecked items.')+'</p>';
 $('#sc-body').innerHTML=h;
 $$('#sc-body input[data-s]').forEach(function(i){i.addEventListener('change',function(){if(i.checked)self[i.dataset.s]=1;else delete self[i.dataset.s];lw(SKEY,self);renderScore()})});
}
$('#resetbtn').addEventListener('click',function(){if(confirm('Reset all progress on this device?')){done={};self={};lw(KEY,done);lw(SKEY,self);boxes.forEach(function(b){b.checked=false});upd();renderScore()}});
/* keyboard */
document.addEventListener('keydown',function(e){
 var tag=(e.target.tagName||'').toLowerCase(),typing=tag==='input'||tag==='select'||tag==='textarea';
 if(e.key==='Escape'){closeAll();return}
 if(($('#ov-cards').classList.contains('open'))&&!typing){if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(e.key===' '){flipped=!flipped;draw();e.preventDefault()}return}
 if(typing)return;
 if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openSearch()}
 else if(e.key==='d')$('#themebtn').click();else if(e.key==='z')qb.click();else if(e.key==='f')$('#cardsbtn').click();else if(e.key==='s')$('#scbtn').click();
});
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(function(){})}
})();
