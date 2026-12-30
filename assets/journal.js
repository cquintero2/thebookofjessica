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
function nightView(article){
 const tone=article?.querySelector('.tone');
 if(!tone)return;
 function theme(dim){
  article.classList.toggle('dim-page',dim);
  tone.textContent=dim?'☀ Paper view':'☾ Night view';
 }
 theme(read('dim')==='yes');
 tone.onclick=()=>{const dim=!article.classList.contains('dim-page');theme(dim);save('dim',dim?'yes':'no')};
}
nightView($('#book-review'));
const dialog=document.createElement('dialog');
if($('#reviews-grid')){
 dialog.className='review-dialog';
 dialog.setAttribute('aria-labelledby','review-title');
 dialog.innerHTML='<article><button type="button" class="close" aria-label="Close review">×</button><h2 id="review-title"></h2><div class="by"></div><button class="tone"></button><p></p><a>View book page →</a></article>';
 document.body.append(dialog);
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
}
function openReview(r){
 dialog.querySelector('h2').textContent=r.title;
 dialog.querySelector('.by').textContent=[r.author,r.date,r.rating==null?'':r.rating+' / 5 ★'].filter(Boolean).join(' · ');
 dialog.querySelector('p').textContent=r.review || r.excerpt;
 dialog.querySelector('a').href=bookUrl(r);
 nightView(dialog);
 dialog.showModal();
 dialog.scrollTop=0;
}
const reset=document.createElement('button');
if($('#f-search')){
 reset.className='clear';reset.textContent='Clear filters';
 $('#results-note').after(reset);
 $('#results-note').setAttribute('aria-live','polite');
 reset.onclick=()=>{
  $('#genre').value='';$('#f-search').value='';$('#f-year').value='';$('#f-rating').value='';$('#f-sort').value='newest';
  $('#f-search').dispatchEvent(new Event('input'));$('#f-search').focus()
 }
}
function refresh(){
 if($('#f-rating')){
 reset.hidden=!($('#genre').value||$('#f-search').value||$('#f-year').value||$('#f-rating').value||$('#f-sort').value!=='newest');let gold=$('#f-rating').value==='5';
 document.body.classList.toggle('golden',gold);
 $('.page-hero h1').textContent=gold?'The five-star shelf ✦':'All the reviews';
 $('.page-hero .eyebrow').textContent=gold?'Jessica’s favorites':'The archive';
 $('.page-hero p:last-child').textContent=gold?'Every book I gave five stars.':'Search by title, author, or a word from a review.';
 all('nav a').forEach(a=>a.classList.toggle('active',a.dataset.nav===(gold?'favorites':'reviews')));
 document.title=(gold?'Five-Star Shelf':'Reviews')+' · The Book of Jessica'
 }
 all('.card:not(.ready)').forEach(card=>{
 card.classList.add('ready');let r=REVIEWS[card.dataset.book];
 if(card.closest('#reviews-grid')){
  const quick=document.createElement('button');
  quick.type='button';
  quick.className='quick-read';
  quick.setAttribute('aria-haspopup','dialog');
  quick.textContent='Quick read';
  quick.onclick=()=>openReview(r);
  card.querySelector('.card-actions').append(quick);
 }
 card.onclick=e=>{if(!e.target.closest('a,button')&&!window.getSelection().toString())location.assign(bookUrl(r))};
 });covers()
}
document.addEventListener('shelfchange',refresh);refresh();
if($('#pick-card'))$('.feature-body').prepend($('.pick-label'));
})();

document.querySelector('#request')?.addEventListener('submit',event=>{
 event.preventDefault();
 const fields=new FormData(event.target);
 const body=Array.from(fields,([name,value])=>value && name+': '+value).filter(Boolean).join('\n');
 const draft=document.querySelector('#draft');
 draft.hidden=false;
 draft.value=body;
 location.href='mailto:TheBookofJessica@gmail.com?subject='+encodeURIComponent('Review request: '+fields.get('Title'))+'&body='+encodeURIComponent(body);
});
