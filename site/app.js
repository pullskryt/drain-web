const $=s=>document.querySelector(s), main=$('#main'), dlg=$('#details')
const icons={
 game:'M8 6h8c3 0 4 2 5 7l1 4c0 3-3 4-5 2l-3-3h-4l-3 3c-2 2-5 1-5-2l1-4c1-5 2-7 5-7Z M6 11h4m-2-2v4m7-1h.2M18 10h.2',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 stat:'M4 20v-8h3v8zM11 20V4h3v16zM18 20V9h3v11z',
 save:'M6 3h12v18l-6-4-6 4z',tg:'M21 3 2 11l7 3 3 6 9-17-2 17-10-6 12-11',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16 16l6 6',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
 sort:'M8 5h13M8 11h9M8 17h5M3 4v16m-2-3 2 3 3-3',
 next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
 arrow:'M3 12h17m-6-6 6 6-6 6',spark:'M12 1q0 11 11 11-11 0-11 11Q12 12 1 12 12 12 12 1Z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)))
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let games=[],picks=[],series=[],slide=0,term='',genre='',year='',sort='new',group='',mods=false,page='',saved=new Set()
try{saved=new Set(JSON.parse(localStorage.drainSaved||'[]'))}catch{}
const labels={games:'Игры',saved:'Избранное',stats:'Статистика',series:'Коллекции'}
const pic=(g,k)=>g.images[k]||g.images.hero||g.images.cover
const bg=(g,k)=>pic(g,k)?'style="--art:url('+pic(g,k)+')"':''
const save=g=>'<button class="save '+(saved.has(g.id)?'on':'')+'" aria-label="Избранное" aria-pressed="'+saved.has(g.id)+'" data-save="'+g.id+'">'+icon('save')+'</button>'
const meta=g=>[g.genre.split(',')[0],g.year,g.size].filter(Boolean).map(esc).join(' <i></i> ')
function hero(){
 const g=picks[slide]
 if(!g||!$('#hero'))return
 $('#hero').innerHTML=`<div class="art" ${bg(g,'hero')}></div><div class="feature">
 <small>${icon('spark')} В центре внимания</small>
 ${g.images.logo?'<img class="word" src="'+g.images.logo+'" alt="'+esc(g.name)+'">':'<h1>'+esc(g.name)+'</h1>'}
 <div class="meta">${meta(g)}</div><div class="actions"><button class="primary" data-game="${g.id}">Об игре ${icon('arrow')}</button>${save(g)}</div></div>
 <div class="controls"><div class="dots">${picks.map((_,i)=>'<button data-slide="'+i+'" aria-label="Слайд '+(i+1)+'" class="'+(i===slide?'current':'')+'"></button>').join('')}</div>
 <button data-dir="-1" aria-label="Назад">${icon('prev')}</button><button data-dir="1" aria-label="Вперёд">${icon('next')}</button></div>`
}
function tile(g){
 return `<article><button data-game="${g.id}" class="tile"><div class="poster">${g.images.cover?'<img loading="lazy" src="'+g.images.cover+'" alt="">':'<b>18+</b>'}</div><strong>${esc(g.name)}</strong><span>${esc(g.genre.split(',')[0])} · ${esc(g.year)}</span></button>${save(g)}</article>`
}
const options=(a,x)=>a.map(k=>'<option '+(x===k?'selected':'')+'>'+esc(k)+'</option>').join('')
const genres=g=>g.genre.split(',').map(s=>s.trim()).filter(Boolean)
const size=g=>(parseFloat(g.size.replace(',','.'))||0)*(/МБ|MB/i.test(g.size)?1:/ТБ|TB/i.test(g.size)?1048576:1024)
function list(){
 const a=games.filter(g=>(page!=='saved'||saved.has(g.id))&&(!group||group===g.series)&&(!genre||genres(g).includes(genre))&&(!year||year===g.year)&&(!mods||g.mods)&&g.name.toLowerCase().includes(term.trim().toLowerCase()))
 a.sort(({new:(a,b)=>b.revision-a.revision,name:(a,b)=>a.name.localeCompare(b.name,'ru'),year:(a,b)=>b.year-a.year,size:(a,b)=>size(b)-size(a),popular:(a,b)=>b.adds-a.adds})[sort])
 $('#count').textContent=a.length
 $('#grid').innerHTML=a.map(tile).join('')||'<div class="empty">'+(page==='saved'&&!saved.size?'Нажми на закладку у игры, чтобы сохранить её здесь.':'Ничего не найдено. Попробуй изменить фильтры.')+'</div>'
}
function catalog(){
 main.innerHTML=(page==='games'?'<section id="hero"></section>':group?'<a class="back" href="#series">'+icon('prev')+' Все коллекции</a>':'')+`
 <div class="tools"><h1>${esc(group|| (page==='games'?'Все игры':labels[page]))} <span id="count"></span></h1>
 <label class="search">${icon('search')}<input type="search" id="search" placeholder="Поиск игр" aria-label="Поиск игр"></label>
 <button id="filters" aria-expanded="false" aria-label="Фильтры">${icon('filter')}<span>Фильтры</span></button>
 <label class="sort">${icon('sort')}<select id="sort" aria-label="Сортировка"><option value="new">По обновлению</option><option value="name">По названию</option><option value="popular">По популярности</option><option value="year">По году</option><option value="size">По размеру</option></select></label></div>
 <div id="options" hidden><select id="genre" aria-label="Жанр"><option value="">Все жанры</option>${options([...new Set(games.flatMap(genres))].sort(),genre)}</select>
 <select id="year" aria-label="Год"><option value="">Все годы</option>${options([...new Set(games.map(g=>g.year).filter(Boolean))].sort().reverse(),year)}</select>
 <label><input id="mods" type="checkbox"> Есть моды</label><button id="clear">Сбросить</button></div><div id="grid"></div>`
 hero();list()
 $('#search').oninput=e=>{term=e.target.value;list()}
 $('#sort').value=sort;$('#sort').onchange=e=>{sort=e.target.value;list()}
 $('#genre').onchange=e=>{genre=e.target.value;list()}
 $('#year').onchange=e=>{year=e.target.value;list()}
 $('#mods').onchange=e=>{mods=e.target.checked;list()}
 $('#filters').onclick=()=>{$('#options').hidden=!$('#options').hidden;$('#filters').setAttribute('aria-expanded',!$('#options').hidden)}
 $('#clear').onclick=()=>{genre=year=term='';mods=false;$('#year').value=$('#genre').value=$('#search').value='';$('#mods').checked=false;list()}
}
function stats(){
 const sum=k=>games.reduce((s,g)=>s+g[k],0)
 const popular=games.filter(g=>g.adds).sort((a,b)=>b.adds-a.adds).slice(0,8)
 const rows=series.slice(0,8).map(([name,a])=>`<a href="#series/${encodeURIComponent(name)}" class="bar">${esc(name)}<b>${a.length}</b><div style="width:${100*a.length/series[0][1].length}%"></div></a>`).join('')
 main.innerHTML=`<h1>Статистика</h1><section class="numbers">${[['Игр в каталоге',games.length],['Добавлений в библиотеку',sum('adds')],['Игр с модами',games.filter(g=>g.mods).length],['Отзывов',sum('reviews')]].map(([k,v])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('')}</section>
 <div class="columns"><section><h2>Чаще добавляют</h2>${popular.map(g=>`<button data-game="${g.id}" class="rank"><div ${bg(g,'cover')}></div>${esc(g.name)}<b>${g.adds}</b></button>`).join('')||'Пока нет данных'}</section><section><h2>Игры в коллекциях</h2>${rows}</section></div>`
}
function route(){
 if(dlg.open)dlg.close()
 const [key,slug]=location.hash.slice(1).split('/')
 page=Object.hasOwn(labels,key)?key:'games'
 group=genre=year=term='';mods=false
 if(page==='series'&&slug)group=series.find(([k])=>encodeURIComponent(k)===slug)?.[0]||''
 document.querySelectorAll('header a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page))
 document.title=(group||labels[page])+' — Drain'
 if(page==='stats')stats()
 else if(page==='series'&&!group)main.innerHTML='<h1>Коллекции</h1><div class="shelf">'+series.map(([name,a])=>`<a href="#series/${encodeURIComponent(name)}" ${bg(a.find(g=>g.images.hero)||a[0],'hero')}><strong>${esc(name)}</strong><span>Игр в серии · ${a.length}</span></a>`).join('')+'</div>'
 else catalog()
 scrollTo(0,0)
}
function details(g){
 const media=['hero','0','1','2','3'].map(k=>g.images[k]).filter(Boolean)
 dlg.innerHTML=`<button class="close" aria-label="Закрыть">${icon('close')}</button>
 ${media.length?'<img class="big" src="'+media[0]+'" alt=""><div class="shots">'+media.map((url,i)=>'<button aria-label="Кадр '+(i+1)+'" data-shot="'+url+'"><img src="'+url+'" alt=""></button>').join('')+'</div>':''}
 <div class="info"><div><h2>${esc(g.name)}</h2>${save(g)}</div>
 <div class="meta">${meta(g)}</div><p>${esc(g.adult?'18+ · Материалы доступны в лаунчере.':g.description)}</p>
 <dl>${[['Издатель',g.publisher],['Жанры',g.genre],['Добавлений в библиотеку',g.adds],['Отзывов',g.reviews],['Моды',g.mods?'Есть':'Нет']].map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')}</dl></div>`
 dlg.showModal();dlg.scrollTop=0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(e.target===dlg||b?.classList.contains('close')){dlg.close();return}
 if(!b)return
 const d=b.dataset
 if(d.game)details(games.find(g=>g.id===d.game))
 if(d.shot)dlg.querySelector('.big').src=d.shot
 if(d.dir||d.slide){slide=d.dir?(slide+Number(d.dir)+picks.length)%picks.length:Number(d.slide);hero()}
 if(d.save){
  if(saved.has(d.save))saved.delete(d.save);else saved.add(d.save)
  try{localStorage.drainSaved=JSON.stringify([...saved])}catch{}
  document.querySelectorAll('[data-save="'+d.save+'"]').forEach(el=>{el.classList.toggle('on',saved.has(d.save));el.setAttribute('aria-pressed',saved.has(d.save))})
  if(page==='saved')list()
 }
})
fetch('games.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
 games=data.games
 picks=['Hollow Knight: Silksong','Celeste','Metro Exodus','Rain World','Nine Sols'].map(n=>games.find(g=>g.name===n&&g.images.hero)).filter(Boolean)
 const families=new Map()
 for(const g of games){if(!families.has(g.series))families.set(g.series,[]);families.get(g.series).push(g)}
 series=[...families].filter(([,a])=>a.length>1).sort((a,b)=>b[1].length-a[1].length)
 $('#stamp').textContent='Обновлено '+new Date(data.updated).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})
 window.onhashchange=route;route()
}).catch(()=>{main.innerHTML='<div class="empty">Каталог не загрузился. <a href="">Повторить</a></div>'})
