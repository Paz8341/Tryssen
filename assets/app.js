'use strict';
const data=window.TRYSSEN;
const strings={"sv":{"nav":["Hem","Aktiviteter","Bildgalleri","Nyheter"],"welcome":"Välkommen till Trissen!","intro":"Gemenskap, aktiviteter och nyheter för våra grannar.","residents":"För boende hos Heimstaden på Fredriksbergsvägen, Bergsvägen och Storskogsvägen i Salem.","description":"Information, aktiviteter och nyheter\nför alla oss som bor på Trissen.","desc":["Kommande träffar\noch evenemang.","Bilder från våra\naktiviteter och fester.","Senaste informationen\nfrån området."],"buttons":["Se aktiviteter","Se bilder","Läs nyheter"],"privacy":"Integritet & fotografier","skip":"Hoppa till innehåll","menu":"Meny","navigation":"Huvudmeny","language":"Språk","empty":["Inga kommande aktiviteter just nu.","Inga album har publicerats ännu.","Inga nyheter har publicerats ännu."],"past":"Tidigare aktiviteter","cancel":"Inställt","back":"Tillbaka till album","close":"Stäng","prev":"Föregående","next":"Nästa","photo":"Foto","pending":"Den ursprungliga panoramabilden är ännu inte inlagd.","privacyTitle":"Integritet och fotografier","privacyBody":"På Trissen delar vi nyheter, aktiviteter och bilder från våra gemensamma evenemang.","photosBody":"Vi respekterar allas integritet och är noga med vilka bilder vi publicerar.","trackingBody":"Vi använder inga annonser eller spårningsverktyg.","owner":"Ansvarig","contact":"Kontakt för bildborttagning","readDescription":"Läs hela beskrivningen"},"en":{"nav":["Home","Activities","Photo gallery","News"],"welcome":"Welcome to Trissen!","intro":"Community, activities and news for our neighbors.","residents":"For Heimstaden residents on Fredriksbergsvägen, Bergsvägen and Storskogsvägen in Salem.","description":"Information, activities and news\nfor everyone living at Trissen.","desc":["Upcoming gatherings\nand events.","Photos from our\nactivities and celebrations.","The latest information\nfrom the neighbourhood."],"buttons":["See activities","See photos","Read news"],"privacy":"Privacy & photographs","skip":"Skip to content","menu":"Menu","navigation":"Main navigation","language":"Language","empty":["No upcoming activities right now.","No albums have been published yet.","No news has been published yet."],"past":"Past activities","cancel":"Cancelled","back":"Back to albums","close":"Close","prev":"Previous","next":"Next","photo":"Photo","pending":"The original panoramic photograph has not been added yet.","privacyTitle":"Privacy and photographs","privacyBody":"At Trissen, we share news, activities and photos from our community events.","photosBody":"We respect everyone’s privacy and take care when choosing which photos to publish.","trackingBody":"We do not use advertisements or tracking tools.","owner":"Responsible for the website","contact":"Contact for photograph removal","readDescription":"Read full description"}};
const routes=['hem','aktiviteter','bildgalleri','nyheter','om-trissen'];
strings.sv.nav.push(data.about.title);
strings.en.nav.push(data.about.title_en);
const paths=['<path d="M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10"/>','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/>','<rect x="3" y="4" width="18" height="17" rx="1"/><circle cx="8" cy="9" r="1"/><path d="m3 18 6-6 4 4 3-3 5 5"/>','<rect x="4" y="3" width="16" height="19" rx="1"/><path d="M8 7h1m3 0h5M8 12h1m3 0h5M8 17h1m3 0h5"/>'];
paths.push('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>');
const icon=i=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[i]}</svg>`;
let lang='sv';try{if(localStorage.getItem('tryssen-language')==='en')lang='en'}catch{}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const main=document.querySelector('main'),nav=document.querySelector('nav'),dialog=document.querySelector('dialog');
let photos=[],photoIndex=0,lastFocus;
function txt(item,key){return lang==='en'&&item[key+'_en']?item[key+'_en']:item[key]||''}
function localized(tag,item,key,cls){let n=el(tag,txt(item,key),cls);n.lang=lang==='en'&&item[key+'_en']?'en':'sv';return n}
function image(path,alt,lazy=true,thumb=false){const n=el('img');n.src=thumb?(data.thumbnails[path]||path):path;n.alt=alt||'';n.loading=lazy?'lazy':'eager';n.decoding='async';return n}
function date(s){return new Intl.DateTimeFormat(lang==='sv'?'sv-SE':'en-GB',{dateStyle:'long',timeZone:'Europe/Stockholm'}).format(new Date(s+'T12:00:00+01:00'))}
function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function render(){const t=strings[lang],route=location.hash.slice(1).split('/')[0]||'hem';document.documentElement.lang=lang;document.querySelector('meta[name="description"]').content=t.description.replace(/\n/g,' ');document.querySelector('.skip').textContent=t.skip;document.querySelector('#menu').textContent=t.menu;nav.setAttribute('aria-label',t.navigation);document.querySelector('.languages').setAttribute('aria-label',t.language);document.querySelector('#privacy').textContent=t.privacy;document.querySelector('#residents').textContent=t.residents;document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));nav.replaceChildren();routes.forEach((r,i)=>{const a=el('a');a.href='#'+r;a.innerHTML=icon(i);a.append(el('span',t.nav[i]));if(r===route)a.setAttribute('aria-current','page');nav.append(a)});main.replaceChildren();document.title='Trissen — '+(t.nav[routes.indexOf(route)]||t.privacy);
if(route==='hem')home(t);else if(route==='om-trissen')about();else if(route==='integritet')privacy(t);else if(route==='aktiviteter')events(t);else if(route==='bildgalleri')gallery(t);else if(route==='nyheter')news(t);else{location.hash='hem';return}document.querySelector('#close').textContent=t.close;document.querySelector('#prev').textContent='← '+t.prev;document.querySelector('#next').textContent=t.next+' →'}
function home(t){let hero=el('section',undefined,'hero');if(data.site.hero)hero.style.backgroundImage=`url("${encodeURI(data.site.hero)}")`;else hero.append(el('div',t.pending,'notice'));hero.append(el('h1',t.welcome),el('div',undefined,'rule'));hero.append(el('p',t.intro));hero.insertAdjacentHTML('beforeend','<svg class="wave" viewBox="0 0 1536 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80V65Q220 -5 440 25T820 28Q1130 -30 1536 65V80Z"/></svg>');main.append(hero);const cards=el('section',undefined,'cards');cards.setAttribute('aria-label',lang==='sv'?'Utforska Trissen':'Explore Trissen');
 [1,2,3,4].forEach(i=>{
  const link=el('a',undefined,'card');
  link.href='#'+routes[i];
  const round=el('span',undefined,'round-icon');
  round.innerHTML=icon(i);
  const title=el('h2',t.nav[i]);
  title.id='shortcut-'+routes[i];
  link.setAttribute('aria-labelledby',title.id);
  link.append(round,title);
  if(t.desc[i-1]){
   const detail=el('span',t.desc[i-1],'card-description');
   detail.id=title.id+'-description';
   link.setAttribute('aria-describedby',detail.id);
   link.append(detail);
  }
  cards.append(link);
 });
 const leaves='<path d="M10 200Q65 105 60 10M28 165Q-4 132 13 108 42 123 28 165M43 132Q73 94 96 105 90 136 43 132M54 94Q22 67 35 41 64 55 54 94M59 61Q84 34 75 8 48 23 59 61M13 190Q45 156 72 168 59 196 13 190"/>';cards.insertAdjacentHTML('beforeend',`<svg class="leaf" viewBox="0 0 100 205" aria-hidden="true">${leaves}</svg><svg class="leaf right" viewBox="0 0 100 205" aria-hidden="true">${leaves}</svg>`);main.append(cards)}
function page(title,intro){let box=el('section',undefined,'page');box.append(el('h1',title));if(intro)box.append(el('p',intro,'intro'));main.append(box);return box}
function about(){
 const content=data.about;
 const section=page(txt(content,'title'));
 section.classList.add('about');
 section.append(localized('h2',content,'heading'),localized('p',content,'intro','intro'));
 const grid=el('div',undefined,'about-grid');
 const icons={
  who:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-1a7 6 0 0 1 14 0v1M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/>',
  why:'<path d="M4 4h16q2 0 2 2v10q0 2-2 2H10l-6 4v-4q-2 0-2-2V6q0-2 2-2ZM7 9h10M7 13h6"/>',
  residents:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  resources:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  work:'<path d="m2 8 5-4 5 2 5-2 5 4-3 8-7 5-7-5Zm10-2-4 5q2 2 5-1l6 6m-9-2 5 5"/>'
 };
 for(const [key,shape] of Object.entries(icons)){
  const card=el('section',undefined,'entry');
  const heading=localized('h2',content,key);
  heading.insertAdjacentHTML('afterbegin',`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${shape}</svg>`);
  card.append(heading,localized('p',content,key+'_text'));
  grid.append(card);
 }
 section.append(grid);
}
function article(item,event=false){let a=el('article',undefined,'entry');a.append(localized('h2',item,'title'));let meta=el('p',date(item.date)+(event&&item.time?' · '+item.time:'')+(event&&txt(item,'place')?' · '+txt(item,'place'):''),'meta');a.append(meta);if(event&&item.cancelled)a.append(el('p',strings[lang].cancel,'cancelled'));if(item.image){const img=image(item.image,txt(item,'alt'));img.lang=lang==='en'&&item.alt_en?'en':'sv';a.append(img)};if(event)a.append(localized('p',item,'body'));else{const body=el('div',undefined,'news-body');body.lang=lang==='en'&&item.body_en?'en':'sv';const html=txt(item,'body_html');if(html)body.innerHTML=html;else body.textContent=txt(item,'body');a.append(body)}return a}
function events(t){let box=page(t.nav[1]),up=data.events.filter(e=>e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')),past=data.events.filter(e=>e.date<today()).sort((a,b)=>b.date.localeCompare(a.date));if(!up.length)box.append(el('p',t.empty[0],'empty'));up.forEach(e=>box.append(article(e,true)));if(past.length){let details=el('details');details.append(el('summary',t.past));past.forEach(e=>details.append(article(e,true)));box.append(details)}}
function news(t){let box=page(t.nav[3]);if(!data.news.length)box.append(el('p',t.empty[2],'empty'));[...data.news].sort((a,b)=>b.date.localeCompare(a.date)).forEach(n=>box.append(article(n)))}
function gallery(t){
 let box=page(t.nav[2]);
 if(!data.albums.length)box.append(el('p',t.empty[1],'empty'));
 [...data.albums].sort((a,b)=>b.date.localeCompare(a.date)).forEach(album=>{
  let a=el('article',undefined,'entry album');
  a.append(localized('h2',album,'title'),el('p',date(album.date),'meta'));
  const description=txt(album,'body'),paragraphs=description.split(/\n\s*\n/);
  if(description){
   const intro=localized('p',album,'body','album-intro');intro.textContent=paragraphs[0];a.append(intro);
   if(paragraphs.length>1){const more=el('details',undefined,'album-description');more.append(el('summary',t.readDescription));const rest=localized('p',album,'body');rest.textContent=paragraphs.slice(1).join('\n\n');more.append(rest);a.append(more)}
  }
  let grid=el('div',undefined,'gallery');const sorted=[...album.photos];
  if(album.cover){let index=sorted.findIndex(p=>p.image===album.cover);if(index>0)sorted.unshift(sorted.splice(index,1)[0])}
  sorted.forEach((p,i)=>{
   let b=el('button',undefined,'photo');b.type='button';
   b.setAttribute('aria-haspopup','dialog');
   b.append(image(p.image,'',true,true),localized('span',p,'alt'));
   b.addEventListener('click',()=>{photos=sorted;photoIndex=i;lastFocus=b;document.querySelector('#viewer-title').lang=lang==='en'&&album.title_en?'en':'sv';document.querySelector('#viewer-title').textContent=txt(album,'title');updatePhoto();dialog.showModal()});grid.append(b)
  });a.append(grid);box.append(a)
 })
}
function updatePhoto(){const p=photos[photoIndex],img=document.querySelector('#large');img.src=p.image;img.alt=txt(p,'alt');img.lang=lang==='en'&&p.alt_en?'en':'sv';document.querySelector('#caption').textContent=txt(p,'alt');document.querySelector('#counter').textContent=`${photoIndex+1} / ${photos.length}`;document.querySelector('#prev').disabled=photos.length<2;document.querySelector('#next').disabled=photos.length<2}
function privacy(t){let box=page(t.privacyTitle),body=el('div',undefined,'privacy-text');body.append(el('p',t.privacyBody),el('p',t.photosBody),el('p',t.trackingBody));if(data.site.responsible)body.append(el('p',t.owner+': '+data.site.responsible));if(data.site.contact){let a=el('a',data.site.contact);a.href='mailto:'+data.site.contact;body.append(el('p',t.contact),a)}box.append(body)}
document.querySelector('#close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>lastFocus?.focus());document.querySelector('#prev').onclick=()=>{photoIndex=(photoIndex+photos.length-1)%photos.length;updatePhoto()};document.querySelector('#next').onclick=()=>{photoIndex=(photoIndex+1)%photos.length;updatePhoto()};dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();document.querySelector('#prev').click()}if(e.key==='ArrowRight'){e.preventDefault();document.querySelector('#next').click()}});
const menu=document.querySelector('#menu');
function setMenu(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){
  setMenu(false);
  menu.focus();
 }
});
function dismissMenu(e){
 if(!nav.contains(e.target)&&e.target!==menu)setMenu(false);
}
document.addEventListener('focusin',dismissMenu);
document.addEventListener('click',dismissMenu);
matchMedia('(max-width:62.5em)').addEventListener('change',()=>{
 if(nav.contains(document.activeElement)&&menu.offsetWidth)menu.focus();
 setMenu(false);
});
function focusContent(){
 setMenu(false);
 main.focus({preventScroll:true});
 main.scrollIntoView();
}
document.querySelector('.skip').onclick=e=>{
 e.preventDefault();
 focusContent();
};
nav.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(link&&link.hash===(location.hash||'#hem')&&nav.classList.contains('open'))focusContent();
});
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('tryssen-language',lang)}catch{}render()});window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();setMenu(false);render();main.focus();window.scrollTo(0,0)});render();
