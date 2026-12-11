const categories = {kamper:'Kamper i nocleg',motocykl:'Motocykl na noc',trening:'Trening',ubezpieczenie:'Ubezpieczenie',dostepnosc:'Dostępność i godziny',kontakt:'Kontakt'};
const nav = document.querySelector('.tabs'), panel = document.querySelector('#track');
const el = (tag, text, cls) => {const e=document.createElement(tag); if(text!=null)e.textContent=text; if(cls)e.className=cls; return e;};
const load = async path => {const r=await fetch(path); if(!r.ok)throw Error(path+': '+r.status); return jsyaml.load(await r.text());};
const rate = k => k?.cena == null ? 'Brak danych' : k.cena===0 ? 'Bezpłatnie' : `${k.cena} € / ${k.jednostka}`;
async function init(){
 const ids=await load('tracks/index.yaml');
 const tracks=await Promise.all(ids.map(async id=>({...await load(`tracks/${id}.yaml`),id})));
 if(!tracks.length)throw Error('Brak torów');
 const tabs=tracks.map(t=>{const b=el('button',t.nazwa,'tab'); b.id=`tab-${t.id}`; b.setAttribute('role','tab'); b.setAttribute('aria-controls','track'); nav.append(b); return b;});
 function render(t){
  panel.replaceChildren(); panel.setAttribute('aria-labelledby',`tab-${t.id}`);
  const head=el('div',null,'track-head'); head.append(el('h2',t.nazwa),el('span',t.status,'status'+(t.ostrzezenie?' warning':''))); panel.append(head);
  const grid=el('div',null,'grid');
  for(const [key,title] of Object.entries(categories)){
   const card=el('article',null,'card'); card.append(el('h3',title)); const data=t[key];
   if(key==='kamper' && data?.cena!=null){const p=el('p');p.append(el('strong',rate(data)));card.append(p);}
   for(const row of data?.informacje??[]){const p=el('p',null,row.brak?'muted':null); if(row.link){if(row.etykieta)p.append(el('strong',row.etykieta),el('br')); const a=el('a',row.tekst); if(/^(https:\/\/|tel:)/.test(row.link)){a.href=row.link;if(row.link.startsWith('https:')){a.target='_blank';a.rel='noopener';}}p.append(a);}else if(row.wyroznienie)p.append(el('strong',row.tekst));else p.textContent=row.tekst;card.append(p);}
   if(card.children.length===1)card.append(el('p','Brak informacji.','muted'));grid.append(card);
  }panel.append(grid);
  const notes=el('div',null,'notes'), ul=el('ul');notes.append(el('h3','Do ustalenia'));for(const n of t.do_ustalenia??[])ul.append(el('li',n));if(ul.children.length)notes.append(ul);else notes.append(el('p','Brak dodatkowych informacji do ustalenia.'));panel.append(notes);
 }
 function activate(i,update=false,focus=false){tabs.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1;});render(tracks[i]);if(focus)tabs[i].focus();if(update){const url=new URL(location.href);url.searchParams.set('tor',tracks[i].id);if(url.href!==location.href)history.pushState(null,'',url);}}
 function restore(){const id=new URLSearchParams(location.search).get('tor')?.trim().toLowerCase();activate(Math.max(0,tracks.findIndex(t=>t.id===id)));}
 tabs.forEach((b,i)=>{b.onclick=()=>activate(i,true);b.onkeydown=e=>{let j;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();activate(j,true,true);};});
 const tbody=document.querySelector('.cost-table tbody');for(const t of tracks){const tr=el('tr');const k=t.kamper;for(const value of [t.nazwa,rate(k),...([2,3].map(n=>k?.cena==null?'—':`${n*k.cena} €`))])tr.append(el('td',value));tbody.append(tr);}
 restore();window.addEventListener('popstate',restore);
}
init().catch(e=>{panel.textContent='Nie udało się wczytać danych. Uruchom stronę przez serwer HTTP i sprawdź pliki YAML.';console.error(e);});
