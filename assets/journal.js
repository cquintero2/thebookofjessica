(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const read=k=>{try{return localStorage.getItem('nook-'+k)}catch{}},save=(k,v)=>{try{localStorage.setItem('nook-'+k,v)}catch{}};
function fallback(img){
 if(img.naturalWidth>2)return;
 const box=img.closest('.cover');if(!box)return;
 box.textContent='✦  '+img.alt.replace(/^Cover of /,'');box.classList.add('cloth')
}
document.addEventListener('error',e=>{if(e.target.matches?.('.cover img'))fallback(e.target)},true);
function covers(){all('.cover img').forEach(img=>{img.removeAttribute('onerror');img.onload=()=>fallback(img);if(img.complete)fallback(img)})}
const dialog=document.createElement('dialog');document.body.append(dialog);
dialog.setAttribute('aria-labelledby','book-title');
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
function review(r,origin){
 dialog.innerHTML='<article><button aria-label="Close review" class="close">×</button><div class="pick-label">From Jessica’s journal</div><h2 id="book-title"></h2><div class="by"></div><p></p><div class="links"></div></article>';
 dialog.querySelector('button').onclick=()=>dialog.close();
 $('#book-title').textContent=r.title;
 dialog.querySelector('.by').textContent=[r.author,r.date,r.rating&&'★'.repeat(Math.round(r.rating))].filter(Boolean).join('  ·  ');
 dialog.querySelector('p').textContent=r.excerpt||'';
 for(let s of r.sources||[])if(['goodreads','facebook'].includes(s.platform)){
 let a=document.createElement('a');a.href=s.url;a.target='_blank';a.rel='noopener';a.textContent='View on '+(s.platform==='goodreads'?'Goodreads':'Facebook')+' ↗';dialog.querySelector('.links').append(a)}

 const tools=document.createElement('div');tools.className='reader-tools';
 tools.innerHTML='<button class="tone"></button><label>Text size <select aria-label="Review text size"><option value="18">Small</option><option value="20">Medium</option><option value="23">Large</option><option value="26">Extra large</option></select></label>';
 dialog.querySelector('.by').after(tools);
 const tone=tools.querySelector('button'),size=tools.querySelector('select');
 function theme(dim){
  dialog.classList.toggle('dim-page',dim);
  tone.textContent=dim?'☀ Paper view':'☾ Night view';
 }
 theme(read('dim')==='yes');
 tone.onclick=()=>{const dim=!dialog.classList.contains('dim-page');theme(dim);save('dim',dim?'yes':'no')};
 size.value=read('size')||'20';
 function resize(){dialog.style.setProperty('--size',size.value+'px')}
 resize();size.onchange=()=>{resize();save('size',size.value)};
 if(origin){
  const cards=all('.card[data-book]'),index=cards.indexOf(origin);
  if(cards.length>1){
   const nav=document.createElement('div');nav.className='turn';
   function turn(delta,label){
    const target=cards[index+delta],button=document.createElement('button');
    button.textContent=label;button.disabled=!target;
    button.onclick=()=>{review(REVIEWS[target.dataset.book],target);dialog.querySelector(delta<0?'.turn button:first-child':'.turn button:last-child').focus()};
    nav.append(button)
   }
   turn(-1,'← Previous');nav.append((index+1)+' of '+cards.length);turn(1,'Next →');
   dialog.querySelector('article').append(nav)
  }
 }
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
const reset=document.createElement('button');
if($('#f-search')){
 reset.className='clear';reset.textContent='Clear filters';
 $('#results-note').after(reset);
 $('#results-note').setAttribute('aria-live','polite');
 reset.onclick=()=>{
  $('#f-search').value='';$('#f-year').value='';$('#f-rating').value='';$('#f-sort').value='newest';
  $('#f-search').dispatchEvent(new Event('input'));$('#f-search').focus()
 }
}
function refresh(){
 if($('#f-rating')){
 reset.hidden=!($('#f-search').value||$('#f-year').value||$('#f-rating').value||$('#f-sort').value!=='newest');let gold=$('#f-rating').value==='5';
 document.body.classList.toggle('golden',gold);
 $('.page-hero h1').textContent=gold?'The five-star shelf ✦':'All the reviews';
 $('.page-hero .eyebrow').textContent=gold?'Jessica’s favorites':'The archive';
 $('.page-hero p:last-child').textContent=gold?'The rare ones. The books I’d press into a stranger’s hands and say: trust me.':'Over a decade of reading, gathered in one place. Search by title or author, filter by year or rating.';
 all('nav a').forEach(a=>a.classList.toggle('active',a.dataset.nav===(gold?'favorites':'reviews')));
 document.title=(gold?'Five-Star Shelf':'Reviews')+' · The Book of Jessica'
 }
 all('.card:not(.ready)').forEach(card=>{
 card.classList.add('ready');let r=REVIEWS[card.dataset.book],h=card.querySelector('h3'),b=document.createElement('button');b.textContent=h.textContent;h.replaceChildren(b);
 card.onclick=e=>{if(!e.target.closest('a')&&!window.getSelection().toString())review(r,card)};
 if(r.rating===5&&r.excerpt){let n=document.createElement('div');n.className='ink';n.textContent='“'+(r.excerpt.length>76?r.excerpt.slice(0,75).replace(/\s+\S*$/,'')+'…':r.excerpt)+'”';card.querySelector('.body').append(n)}
 });covers()
}
document.addEventListener('shelfchange',refresh);refresh();
if(!$('#pick-card'))return;
const pick=REVIEWS.find(r=>r.title===$('#pick-card h3').textContent);
$('.feature-body').prepend($('.pick-label'));
$('.reading-note').innerHTML='<button>Read my review →</button>';$('.reading-note button').onclick=()=>review(pick);
$('#year-link').href='reviews.html?year='+$('#stat-year-label').textContent.slice(-4);
all('.yearbar').forEach(row=>{let a=document.createElement('a');a.href='reviews.html?year='+row.firstChild.textContent;row.replaceWith(a);a.append(row)});
})();
