(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var KEY='gcp-handbook-done-v1',SKEY='gcp-handbook-self-v1',TKEY='gcp-handbook-theme';
function ls(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}}
function lw(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var done=ls(KEY,{}),self=ls(SKEY,{});
var boxes=$$('input[data-q]');
function upd(){var n=boxes.filter(function(b){return b.checked}).length;
 $('#ptxt').textContent=n+' of '+boxes.length+' questions mastered';if(window.meters)meters()}
boxes.forEach(function(b){b.checked=!!done[b.dataset.q];
 b.addEventListener('change',function(){if(b.checked)done[b.dataset.q]=1;else delete done[b.dataset.q];lw(KEY,done);upd()})});
upd();
/* quiz mode: pick an option, then see the answer */
var qb=$('#quizbtn');
function quiz(on){document.body.classList.toggle('quiz',on);qb.setAttribute('aria-pressed',on);$$('.q.seen').forEach(function(q){q.classList.remove('seen')});$$('.opts .no').forEach(function(l){l.classList.remove('no')})}
qb.addEventListener('click',function(){quiz(!document.body.classList.contains('quiz'))});
function inQuiz(q){return document.body.classList.contains('quiz')&&!q.classList.contains('seen')}
$$('.q').forEach(function(q){var an=$('.ans',q);
 $$('.opts li',q).forEach(function(l){l.innerHTML='<span>'+l.innerHTML+'</span>';l.tabIndex=0;function go(){if(!inQuiz(q))return;if(!l.classList.contains('ok'))l.classList.add('no');q.classList.add('seen')}l.addEventListener('click',go);l.addEventListener('keydown',function(e){if(e.key==='Enter'){go()}})});
 an.addEventListener('click',function(){if(inQuiz(q))q.classList.add('seen')});an.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&inQuiz(q)){q.classList.add('seen');e.preventDefault()}})});
/* overlays */
function open(id){$$('.overlay').forEach(function(o){o.classList.remove('open')});var o=$('#'+id);o.classList.add('open');return o}
function closeAll(){$$('.overlay').forEach(function(o){o.classList.remove('open')})}
$$('.overlay').forEach(function(o){o.addEventListener('click',function(e){if(e.target===o)closeAll()});
 var x=$('.x',o);if(x)x.addEventListener('click',closeAll)});
