(()=>{
const door=document.getElementById('library-door');
const library=document.createElement('dialog');
library.id='library'; library.setAttribute('aria-labelledby','game-title');
library.innerHTML='<div class="arch"><button class="close" aria-label="Close game">×</button><h2 id="game-title">The Midnight Library</h2><div class="points" aria-hidden="true"></div></div><div class="leaf"></div>';
document.body.append(library);
const find=s=>library.querySelector(s), leaf=find('.leaf');
const titles=new Set([
'Devotions: The Selected Poems of Mary Oliver','The Book With No Pictures','Incidents Around the House','The Unselected Journals of Emma M. Lion, Vol. 1','The Anthropocene Reviewed: Essays on a Human-Centered Planet','Magic Lessons',"The Littlest Family's Big Day",'The Tenth Good Thing about Barney','What Kind of Paradise','Broken Country','Atmosphere','Normal People','American Dirt','The Nine Lives of Rose Napolitano','Spare','The Poet X','When Breath Becomes Air','The Snow Child','Educated','An American Marriage','Tomorrow, and Tomorrow, and Tomorrow','The Last American Man'
]);
const pool=window.REVIEWS.filter(r=>titles.has(r.title)&&r.excerpt&&!r.excerpt.toLowerCase().includes(r.title.toLowerCase()));
const colors=['#683956','#336763','#854332','#494272','#a26e2b'];
function mix(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
let deck,round,score,results,previous=[],active=false,best=0;
try{best=Number(localStorage.getItem('jessica-library-best'))||0}catch{}
function header(){
 find('.points').innerHTML=colors.map((_,i)=>'<span class="'+(i<score?'lit':'')+'">'+(i<score?'★':'☆')+'</span>').join('');
 find('.folio').innerHTML='<span>'+(round<5?'Round '+(round+1)+' of 5':'Final score')+' · '+score+' / 5</span><span class="spines" aria-hidden="true">'+colors.map((c,i)=>'<i style="--binding:'+c+'" class="'+(i<score?'lit':'')+'"></i>').join('')+'</span>';
}
function start(){
 deck=mix(pool.filter(r=>!previous.includes(r))).slice(0,5);previous=deck.slice();
 score=round=0;results=[];active=true;question()
}
function question(){
 const book=deck[round];
 const choices=mix([book,...mix(pool.filter(r=>!deck.includes(r))).slice(0,3)]);
 leaf.innerHTML='<div class="folio"></div><h3 tabindex="-1">Which book did Jessica review?</h3><blockquote></blockquote><div class="answers"></div><div class="foot"><span role="status">Choose a title to light a star.</span></div>';
 header();find('blockquote').textContent=book.excerpt;
 let answered=false;
 choices.forEach((r,i)=>{
  const b=document.createElement('button');b.innerHTML='<b>'+String.fromCharCode(65+i)+'</b>';b.append(r.title);find('.answers').append(b);
  b.onclick=()=>{
   if(answered)return;answered=true;
   const hit=r===book;results.push(hit);if(hit)score++;
   header();
   [...find('.answers').children].forEach((el,j)=>{
    el.disabled=true;
    if(choices[j]===book){el.classList.add('right');el.firstChild.textContent='✓'}
    else if(el===b){el.classList.add('miss');el.firstChild.textContent='×'}
   });
   find('[role=status]').textContent=(hit?'You got it! ':'The answer is ')+book.title+' by '+book.author+'.';
   const next=document.createElement('button');next.className='btn plum';next.textContent=round===4?'See score →':'Next clue →';
   find('.foot').append(next);next.onclick=()=>{round++;if(round===5)finish();else question()};
   next.focus()
  }
 });
 library.scrollTop=0;if(library.open)find('h3').focus({preventScroll:true})
}
function finish(){
 active=false;best=Math.max(best,score);
 let saved=false;try{localStorage.setItem('jessica-library-best',String(best));saved=true}catch{}
 leaf.innerHTML='<div class="folio"></div><div class="end"><h3 tabindex="-1"></h3><p></p><ul></ul><button class="btn plum">Play again ↻</button></div>';
 header();
 find('h3').textContent=['First Chapter','Page Turner','Shelf Explorer','Story Sleuth','Library Keeper','Midnight Librarian'][score];
 find('p').textContent='You matched '+score+' of 5 reviews.'+(saved?' Your best here is '+best+' of 5.':'');
 deck.forEach((r,i)=>{let li=document.createElement('li');li.textContent=(results[i]?'✓  ':'–  ')+r.title+' · '+r.author;find('ul').append(li)});
 find('.end button').onclick=start;library.scrollTop=0;find('h3').focus({preventScroll:true})
}
door.onclick=()=>{if(!active)start();library.showModal()};
find('.close').onclick=()=>library.close();
})();
