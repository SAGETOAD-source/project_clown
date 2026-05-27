document.addEventListener('DOMContentLoaded', function() {

// ═══════════════════════════════════════════
// DATA LAYER
// ═══════════════════════════════════════════
const DB = {
  get(k,def){try{const v=localStorage.getItem(k);return v?JSON.parse(v):def}catch{return def}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
};

// ═══════════════════════════════════════════
// CLOCK
// ═══════════════════════════════════════════
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function updateClock(){
  const n=new Date();
  const h=n.getHours(),m=n.getMinutes(),s=n.getSeconds();
  const showSec=DB.get('show_seconds',true);
  const fmt24=DB.get('clock24',true);
  let hd=h;let suffix='';
  if(!fmt24){hd=h%12||12;suffix=h<12?' AM':' PM'}
  document.getElementById('clock').textContent=
    String(hd).padStart(2,'0')+':'+String(m).padStart(2,'0')+(showSec?':'+String(s).padStart(2,'0'):'')+suffix;
  document.getElementById('date-str').textContent=
    DAYS[n.getDay()]+', '+n.getDate()+' '+MONTHS[n.getMonth()]+' '+n.getFullYear();
  const gr=document.getElementById('greeting');
  const name=DB.get('user_name','Krishu');
  const g=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  gr.innerHTML=g+', <span style="color:var(--accent)">'+name+'</span> ✦';
}
updateClock();
setInterval(updateClock,1000);

// ═══════════════════════════════════════════
// BACKGROUND / WALLPAPERS
// ═══════════════════════════════════════════
const WALLPAPERS=[
  {id:'w1',label:'Aurora',data:'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1920&q=80'},
  {id:'w2',label:'Nebula',data:'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1920&q=80'},
  {id:'w3',label:'Mountains',data:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'},
  {id:'w4',label:'Ocean',data:'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=1920&q=80'},
  {id:'w5',label:'Forest',data:'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=80'},
  {id:'w6',label:'City Night',data:'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1920&q=80'},
];
DB.get('custom_wps',[]).forEach(w=>{if(!WALLPAPERS.find(x=>x.id===w.id))WALLPAPERS.push(w)});
function applyWallpaper(id){
  const wp=WALLPAPERS.find(w=>w.id===id);
  if(!wp)return;
  document.getElementById('bg').style.backgroundImage='url('+wp.data+')';
  DB.set('active_wp',id);
}
applyWallpaper(DB.get('active_wp','w1'));

// ═══════════════════════════════════════════
// SHORTCUTS
// ═══════════════════════════════════════════
const DEFAULT_SHORTCUTS=[
  {url:'https://github.com',label:'GitHub',icon:'🐙'},
  {url:'https://youtube.com',label:'YouTube',icon:'▶️'},
  {url:'https://twitter.com',label:'Twitter',icon:'🐦'},
  {url:'https://reddit.com',label:'Reddit',icon:'🤖'},
  {url:'https://gmail.com',label:'Gmail',icon:'📧'},
];
function getShortcuts(){return DB.get('shortcuts',null)||DEFAULT_SHORTCUTS}
function renderShortcuts(){
  const row=document.getElementById('shortcuts-row');
  row.innerHTML='';
  getShortcuts().forEach((sc,i)=>{
    const a=document.createElement('a');
    a.className='sc';a.href=sc.url;a.target='_blank';
    a.innerHTML='<div class="sc-icon">'+sc.icon+'</div><div class="sc-label">'+sc.label+'</div>';
    a.addEventListener('contextmenu',e=>{
      e.preventDefault();
      if(confirm('Remove "'+sc.label+'"?')){const arr=getShortcuts();arr.splice(i,1);DB.set('shortcuts',arr);renderShortcuts()}
    });
    row.appendChild(a);
  });
  const add=document.createElement('div');
  add.className='sc sc-add';
  add.innerHTML='<div class="sc-icon" style="font-size:24px;color:var(--muted)">+</div><div class="sc-label">Add</div>';
  add.addEventListener('click',()=>{document.getElementById('sc-modal').classList.add('open');document.getElementById('sc-url').focus()});
  row.appendChild(add);
}
renderShortcuts();
function saveShortcut(){
  const url=document.getElementById('sc-url').value.trim();
  const label=document.getElementById('sc-label').value.trim()||'Link';
  const icon=document.getElementById('sc-emoji').value.trim()||'🔗';
  if(!url){showToast('Please enter a URL');return}
  const arr=getShortcuts();
  arr.push({url:url.startsWith('http')?url:'https://'+url,label,icon});
  DB.set('shortcuts',arr);renderShortcuts();closeModal();showToast('Shortcut added!');
}
function closeModal(){
  document.getElementById('sc-modal').classList.remove('open');
  ['sc-url','sc-label','sc-emoji'].forEach(id=>document.getElementById(id).value='');
}

// ═══════════════════════════════════════════
// SEARCH
// ═══════════════════════════════════════════
document.getElementById('searchInput').addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const v=e.target.value.trim();if(!v)return;
  const isUrl=/^https?:\/\/|^www\./i.test(v);
  window.location.href=isUrl?(v.startsWith('http')?v:'https://'+v):'https://www.google.com/search?q='+encodeURIComponent(v);
});

// ═══════════════════════════════════════════
// PANEL SYSTEM
// ═══════════════════════════════════════════
let currentPanel='';
function openPanel(type){
  if(currentPanel===type){closePanel();return}
  currentPanel=type;
  document.getElementById('panel').classList.add('open');
  document.getElementById('panel-title').textContent=
    type==='bookmarks'?'Bookmarks':type==='wallpaper'?'Wallpaper':'Settings';
  renderPanelBody(type);
}
function closePanel(){
  document.getElementById('panel').classList.remove('open');
  currentPanel='';
}
function renderPanelBody(type){
  const body=document.getElementById('panel-body');
  body.innerHTML='';
  if(type==='bookmarks')renderBookmarks(body);
  else if(type==='wallpaper')renderWallpaperPanel(body);
  else if(type==='settings')renderSettingsPanel(body);
}

// ═══════════════════════════════════════════
// BOOKMARKS — LumList style
// ═══════════════════════════════════════════
const DEFAULT_BM_TABS=[
  {id:'home',label:'🏠 Home',groups:[]},
  {id:'dev',label:'💻 Dev',groups:[]},
  {id:'work',label:'💼 Work',groups:[]},
  {id:'daily',label:'⚡ Daily',groups:[]},
  {id:'entertainment',label:'🎬 Fun',groups:[]},
  {id:'learning',label:'📚 Learn',groups:[]},
];

function getBMTabs(){return DB.get('bm_tabs',null)||JSON.parse(JSON.stringify(DEFAULT_BM_TABS))}
function saveBMTabs(t){DB.set('bm_tabs',t)}

let activeBMTab=DB.get('active_bm_tab','home');
let bmMode='view'; // 'view' | 'add-link' | 'add-group' | 'add-tab'

function getFavicon(url){
  try{const u=new URL(url.startsWith('http')?url:'https://'+url);return'https://www.google.com/s2/favicons?domain='+u.hostname+'&sz=32'}
  catch{return'🔗'}
}

function renderBookmarks(body){
  const tabs=getBMTabs();
  const tab=tabs.find(t=>t.id===activeBMTab)||tabs[0];

  // ── Tab bar ──
  const tabWrap=document.createElement('div');tabWrap.className='bm-tab-bar';
  tabs.forEach(t=>{
    const btn=document.createElement('button');
    btn.className='bm-tab-btn'+(t.id===activeBMTab?' active':'');
    btn.textContent=t.label;
    btn.addEventListener('click',()=>{activeBMTab=t.id;DB.set('active_bm_tab',t.id);renderPanelBody('bookmarks')});
    tabWrap.appendChild(btn);
  });
  // + new tab button
  const addTabBtn=document.createElement('button');addTabBtn.className='bm-tab-btn bm-tab-add';addTabBtn.textContent='+ Tab';
  addTabBtn.addEventListener('click',()=>{bmMode='add-tab';renderPanelBody('bookmarks')});
  tabWrap.appendChild(addTabBtn);
  body.appendChild(tabWrap);

  // ── Add Tab form ──
  if(bmMode==='add-tab'){
    const f=makeCard();
    f.innerHTML='<div class="bm-form-title">New Tab</div>';
    const inp=makeInput('Tab name (e.g. Gaming)');
    const emojiInp=makeInput('Emoji (e.g. 🎮)');
    emojiInp.maxLength=4;
    const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;margin-top:4px';
    const cancel=makeSmallBtn('Cancel','muted');cancel.addEventListener('click',()=>{bmMode='view';renderPanelBody('bookmarks')});
    const save=makeSmallBtn('Create','accent');
    save.addEventListener('click',()=>{
      const name=inp.value.trim();if(!name)return;
      const emoji=emojiInp.value.trim()||'📁';
      const id='tab_'+Date.now();
      const t=getBMTabs();t.push({id,label:emoji+' '+name,groups:[]});saveBMTabs(t);
      activeBMTab=id;bmMode='view';renderPanelBody('bookmarks');showToast('Tab created!');
    });
    row.appendChild(cancel);row.appendChild(save);
    f.appendChild(inp);f.appendChild(emojiInp);f.appendChild(row);
    body.appendChild(f);
    return;
  }

  // ── Content area ──
  const content=document.createElement('div');content.className='bm-content';

  if(!tab){body.appendChild(content);return}

  // ── Groups ──
  (tab.groups||[]).forEach((grp,gi)=>{
    const grpEl=document.createElement('div');grpEl.className='bm-group';
    const grpHeader=document.createElement('div');grpHeader.className='bm-group-header';
    const grpName=document.createElement('span');grpName.className='bm-group-name';grpName.textContent=grp.name;
    const grpActions=document.createElement('div');grpActions.style.cssText='display:flex;gap:4px;align-items:center';
    const addLinkBtn=document.createElement('button');addLinkBtn.className='bm-icon-btn';addLinkBtn.title='Add link';addLinkBtn.textContent='+';
    addLinkBtn.addEventListener('click',()=>{bmMode='add-link:'+gi;renderPanelBody('bookmarks')});
    const delGrpBtn=document.createElement('button');delGrpBtn.className='bm-icon-btn danger';delGrpBtn.title='Delete group';delGrpBtn.textContent='✕';
    delGrpBtn.addEventListener('click',()=>{
      if(!confirm('Delete group "'+grp.name+'"?'))return;
      const t=getBMTabs();const tb=t.find(x=>x.id===activeBMTab);
      tb.groups.splice(gi,1);saveBMTabs(t);renderPanelBody('bookmarks');showToast('Group deleted');
    });
    grpActions.appendChild(addLinkBtn);grpActions.appendChild(delGrpBtn);
    grpHeader.appendChild(grpName);grpHeader.appendChild(grpActions);
    grpEl.appendChild(grpHeader);

    // add-link form inline
    if(bmMode==='add-link:'+gi){
      const f=makeCard();f.style.margin='6px 0 4px';
      f.innerHTML='<div class="bm-form-title">Add Link</div>';
      const urlInp=makeInput('URL');
      const nameInp=makeInput('Name (optional)');
      const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;margin-top:4px';
      const cancel=makeSmallBtn('Cancel','muted');cancel.addEventListener('click',()=>{bmMode='view';renderPanelBody('bookmarks')});
      const save=makeSmallBtn('Add','accent');
      save.addEventListener('click',()=>{
        let url=urlInp.value.trim();if(!url)return;
        if(!url.startsWith('http'))url='https://'+url;
        let name=nameInp.value.trim();
        if(!name){try{name=new URL(url).hostname.replace('www.','')}catch{name=url}}
        const t=getBMTabs();const tb=t.find(x=>x.id===activeBMTab);
        tb.groups[gi].links=tb.groups[gi].links||[];
        tb.groups[gi].links.push({url,name});
        saveBMTabs(t);bmMode='view';renderPanelBody('bookmarks');showToast('Link added!');
      });
      row.appendChild(cancel);row.appendChild(save);
      f.appendChild(urlInp);f.appendChild(nameInp);f.appendChild(row);
      grpEl.appendChild(f);
    }

    // Links
    (grp.links||[]).forEach((link,li)=>{
      const linkEl=document.createElement('div');linkEl.className='bm-link-row';
      const fav=document.createElement('img');fav.className='bm-favicon';
      fav.src=getFavicon(link.url);fav.onerror=()=>{fav.style.display='none'};
      const lname=document.createElement('a');lname.className='bm-link-name';lname.href=link.url;lname.target='_blank';lname.textContent=link.name;
      const del=document.createElement('button');del.className='bm-icon-btn danger sm';del.textContent='✕';
      del.addEventListener('click',()=>{
        const t=getBMTabs();const tb=t.find(x=>x.id===activeBMTab);
        tb.groups[gi].links.splice(li,1);saveBMTabs(t);renderPanelBody('bookmarks');
      });
      linkEl.appendChild(fav);linkEl.appendChild(lname);linkEl.appendChild(del);
      grpEl.appendChild(linkEl);
    });

    content.appendChild(grpEl);
  });

  // ── Add Group ──
  if(bmMode==='add-group'){
    const f=makeCard();
    f.innerHTML='<div class="bm-form-title">New Group</div>';
    const inp=makeInput('Group name (e.g. Streaming)');
    const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;margin-top:4px';
    const cancel=makeSmallBtn('Cancel','muted');cancel.addEventListener('click',()=>{bmMode='view';renderPanelBody('bookmarks')});
    const save=makeSmallBtn('Create','accent');
    save.addEventListener('click',()=>{
      const name=inp.value.trim();if(!name)return;
      const t=getBMTabs();const tb=t.find(x=>x.id===activeBMTab);
      if(!tb.groups)tb.groups=[];
      tb.groups.push({name,links:[]});
      saveBMTabs(t);bmMode='view';renderPanelBody('bookmarks');showToast('Group created!');
    });
    row.appendChild(cancel);row.appendChild(save);
    f.appendChild(inp);f.appendChild(row);
    content.appendChild(f);
  }

  // ── Bottom action buttons ──
  const actions=document.createElement('div');actions.className='bm-actions-row';
  const addGrpBtn=document.createElement('button');addGrpBtn.className='bm-action-btn';addGrpBtn.textContent='+ Add Group';
  addGrpBtn.addEventListener('click',()=>{bmMode='add-group';renderPanelBody('bookmarks')});
  // Delete tab button (don't allow deleting last tab)
  const tabs2=getBMTabs();
  if(tabs2.length>1){
    const delTabBtn=document.createElement('button');delTabBtn.className='bm-action-btn danger';delTabBtn.textContent='Delete Tab';
    delTabBtn.addEventListener('click',()=>{
      if(!confirm('Delete this tab and all its links?'))return;
      const t=getBMTabs();const idx=t.findIndex(x=>x.id===activeBMTab);
      t.splice(idx,1);saveBMTabs(t);activeBMTab=t[0].id;
      bmMode='view';renderPanelBody('bookmarks');showToast('Tab deleted');
    });
    actions.appendChild(addGrpBtn);actions.appendChild(delTabBtn);
  } else {
    actions.appendChild(addGrpBtn);
  }
  content.appendChild(actions);
  body.appendChild(content);
}

// helpers
function makeCard(){const d=document.createElement('div');d.className='bm-form-card';return d}
function makeInput(ph){const i=document.createElement('input');i.className='bm-input';i.placeholder=ph;return i}
function makeSmallBtn(txt,type){
  const b=document.createElement('button');
  b.className='bm-small-btn '+(type==='accent'?'accent':'muted');
  b.textContent=txt;return b;
}

// ═══════════════════════════════════════════
// WALLPAPER PANEL
// ═══════════════════════════════════════════
function renderWallpaperPanel(body){
  const active=DB.get('active_wp','w1');
  const lbl=document.createElement('div');lbl.className='section-label';lbl.textContent='Built-in Wallpapers';body.appendChild(lbl);
  const grid=document.createElement('div');grid.className='wp-grid';
  WALLPAPERS.forEach(wp=>{
    const thumb=document.createElement('div');thumb.className='wp-thumb'+(active===wp.id?' active':'');
    const img=document.createElement('img');img.src=wp.data;img.alt=wp.label;img.loading='lazy';
    thumb.appendChild(img);
    thumb.addEventListener('click',()=>{applyWallpaper(wp.id);renderPanelBody('wallpaper')});
    grid.appendChild(thumb);
  });
  body.appendChild(grid);
  const lbl2=document.createElement('div');lbl2.className='section-label';lbl2.textContent='Upload Your Own';body.appendChild(lbl2);
  const uploadArea=document.createElement('div');uploadArea.className='wp-upload-area';
  uploadArea.innerHTML='📁 Click to upload an image<br><span style="font-size:10px;color:var(--muted)">JPG, PNG, WebP supported</span>';
  const fileInput=document.createElement('input');fileInput.type='file';fileInput.accept='image/*';fileInput.style.display='none';
  fileInput.addEventListener('change',uploadWallpaper);
  uploadArea.addEventListener('click',()=>fileInput.click());
  body.appendChild(uploadArea);body.appendChild(fileInput);
  const custom=DB.get('custom_wps',[]);
  if(custom.length>0){
    const lbl3=document.createElement('div');lbl3.className='section-label';lbl3.style.marginTop='12px';lbl3.textContent='Your Uploads';body.appendChild(lbl3);
    custom.forEach(wp=>{
      const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;margin-bottom:6px';
      const thumb=document.createElement('div');thumb.className='wp-thumb'+(active===wp.id?' active':'');thumb.style.cssText='width:80px;height:50px;flex-shrink:0';
      const img=document.createElement('img');img.src=wp.data;img.style.cssText='width:100%;height:100%;object-fit:cover';
      thumb.appendChild(img);thumb.addEventListener('click',()=>{applyWallpaper(wp.id);renderPanelBody('wallpaper')});
      const name=document.createElement('span');name.style.cssText='font-size:11px;font-family:\'JetBrains Mono\',monospace;color:var(--muted);flex:1';name.textContent=wp.label;
      const del=document.createElement('button');del.className='btn btn-danger';del.textContent='✕';
      del.addEventListener('click',()=>removeCustomWp(wp.id));
      row.appendChild(thumb);row.appendChild(name);row.appendChild(del);body.appendChild(row);
    });
  }
}
function uploadWallpaper(e){
  const file=e.target.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=function(ev){
    const id='cw_'+Date.now();
    const label=file.name.replace(/\.[^.]+$/,'').substring(0,20);
    const data=ev.target.result;
    const custom=DB.get('custom_wps',[]);
    custom.push({id,label,data});
    if(custom.length>5)custom.shift();
    DB.set('custom_wps',custom);WALLPAPERS.push({id,label,data});
    applyWallpaper(id);renderPanelBody('wallpaper');showToast('Wallpaper applied!');
  };
  reader.readAsDataURL(file);
}
function removeCustomWp(id){
  let custom=DB.get('custom_wps',[]).filter(w=>w.id!==id);
  DB.set('custom_wps',custom);
  const idx=WALLPAPERS.findIndex(w=>w.id===id);
  if(idx>-1)WALLPAPERS.splice(idx,1);
  if(DB.get('active_wp','w1')===id)applyWallpaper('w1');
  renderPanelBody('wallpaper');showToast('Removed');
}

// ═══════════════════════════════════════════
// SETTINGS PANEL — fully customizable
// ═══════════════════════════════════════════
function renderSettingsPanel(body){
  const s24=DB.get('clock24',true);
  const showSec=DB.get('show_seconds',true);
  const userName=DB.get('user_name','Krishu');
  const weatherCity=DB.get('weather_city','Siliguri');
  const weatherLat=DB.get('weather_lat',26.7271);
  const weatherLon=DB.get('weather_lon',88.3953);

  function sec(title){
    const d=document.createElement('div');
    d.style.cssText='font-size:9px;font-family:\'JetBrains Mono\',monospace;color:var(--accent);letter-spacing:2px;text-transform:uppercase;margin:14px 0 8px;';
    d.textContent=title;body.appendChild(d);
  }
  function row(label,sub,control){
    const r=document.createElement('div');r.className='setting-row';
    const info=document.createElement('div');
    const l=document.createElement('div');l.className='setting-label';l.textContent=label;
    const s=document.createElement('div');s.className='setting-sub';s.textContent=sub;
    info.appendChild(l);if(sub)info.appendChild(s);r.appendChild(info);r.appendChild(control);body.appendChild(r);
  }
  function toggle(key,on,cb){
    const t=document.createElement('div');t.className='toggle'+(on?' on':'');
    t.addEventListener('click',()=>{const now=DB.get(key,true);DB.set(key,!now);t.classList.toggle('on',!now);if(cb)cb();else updateClock()});
    return t;
  }
  function btn(text,cls,action){
    const b=document.createElement('button');b.className='btn '+(cls||'btn-danger');b.style.fontSize='11px';b.textContent=text;
    b.addEventListener('click',action);return b;
  }
  function textInput(val,ph,onSave){
    const wrap=document.createElement('div');wrap.style.cssText='display:flex;gap:6px;align-items:center';
    const inp=document.createElement('input');
    inp.style.cssText='flex:1;background:rgba(255,255,255,0.06);border:1px solid var(--border);border-radius:6px;padding:5px 8px;font-family:\'JetBrains Mono\',monospace;font-size:11px;color:var(--text);outline:none';
    inp.value=val;inp.placeholder=ph;
    const s=document.createElement('button');s.className='btn btn-primary';s.style.cssText='padding:4px 10px;font-size:11px';s.textContent='Save';
    s.addEventListener('click',()=>{onSave(inp.value.trim());showToast('Saved!')});
    wrap.appendChild(inp);wrap.appendChild(s);return wrap;
  }

  // — Personal —
  sec('Personal');
  row('Your name','Shown in greeting',textInput(userName,'Your name',v=>{if(v){DB.set('user_name',v);updateClock()}}));

  // — Clock —
  sec('Clock');
  row('24-hour clock','',toggle('clock24',s24));
  row('Show seconds','',toggle('show_seconds',showSec));

  // — Weather —
  sec('Weather Location');
  const cityWrap=document.createElement('div');cityWrap.style.cssText='display:flex;flex-direction:column;gap:6px;';

  const cityRow=document.createElement('div');cityRow.style.cssText='display:flex;gap:6px;align-items:center';
  const cityInp=document.createElement('input');
  cityInp.style.cssText='flex:1;background:rgba(255,255,255,0.06);border:1px solid var(--border);border-radius:6px;padding:5px 8px;font-family:\'JetBrains Mono\',monospace;font-size:11px;color:var(--text);outline:none';
  cityInp.value=weatherCity;cityInp.placeholder='City name';
  cityRow.appendChild(cityInp);

  const coordRow=document.createElement('div');coordRow.style.cssText='display:flex;gap:6px';
  const latInp=document.createElement('input');
  latInp.style.cssText='flex:1;background:rgba(255,255,255,0.06);border:1px solid var(--border);border-radius:6px;padding:5px 8px;font-family:\'JetBrains Mono\',monospace;font-size:11px;color:var(--text);outline:none';
  latInp.value=weatherLat;latInp.placeholder='Latitude';
  const lonInp=document.createElement('input');
  lonInp.style.cssText='flex:1;background:rgba(255,255,255,0.06);border:1px solid var(--border);border-radius:6px;padding:5px 8px;font-family:\'JetBrains Mono\',monospace;font-size:11px;color:var(--text);outline:none';
  lonInp.value=weatherLon;lonInp.placeholder='Longitude';
  coordRow.appendChild(latInp);coordRow.appendChild(lonInp);

  const hint=document.createElement('div');
  hint.style.cssText='font-size:9px;font-family:\'JetBrains Mono\',monospace;color:var(--muted);line-height:1.5';
  hint.innerHTML='Find coords: <a href="https://www.latlong.net" target="_blank" style="color:var(--accent3)">latlong.net</a>';

  const saveWeatherBtn=document.createElement('button');saveWeatherBtn.className='btn btn-primary';saveWeatherBtn.style.cssText='width:100%;margin-top:2px';saveWeatherBtn.textContent='Update Weather Location';
  saveWeatherBtn.addEventListener('click',()=>{
    const city=cityInp.value.trim();
    const lat=parseFloat(latInp.value);
    const lon=parseFloat(lonInp.value);
    if(!city||isNaN(lat)||isNaN(lon)){showToast('Fill in all fields');return}
    DB.set('weather_city',city);DB.set('weather_lat',lat);DB.set('weather_lon',lon);
    document.getElementById('w-city').textContent=city+', IN';
    fetchWeather();showToast('Location updated!');
  });

  cityWrap.appendChild(cityRow);cityWrap.appendChild(coordRow);cityWrap.appendChild(hint);cityWrap.appendChild(saveWeatherBtn);
  const weatherRowEl=document.createElement('div');weatherRowEl.className='setting-row';weatherRowEl.style.flexDirection='column';weatherRowEl.style.alignItems='stretch';weatherRowEl.style.gap='6px';
  const wLabel=document.createElement('div');wLabel.className='setting-label';wLabel.textContent='Location';
  weatherRowEl.appendChild(wLabel);weatherRowEl.appendChild(cityWrap);body.appendChild(weatherRowEl);

  // — Quotes —
  sec('Daily Spark Widget');
  row('Anime mode','Show anime quotes instead of generic',toggle('anime_quotes',DB.get('anime_quotes',true),()=>{showQuote()}));

  // — Data —
  sec('Data');
  row('Reset shortcuts','Restore defaults',btn('Reset','btn-danger',()=>{if(confirm('Reset?')){DB.set('shortcuts',null);renderShortcuts();showToast('Reset')}}));
  row('Clear bookmarks','Delete all tabs & links',btn('Clear','btn-danger',()=>{if(confirm('Clear all bookmarks?')){saveBMTabs(null);showToast('Cleared');if(currentPanel==='bookmarks')renderPanelBody('bookmarks')}}));

  const tips=document.createElement('div');
  tips.style.cssText='font-size:10px;font-family:\'JetBrains Mono\',monospace;color:var(--muted);margin-top:14px;line-height:1.8';
  tips.innerHTML='✦ Right-click shortcut to remove<br>✦ Bookmarks: tabs → groups → links<br>✦ Weather: get coords from latlong.net<br>✦ Toggle anime quotes in settings above';
  body.appendChild(tips);
}

// ═══════════════════════════════════════════
// FOCUS TIMER
// ═══════════════════════════════════════════
let focusSeconds=25*60,focusRunning=false,focusInterval=null,focusDuration=25*60;
function renderFocusDisplay(){
  const m=Math.floor(focusSeconds/60),s=focusSeconds%60;
  const el=document.getElementById('focus-display');
  el.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
  el.className='focus-display'+(focusRunning?' running':focusSeconds===0?' done':'');
}
function toggleFocus(){
  if(focusSeconds===0){resetFocus();return}
  focusRunning=!focusRunning;
  document.getElementById('focus-btn').textContent=focusRunning?'⏸ Pause':'▶ Start';
  if(focusRunning){
    focusInterval=setInterval(()=>{
      focusSeconds--;renderFocusDisplay();
      if(focusSeconds===0){clearInterval(focusInterval);focusRunning=false;document.getElementById('focus-btn').textContent='↺ Again';showToast('🎉 Focus session done!')}
    },1000);
  } else {clearInterval(focusInterval)}
}
function resetFocus(){
  clearInterval(focusInterval);focusRunning=false;focusSeconds=focusDuration;
  document.getElementById('focus-btn').textContent='▶ Start';renderFocusDisplay();
}
function setFocusPreset(min,el){
  document.querySelectorAll('.focus-preset').forEach(p=>p.classList.remove('active-preset'));
  el.classList.add('active-preset');focusDuration=min*60;resetFocus();
}
renderFocusDisplay();

// ═══════════════════════════════════════════
// QUICK NOTE
// ═══════════════════════════════════════════
const noteArea=document.getElementById('note-area');
noteArea.value=DB.get('quick_note','');
function updateNoteCount(){
  document.getElementById('note-count').textContent=noteArea.value.length+' / 300';
  DB.set('quick_note',noteArea.value);
}
updateNoteCount();
function saveNote(){showToast('Note saved ✓')}

// ═══════════════════════════════════════════
// DAILY SPARK — ANIME QUOTES
// ═══════════════════════════════════════════
const ANIME_QUOTES=[
  {t:"If you don't take risks, you can't create a future.",a:"Monkey D. Luffy — One Piece"},
  {t:"The world isn't perfect. But it's there for us, doing the best it can.",a:"Roy Mustang — Fullmetal Alchemist"},
  {t:"People's lives don't end when they die. It ends when they lose faith.",a:"Itachi Uchiha — Naruto"},
  {t:"Hard work is worthless for those that don't believe in themselves.",a:"Naruto Uzumaki — Naruto"},
  {t:"To know sorrow is not terrifying. What is terrifying is to know you can't go back to happiness you could have.",a:"Matsumoto — Bleach"},
  {t:"If you can't do something, then don't. Focus on what you can.",a:"Shiroe — Log Horizon"},
  {t:"A lesson without pain is meaningless. That's because no one can gain without sacrificing something.",a:"Edward Elric — FMA: Brotherhood"},
  {t:"Even if I'm worthless and carry demon blood... I won't let anyone kill those dear to me.",a:"Tanjiro — Demon Slayer"},
  {t:"Whatever you lose, you'll find it again. But what you throw away you'll never get back.",a:"Kenshin Himura — Rurouni Kenshin"},
  {t:"Fear is not evil. It tells you what your weakness is.",a:"Gildarts — Fairy Tail"},
  {t:"If you don't share someone's pain, you can never understand them.",a:"Nagato — Naruto"},
  {t:"The only ones who should kill are those who are prepared to be killed.",a:"Lelouch — Code Geass"},
  {t:"I'll keep moving forward even if my legs are broken.",a:"Rock Lee — Naruto"},
  {t:"Do not think about other things. There is only one thing you can do. So master that one thing.",a:"Saitama — One Punch Man"},
  {t:"Simplicity is the easiest path to true beauty.",a:"Seijuro Akashi — Kuroko no Basket"},
  {t:"An excellent ruler does not need war. Only charisma.",a:"Sinbad — Magi"},
  {t:"You can die any time, but living takes true courage.",a:"Kenshin Himura — Rurouni Kenshin"},
  {t:"Every day, I eat. Every day, I work. That is my one and only revenge.",a:"Reiner Braun — Attack on Titan"},
  {t:"Power comes in response to a need, not a desire.",a:"Son Goku — Dragon Ball Z"},
  {t:"The fake exists. The real also exists. Between them is a wall — and that wall is time.",a:"Kurisu Makise — Steins;Gate"},
  {t:"You should enjoy the little detours to the fullest. Because that's where you'll find the things more important than what you want.",a:"Ging Freecss — HxH"},
  {t:"Sometimes I do feel like I'm a failure. Like there's no hope for me. But even so, I'm not gonna give up.",a:"Izuku Midoriya — My Hero Academia"},
  {t:"A person grows up when he's able to overcome hardships.",a:"Pain — Naruto"},
  {t:"Don't give up! There's no shame in falling down. The true shame is to not stand back up.",a:"All Might — My Hero Academia"},
];

const GENERIC_QUOTES=[
  {t:"Done is better than perfect.",a:"Sheryl Sandberg"},
  {t:"Code is like humor. When you have to explain it, it's bad.",a:"Cory House"},
  {t:"First, solve the problem. Then, write the code.",a:"John Johnson"},
  {t:"Make it work, make it right, make it fast.",a:"Kent Beck"},
  {t:"The only way to do great work is to love what you do.",a:"Steve Jobs"},
  {t:"Simplicity is the soul of efficiency.",a:"Austin Freeman"},
];

let quoteIdx=DB.get('quote_idx',0);
function getQuoteList(){return DB.get('anime_quotes',true)?ANIME_QUOTES:GENERIC_QUOTES}
function showQuote(){
  const list=getQuoteList();
  const q=list[quoteIdx%list.length];
  document.getElementById('quote-text').textContent='\u201c'+q.t+'\u201d';
  document.getElementById('quote-author').textContent='\u2014 '+q.a;
}
function nextQuote(){
  quoteIdx=(quoteIdx+1)%getQuoteList().length;
  DB.set('quote_idx',quoteIdx);
  const ref=document.getElementById('quote-refresh');
  ref.style.transform='rotate(180deg)';
  setTimeout(()=>ref.style.transform='',400);
  showQuote();
}
showQuote();

// ═══════════════════════════════════════════
// DAILY TECH BYTE
// ═══════════════════════════════════════════
const TECH_BYTES=[
  {tag:'algo',tagLabel:'Algorithm',title:'Big-O Notation',body:'Time complexity measures how runtime grows with input size. O(1) = constant, O(log n) = binary search, O(n) = linear scan, O(n²) = nested loops. Always aim for the lowest O possible.'},
  {tag:'concept',tagLabel:'Concept',title:'What is a Hash Table?',body:'A hash table maps keys to values using a hash function. Average lookup/insert/delete is O(1). Collisions happen when two keys hash to the same slot — resolved by chaining or open addressing.'},
  {tag:'tip',tagLabel:'Coding Tip',title:'Use const over let',body:'Prefer const in JS/TS unless you need to reassign. It does not make objects immutable but prevents accidental rebinding, making intent clearer and bugs rarer.'},
  {tag:'fact',tagLabel:'Tech Fact',title:'Git is a DAG',body:'Git stores commits as a Directed Acyclic Graph (DAG). Each commit points to its parent(s). Branches are just lightweight pointers to a commit — not copies of code.'},
  {tag:'algo',tagLabel:'Algorithm',title:'Binary Search',body:'Binary search finds an element in a sorted array in O(log n) by repeatedly halving the search space. On 1 million items it takes at most ~20 comparisons vs 1,000,000 for linear search.'},
  {tag:'os',tagLabel:'OS',title:'Processes vs Threads',body:'A process has its own memory space. Threads share memory within a process. Threads are lighter but need synchronization (mutexes, locks) to avoid race conditions.'},
  {tag:'concept',tagLabel:'Concept',title:'TCP vs UDP',body:'TCP guarantees delivery, ordering, error-checking — used for HTTP, email. UDP is faster, connectionless — used for video streaming, gaming, DNS where speed beats reliability.'},
  {tag:'tip',tagLabel:'Coding Tip',title:'Early Return Pattern',body:'Instead of deeply nested if-else, return early on invalid conditions. Keeps the happy path at the left margin, reduces cognitive load, and makes code much easier to follow.'},
  {tag:'fact',tagLabel:'Tech Fact',title:"Moore's Law",body:"Moore's Law (1965): transistor count doubles roughly every 2 years. Physical limits have slowed it. The industry now focuses on parallelism and specialized chips like GPUs and TPUs."},
  {tag:'algo',tagLabel:'Algorithm',title:'Dynamic Programming',body:'DP breaks a problem into overlapping subproblems and caches results (memoization). Classic examples: Fibonacci, Longest Common Subsequence, 0/1 Knapsack. If solving same sub-problem twice — think DP.'},
  {tag:'concept',tagLabel:'Concept',title:'What is Recursion?',body:'Recursion is when a function calls itself with a smaller input until hitting a base case. Every recursive solution has an iterative equivalent. Watch for stack overflows on large inputs.'},
  {tag:'os',tagLabel:'OS',title:'Virtual Memory',body:'The OS gives each process the illusion of a large private address space. Pages are mapped to physical RAM or disk. Page faults occur when a page is not in RAM — the OS loads it.'},
  {tag:'tip',tagLabel:'Coding Tip',title:'Naming Variables Well',body:'Variable names should say what, not how. userAge beats x. isAuthenticated beats flag. Code is read far more than written — good names are free documentation.'},
  {tag:'fact',tagLabel:'Tech Fact',title:'IPv4 vs IPv6',body:'IPv4 has ~4.3 billion addresses — all allocated. IPv6 has 340 undecillion addresses. Despite IPv6 existing since 1998, full adoption is slow due to NAT, legacy hardware, and ISP inertia.'},
  {tag:'algo',tagLabel:'Algorithm',title:'Sorting Showdown',body:'Quicksort avg O(n log n), worst O(n²). Mergesort always O(n log n) but needs O(n) space. Heapsort O(n log n) in-place. For nearly-sorted data, Insertion Sort O(n) beats them all.'},
  {tag:'concept',tagLabel:'Concept',title:'REST vs GraphQL',body:'REST uses multiple endpoints. GraphQL uses one endpoint — client specifies exactly what data it needs. GraphQL avoids over-fetching but adds client-side complexity.'},
  {tag:'os',tagLabel:'OS',title:'Deadlock: 4 Conditions',body:'Deadlock needs all 4: (1) Mutual exclusion, (2) Hold and wait, (3) No preemption, (4) Circular wait. Break any one to prevent it. The Bankers Algorithm is a classic avoidance strategy.'},
  {tag:'tip',tagLabel:'Coding Tip',title:'Git Commit Messages',body:'Follow: type(scope): short description. Types: feat, fix, refactor, docs, test. Good: "fix(auth): handle expired JWT tokens". Bad: "stuff". Your future self will thank you.'},
  {tag:'fact',tagLabel:'Tech Fact',title:'Linux Powers the Cloud',body:'Over 90% of cloud servers run Linux. Android is Linux-based. The ISS runs Linux. Linus Torvalds started it in 1991 as a hobby project. Open source at its finest.'},
  {tag:'concept',tagLabel:'Concept',title:'Stack vs Heap',body:'Stack memory is LIFO, fast, auto-managed — stores function frames and local vars. Heap is for dynamic allocation — larger but slower and must be manually freed or GC-d.'},
  {tag:'algo',tagLabel:'Algorithm',title:'BFS vs DFS',body:'BFS (queue) finds shortest path in unweighted graphs. DFS (stack/recursion) goes deep first, uses less memory, good for cycle detection and topological sort. Choose based on the problem.'},
  {tag:'tip',tagLabel:'Coding Tip',title:'DRY Principle',body:'Do Not Repeat Yourself. If you have written the same logic twice, extract it. But do not over-abstract early — wait until you see the same pattern 3 times before generalizing.'},
  {tag:'concept',tagLabel:'Concept',title:'What is a Pointer?',body:'A pointer stores the memory address of another variable. In C: int *p = &x. Pointers allow direct memory manipulation and dynamic data structures — and are why segfaults exist.'},
  {tag:'fact',tagLabel:'Tech Fact',title:'SQL is 50+ Years Old',body:'SQL was developed at IBM in the early 1970s. Despite NoSQL\'s rise, relational databases still dominate enterprise. PostgreSQL, MySQL, SQLite — SQL remains unbeaten for structured data.'},
  {tag:'os',tagLabel:'OS',title:'Cache Hierarchy',body:'CPUs have L1, L2, L3 caches. L1 fastest (~1ns), L3 slower (~10ns), RAM ~100ns, SSD ~100µs, HDD ~10ms. Algorithms that exploit cache locality are dramatically faster.'},
  {tag:'algo',tagLabel:'Algorithm',title:"Dijkstra's Algorithm",body:'Finds shortest paths from source in weighted graph with non-negative edges. Uses a priority queue. Time: O((V+E) log V). For negative edges use Bellman-Ford instead.'},
  {tag:'tip',tagLabel:'Coding Tip',title:'Test Edge Cases First',body:'Before coding main logic, list edge cases: empty input, single element, max size, negatives, null. Writing tests first (TDD) forces thinking about behavior before implementation.'},
  {tag:'concept',tagLabel:'Concept',title:'Functional vs OOP',body:'OOP organizes code around objects with state and methods. Functional treats computation as pure functions with no side effects. Modern languages like Kotlin, Scala, Rust blend both.'},
];
const todayKey=new Date().toDateString();
let techBase=Math.abs([...todayKey].reduce((a,c)=>a+c.charCodeAt(0),0))%TECH_BYTES.length;
let techOffset=DB.get('tech_offset_'+todayKey,0);
let techIdx=(techBase+techOffset)%TECH_BYTES.length;
function renderTechByte(){
  const b=TECH_BYTES[techIdx];
  const icons={algo:'⚙',tip:'💡',fact:'🌐',concept:'🧠',os:'🖥'};
  document.getElementById('tech-tag').innerHTML='<span class="tech-tag '+b.tag+'">'+icons[b.tag]+' '+b.tagLabel+'</span>';
  document.getElementById('tech-title').textContent=b.title;
  document.getElementById('tech-body').textContent=b.body;
  const nav=document.getElementById('tech-nav');nav.innerHTML='';
  for(let i=0;i<5;i++){const d=document.createElement('span');d.className='tech-dot'+(i===2?' active':'');nav.appendChild(d)}
  const nb=document.createElement('span');nb.className='tech-next';nb.textContent='next byte →';
  nb.addEventListener('click',nextTechByte);nav.appendChild(nb);
}
function nextTechByte(){
  techOffset=(techOffset+1)%TECH_BYTES.length;
  DB.set('tech_offset_'+todayKey,techOffset);
  techIdx=(techBase+techOffset)%TECH_BYTES.length;
  renderTechByte();showToast('New byte 🧠');
}
renderTechByte();

// ═══════════════════════════════════════════
// WEATHER — customizable location
// ═══════════════════════════════════════════
async function fetchWeather(){
  const lat=DB.get('weather_lat',26.7271);
  const lon=DB.get('weather_lon',88.3953);
  const city=DB.get('weather_city','Siliguri');
  try{
    const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current_weather=true&temperature_unit=celsius');
    const d=await r.json();
    const cw=d.current_weather;
    const temp=Math.round(cw.temperature);
    const c=cw.weathercode;
    const icon=c===0?'☀️':c<=2?'⛅':c===3?'☁️':c<=49?'🌫':c<=59?'🌦':c<=69?'🌧':c<=79?'🌨':c<=99?'⛈':'🌡';
    const desc=c===0?'Clear sky':c===1?'Mainly clear':c===2?'Partly cloudy':c===3?'Overcast':c<=49?'Foggy':c<=59?'Drizzle':c<=69?'Rainy':c<=79?'Snowy':c<=99?'Thunderstorm':'Unknown';
    document.getElementById('w-icon').textContent=icon;
    document.getElementById('w-temp').textContent=temp+'°C';
    document.getElementById('w-desc').textContent=desc;
    document.getElementById('w-city').textContent=city;
  }catch{
    document.getElementById('w-icon').textContent='🌡';
    document.getElementById('w-desc').textContent='Unavailable';
  }
}
fetchWeather();

// ═══════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════
let toastTimer;
function showToast(msg){
  const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
}

// ═══════════════════════════════════════════
// WIRE UP ALL EVENTS
// ═══════════════════════════════════════════
document.getElementById('btn-bookmarks').addEventListener('click',()=>openPanel('bookmarks'));
document.getElementById('btn-wallpaper').addEventListener('click',()=>openPanel('wallpaper'));
document.getElementById('btn-settings').addEventListener('click',()=>openPanel('settings'));

// AI button — uses search input text or opens Claude directly
document.getElementById('ai-btn').addEventListener('click',()=>{
  const q=document.getElementById('searchInput').value.trim();
  if(q){window.open('https://claude.ai/new?q='+encodeURIComponent(q),'_blank')}
  else{window.open('https://claude.ai','_blank')}
});
document.getElementById('panel-close-btn').addEventListener('click',closePanel);
document.getElementById('modal-cancel-btn').addEventListener('click',closeModal);
document.getElementById('modal-add-btn').addEventListener('click',saveShortcut);
document.getElementById('sc-modal').addEventListener('click',e=>{if(e.target===document.getElementById('sc-modal'))closeModal()});
document.getElementById('focus-btn').addEventListener('click',toggleFocus);
document.getElementById('focus-reset-btn').addEventListener('click',resetFocus);
document.querySelectorAll('.focus-preset').forEach(el=>el.addEventListener('click',()=>setFocusPreset(parseInt(el.dataset.min),el)));
document.getElementById('note-area').addEventListener('input',updateNoteCount);
document.getElementById('note-save-btn').addEventListener('click',saveNote);
document.getElementById('quote-refresh').addEventListener('click',nextQuote);
const techRefreshBtn=document.getElementById('tech-refresh-btn');
techRefreshBtn.addEventListener('click',nextTechByte);
techRefreshBtn.addEventListener('mouseover',()=>techRefreshBtn.style.opacity='.8');
techRefreshBtn.addEventListener('mouseout',()=>techRefreshBtn.style.opacity='.35');
document.getElementById('app').addEventListener('click',e=>{
  if(currentPanel&&!e.target.closest('.icon-btn')&&!e.target.closest('.sc-add')&&!e.target.closest('.widget'))closePanel();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePanel();closeModal()}});

}); // end DOMContentLoaded