$$('[data-open]').forEach(function(b){b.addEventListener('click',function(){$('#'+b.dataset.open).click()})});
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
 var cn=$('h2',ch).textContent,num=ch.dataset.n;
 $$('h3,h4,h5',ch).forEach(function(h){
  if(h.closest('.q,.qg-h,.learn'))return;
  var sec=h.closest('.sec,.call,.card,.fig,section')||h;
  if(!h.id)h.id='h-'+ch.id+'-'+idx.length;
  idx.push({id:h.id,t:h.textContent.trim(),x:(sec.textContent||'').replace(/\s+/g,' ').slice(0,600),c:'Chapter '+num+', '+cn})});
 $$('.q',ch).forEach(function(q){idx.push({id:q.id,t:$('h4',q).textContent.trim(),x:q.textContent.replace(/\s+/g,' '),c:'Chapter '+num+', question '+$('.qb',q).textContent.slice(1)})});
});
function esc(s){return s.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function search(){
 var q=$('#sbox').value.trim().toLowerCase(),out=$('#sres');
 if(q.length<2){out.innerHTML='<p>Type at least 2 letters. Try: RAG, IAM, drift, CFO, Vertex, cost.</p>';return}
 var words=q.split(/\s+/),res=[];
 idx.forEach(function(e){var T=e.t.toLowerCase(),X=e.x.toLowerCase(),s=0;
  for(var i=0;i<words.length;i++){var w=words[i];if(T.indexOf(w)>-1)s+=5;else if(X.indexOf(w)>-1)s+=1;else{s=0;break}}
  if(s)res.push({e:e,s:s})});
 res.sort(function(a,b){return b.s-a.s});
 out.innerHTML=res.slice(0,30).map(function(r){var e=r.e,p=e.x.toLowerCase().indexOf(words[0]),sn=p>-1?e.x.slice(Math.max(0,p-50),p+110):e.x.slice(0,120);
  return '<a href="#'+e.id+'" data-go="'+e.id+'"><b>'+esc(e.t)+'</b><small>'+esc(e.c)+'<br>'+esc(sn)+'</small></a>'}).join('')||'<p>No matches.</p>';
}
$('#sbox').addEventListener('input',search);
$('#sres').addEventListener('click',function(e){if(e.target.closest('a'))closeAll()});
function openSearch(){open('ov-search');$('#sbox').focus();search()}
$('#searchbtn').addEventListener('click',openSearch);
/* flashcards */
var cards=$$('.q').map(function(q){return {code:q.dataset.code,lab:$('.qb',q).textContent.replace(/\u00a0/g,' '),t:$('h4',q).textContent,s:$('.scn',q).textContent,o:$$('.opts li',q).map(function(l){return l.textContent}),
 a:$('.a1',q).textContent,w:$('.why',q).textContent,ch:'ch'+(q.closest('section.chap').id.slice(2))}});
var deck=[],pos=0,flipped=false;
function mkDeck(){var m=$('#fc-mode').value,ser=$('#fc-ser').value;
 deck=cards.filter(function(c){return (ser==='all'||c.code[0]===ser)&&(m!=='todo'||!done[c.code])});
 if($('#fc-shuf').checked)deck.sort(function(){return Math.random()-.5});pos=0;flipped=false;draw()}
function draw(){var el=$('#fc-card'),f=$('.face.f',el),k=$('.face.b',el);el.classList.toggle('back',flipped);
 if(!deck.length){f.innerHTML='<h3>No cards here</h3><p>Every card in this set is marked as known. Choose another set.</p>';k.innerHTML='';$('#fc-n').textContent='';return}
 var c=deck[pos];$('#fc-n').textContent=(pos+1)+' of '+deck.length;
 if(!flipped){f.innerHTML='<div class="lab2">'+esc(c.lab)+'. Tap to turn over.</div><h3>'+esc(c.t)+'</h3><p>'+esc(c.s)+'</p>'+(c.o.length?'<ol>'+c.o.map(function(o){return '<li>'+esc(o)+'</li>'}).join('')+'</ol>':'')}
 k.innerHTML='<div class="lab2">Answer</div><h3>'+esc(c.a)+'</h3><p>'+esc(c.w)+'</p>'}
function step(d){if(!deck.length)return;pos=(pos+d+deck.length)%deck.length;flipped=false;draw()}
$('#fc-card').addEventListener('click',function(){flipped=!flipped;draw()});
$('#fc-prev').addEventListener('click',function(){step(-1)});$('#fc-next').addEventListener('click',function(){step(1)});
$('#fc-know').addEventListener('click',function(){if(!deck.length)return;var c=deck[pos];done[c.code]=1;lw(KEY,done);var b=$('#chk-'+c.code);if(b)b.checked=true;upd();step(1)});
['fc-mode','fc-ser','fc-shuf'].forEach(function(i){$('#'+i).addEventListener('change',mkDeck)});
$('#cardsbtn').addEventListener('click',function(){open('ov-cards');mkDeck()});
/* scorecard */
var chs=$$('section.chap').map(function(c){return {id:c.id,t:$('h2',c).textContent,q:$$('.q',c).map(function(q){return q.dataset.code})}});
var CHK=['I can explain the difference between a foundation model, RAG and fine-tuning in one minute.','I can name the 3 discovery questions that expose data readiness.','I know how to cost an LLM use case (tokens, traffic, caching) on a napkin.','I can describe agent guardrails: separate agents, identity, gateway, least privilege.','I can explain drift vs skew and how to monitor each.','I can map each CXO (CEO, CFO, CIO, CDO, CISO, COO, CHRO) to their top worry.','I can run a 30-minute discovery call using a structured agenda.','I can size an assistant from users to calls per second and monthly cost.','I can explain 2-legged and 3-legged OAuth, and row-level security, with an example.','I can suggest a small pilot with a measurable success metric.'];
$('#scbtn').addEventListener('click',function(){open('ov-score');renderScore()});
function renderScore(){
 var tot=boxes.length,n=boxes.filter(function(b){return b.checked}).length;
 var h='<div class="big">'+Math.round(100*n/tot)+'%</div><p>'+n+' of '+tot+' practice questions mastered.</p>';
 chs.forEach(function(c){if(!c.q.length)return;var d=c.q.filter(function(k){return done[k]}).length;
  h+='<div class="sc-row"><span class="lbl">'+esc(c.t)+'</span><span class="tr"><i style="width:'+(100*d/c.q.length)+'%"></i></span><span>'+d+'/'+c.q.length+'</span></div>'});
 h+='<h3 style="margin-top:18px">Presales readiness self-check</h3>';
 CHK.forEach(function(t,i){h+='<label class="chk"><input type="checkbox" data-s="'+i+'"'+(self[i]?' checked':'')+'><span>'+esc(t)+'</span></label>'});
 var s=Object.keys(self).length;h+='<p><b>Readiness: '+s+' / '+CHK.length+'</b>'+(s===CHK.length?'. You are ready for the meeting.':'. Revisit the chapters for anything unchecked.')+'</p>';
 $('#sc-body').innerHTML=h;
 $$('#sc-body input[data-s]').forEach(function(i){i.addEventListener('change',function(){if(i.checked)self[i.dataset.s]=1;else delete self[i.dataset.s];lw(SKEY,self);renderScore()})});
}
var rst=0;$('#resetbtn').addEventListener('click',function(){if(!rst){rst=1;this.textContent='Press again to erase all progress';var me=this;setTimeout(function(){rst=0;me.textContent='Reset progress'},4000);return}{done={};self={};lw(KEY,done);lw(SKEY,self);boxes.forEach(function(b){b.checked=false});upd();renderScore()}});
/* keyboard */
document.addEventListener('keydown',function(e){
 var tag=(e.target.tagName||'').toLowerCase(),typing=tag==='input'||tag==='select'||tag==='textarea';
 if(e.key==='Escape'){closeAll();return}
 if(($('#ov-cards').classList.contains('open'))&&!typing){if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(e.key===' '){flipped=!flipped;draw();e.preventDefault()}return}
 if(typing||e.ctrlKey&&e.key.toLowerCase()!=='k'||e.metaKey&&e.key.toLowerCase()!=='k'||e.altKey)return;
 if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openSearch()}
 else if(e.key==='d')$('#themebtn').click();else if(e.key==='z')qb.click();else if(e.key==='f')$('#cardsbtn').click();else if(e.key==='s')$('#scbtn').click();else if(e.key==='n'){var x=$('.chap:not([hidden]) .nx');if(x)x.click()}else if(e.key==='p'){var y=$('.chap:not([hidden]) .pv');if(y)y.click()}
});

/* motion */
var MK='gcp-handbook-motion',mo=null;try{mo=localStorage.getItem(MK)}catch(e){}
var red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function motion(on){HB.motion=on;document.body.classList.toggle('motion',on);$('#motionbtn').setAttribute('aria-pressed',on);try{localStorage.setItem(MK,on?'1':'0')}catch(e){}}
motion(mo===null?!red:mo==='1');$('#motionbtn').addEventListener('click',function(){motion(!HB.motion)});
/* tables become stacked rows on phones */
$$('.tbl').forEach(function(t){var h=$$('th',t).map(function(x){return x.textContent});if(h.length<3)return;t.classList.add('st');$$('tbody tr',t).forEach(function(r){[].forEach.call(r.children,function(d,i){d.dataset.l=h[i]})})});
/* labs, built when their chapter first opens */
function mount(root){$$('.lab[data-lab]',root).forEach(function(l){if(l.dataset.up)return;l.dataset.up=1;var b=$('.lab-b',l);b.innerHTML='';LABS[l.dataset.lab](b)})}
/* one chapter at a time */
var home=$('#home'),chaps=$$("section.chap"),cur,toc=$('nav.toc'),secs=[];
$$('.chap .sec>h3').forEach(function(h,i){if(!h.id)h.id='s'+i});
function show(ch){if(ch===cur)return;cur=ch;home.hidden=!!ch;chaps.forEach(function(c){c.hidden=c!==ch});var o=$('.sub',toc);if(o)o.remove();
 $$('a[data-ch]',toc).forEach(function(a){if(ch&&a.dataset.ch===ch.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 secs=[];if(ch){mount(ch);var a=$('a[data-ch='+ch.id+']',toc),d=document.createElement('div');d.className='sub';d.style.setProperty('--c',ch.style.getPropertyValue('--c'));
  $$('.sec>h3',ch).concat($$('.qg-h h3',ch).slice(0,1)).forEach(function(h){if(!h.id)h.id='x'+ch.id;var l=document.createElement('a');l.href='#'+h.id;l.textContent=h.textContent;d.appendChild(l);secs.push([h,l])});a.after(d);a.scrollIntoView({block:'nearest'});document.title=$('h2',ch).textContent+' | Google Cloud AI Handbook'}else document.title='Google Cloud AI Handbook'}
function go(id,push){var el=id&&document.getElementById(id),ch=el&&el.closest('section.chap');if(id&&!el&&id!=='home')return;document.body.classList.remove('menu');
 function run(){show(ch||null);if(el&&ch&&el!==ch){el.scrollIntoView({block:'start'});var q=el.closest('.q');if(q){q.classList.remove('flash');void q.offsetWidth;q.classList.add('flash')}}else if(el&&!ch&&el!==home)el.scrollIntoView();else scrollTo(0,0);read()}
 if(push)try{history.pushState(null,'','#'+(id||'home'))}catch(e){}
 if(document.startViewTransition&&HB.motion&&(ch||null)!==cur&&push)document.startViewTransition(run);else run()}
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();go(a.getAttribute('href').slice(1),true)});
window.addEventListener('popstate',function(){go(location.hash.slice(1),false)});window.addEventListener('hashchange',function(){go(location.hash.slice(1),false)});
$('#menubtn').addEventListener('click',function(){var o=document.body.classList.toggle('menu');this.setAttribute('aria-expanded',o)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')document.body.classList.remove('menu')});
/* reading position */
var rb=$('.readbar'),tick=false;
function read(){tick=false;var h=document.documentElement.scrollHeight-innerHeight,p=h>0?Math.min(1,scrollY/h):0;rb.style.transform='scaleX('+(cur?p:0)+')';if(!cur)return;var m=$('.mini div',cur);if(m&&HB.motion)m.style.setProperty('--rz',(-40+Math.min(1,scrollY/500)*70)+'deg');var on=null;secs.forEach(function(s){if(s[0].getBoundingClientRect().top<innerHeight*.35)on=s});secs.forEach(function(s){s[1].classList.toggle('on',s===on)})}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(read)}},{passive:true});
/* progress rings */
window.meters=function(){chaps.forEach(function(c){var q=$$('.q',c),d=q.filter(function(x){return done[x.dataset.code]}).length;$$('[data-ch='+c.id+']').forEach(function(a){a.style.setProperty('--p',q.length?100*d/q.length:0);var m=$('.m',a);if(m)m.textContent=q.length?d+' of '+q.length:''})})};meters();
var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('live',e.isIntersecting)})});$$('.fig').forEach(function(f){io.observe(f)});
LABS.stack($('#hero'));document.documentElement.classList.add('ready');go(location.hash.slice(1),false);if(!cur)show(null);
})();
