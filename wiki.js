(()=>{"use strict";
const D=window.WIKI, M=document.getElementById('main'), items=D.items, byId=new Map(items.map(x=>[x.id,x]));
const C=D.categories, groups=D.groups, rates=Object.fromEntries(Object.keys(C).map(c=>[c,items.filter(x=>x.category===c).length]));
const cats={keys:'57',tools:'109',weapons:'81',consumables:'1',equipment:'52',components:'20',others:'158',quest:'174',storage:'9053'};
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const encode=x=>encodeURIComponent(x), route=(p,q='')=>'#'+p+(q?'/'+encode(q):'');
const link=(p,q,label)=>'<a href="'+route(p,q)+'">'+esc(label)+'</a>';
const icon=(x,big=false)=>x?.icon?'<img class="ico '+(big?'big':'')+'" src="'+esc(x.icon)+'" width="32" height="32" alt="" loading="lazy">':'<span class="ico placeholder '+(big?'big':'')+'" aria-hidden="true">'+esc((x?.name||'物').slice(0,1))+'</span>';
const itemlink=(x,withIcon=false)=>x?'<a href="'+route('item',x.id)+'">'+(withIcon?icon(x)+' ':'')+esc(x.name)+'</a>':'';
const chip=(s,k='')=>'<span class="badge '+k+'">'+esc(s)+'</span>';
const legality=x=>x.legal==null?chip('未逐项核验','gray'):x.legal?chip('违禁品','red'):chip('非违禁品');
const categoryLabel=x=>C[x.category]||'物品';
const madeBy=new Map(), usedIn=new Map();
for(const r of D.recipes){if(!madeBy.has(r.product.id))madeBy.set(r.product.id,[]);madeBy.get(r.product.id).push(r);for(const k of new Set(r.ingredients.map(i=>i.id))){if(!usedIn.has(k))usedIn.set(k,[]);usedIn.get(k).push(r)}}
const aliasMap=new Map(items.filter(x=>x.name.length>=3).map(x=>[x.name,x]));
for(const [name,id] of [['DVD 教学光盘','157'],['DVD','157'],['熟卷饼','187'],['生卷饼','186'],['高级厕纸','162'],['融化的巧克力','77'],['木支架','125'],['锋利茶盘','2007'],['喷火器','2006']]) if(byId.has(id))aliasMap.set(name,byId.get(id));
const namePattern=new RegExp([...aliasMap.keys()].sort((a,b)=>b.length-a.length).map(n=>Array.from(n,c=>String.fromCharCode(92)+'u{'+c.codePointAt(0).toString(16)+'}').join('')).join('|'),'gu');
function linked(s){let out='',at=0;for(const m of String(s||'').matchAll(namePattern)){out+=esc(s.slice(at,m.index))+itemlink(aliasMap.get(m[0]));at=m.index+m[0].length}return out+esc(String(s||'').slice(at))}
function summaryFor(x){if(x.desc)return x.desc;if(x.wikiNote)return x.wikiNote;let u=usedIn.get(x.id)||[],m=madeBy.get(x.id)||[];if(u.length)return '合成材料：'+[...new Set(u.map(r=>r.product.name))].slice(0,4).join('、')+(u.length>4?' 等':'');if(m.length)return '可通过游戏内合成获得';if(x.source?.length)return '获取索引：'+x.source.join('、');return '暂无已核实的专属效果'}
const sourceTypes=['书桌','囚犯','商人','狱警','合成','工作','场景','关卡限定'];
function sourceMatches(x,k){return k==='合成'?(madeBy.has(x.id)||x.source.includes(k)):k==='未确认'?(!x.source.length&&!madeBy.has(x.id)):x.source.includes(k)}

function categoryPath(){let hash=decodeURIComponent(location.hash.slice(1)||'home');return hash.split('/')}
function title(name,lead='',crumb=''){document.title=name+' - 逃脱者1 综合扩展版 Wiki';return '<div class="crumb">'+link('home','','首页')+(crumb?' <span>›</span> '+crumb:'')+'</div><div class="title-row"><h1>'+esc(name)+'</h1><span class="version-chip">Android · 综合扩展版</span></div>'+(lead?'<p class="intro">'+esc(lead)+'</p>':'')}
function panel(title,body){return '<section class="panel"><h3>'+title+'</h3><div class="pbody">'+body+'</div></section>'}
function listLinks(a){return '<ul class="listlinks">'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>'}
const groupIcons={growth:'158',storage:'9053',craft:'157',items:'150',place:'33',npc:'102',combat:'52',explore:'9075',ui:'9067'};
function side(){
const links=(caption,a)=>'<div class="sidegroup"><div class="caption">'+esc(caption)+'</div>'+a.map(([p,q,t,ico])=>'<a href="'+route(p,q)+'">'+(ico?icon(byId.get(ico)):'<span class="side-ico"></span>')+esc(t)+'</a>').join('')+'</div>';
document.getElementById('sideNav').innerHTML=links('内容',['home','guide','items','recipes','sources','stats','changes','gallery'].map((p,i)=>[p,'',['Wiki 首页','玩家指南','物品图鉴','合成配方','获取方式','数值手册','原版差异','实机图集'][i],['157','158','9053','9076','20','149','52','9075'][i]]))+links('物品分类',Object.entries(C).map(([k,v])=>['category',k,v,cats[k]]))+links('游戏机制',groups.map(g=>['mechanic',g[0],g[1],groupIcons[g[0]]]))+links('说明',[['about','','资料说明',null]]);
}
function currentSide(){let h=location.hash||'#home';document.querySelectorAll('#sideNav a').forEach(a=>a.classList.toggle('current',a.getAttribute('href')===h))}
const hot=[['9075','地图与楼层'],['102','好友命令'],['9053','70格背包'],['9067','独立容器'],['9077','高级储物袋'],['9080','工具升级'],['157','配方学习'],['33','场景互动']];
const visualRoutes=[['随身背包','9053',['9050','9051','9052','9053']],['高级与永久储物袋','9079',['9077','9078','9079']],['绘制地图','9075',['9076','9075']],['无线电与工具升级','102',['102','9080']]];
const node=x=>'<a class="flow-node" href="'+route('item',x.id)+'">'+icon(x,true)+'<span>'+esc(x.name)+'</span></a>';
function flowRow(r){let t=new Map();r.ingredients.forEach(i=>{let q=t.get(i.id);t.set(i.id,{x:byId.get(i.id),n:(q?.n||0)+1})});return '<div class="flow-row"><div class="flow-input">'+[...t.values()].map(({x,n})=>'<div class="flow-slot">'+(x?node(x):'')+(n>1?'<i>×'+n+'</i>':'')+'</div>').join('<span class="flow-plus">+</span>')+'</div><span class="flow-arrow">→</span><div class="flow-output">'+node(byId.get(r.product.id))+'</div></div>'}
function paths(){return '<div class="path-grid">'+visualRoutes.map(([title,id,ids])=>'<section class="path-card"><h3>'+icon(byId.get(id))+' '+link('item',id,title)+'</h3>'+ids.map(n=>D.recipes.find(r=>r.product.id===n)).filter(Boolean).map(flowRow).join('')+'</section>').join('')+'</div>'}
const showCases=[['map','地图与楼层','游戏内重要设施标识；全屏查看与缩放。','9075'],['inventory','储存与物品百科','快捷栏、独立容器与随身背包。','9053'],['sentry','远程警戒','无线电接收器完成好友命令。','102'],['placement','场景互动','骰子游戏等可放置物品。','33'],['dvd','配方学习','DVD 学习未知配方。','157'],['chest','便携箱子','放置、存取与拆回。','9067']];
function caseGrid(){return '<div class="cases">'+showCases.map(([pic,t,desc,id])=>'<section class="case-card"><button class="case-image" data-shot="assets/'+pic+'.png" aria-label="放大 '+esc(t)+'"><img src="assets/'+pic+'.png" alt="'+esc(t)+' 实机截图" loading="lazy"></button><div class="case-caption">'+icon(byId.get(id))+'<div><b>'+link('item',id,t)+'</b><small>'+esc(desc)+'</small></div></div></section>').join('')+'</div>'}

function quickLinks(a){return '<div class="visual-links">'+a.map(([p,q,l,id])=>'<a href="'+route(p,q)+'">'+icon(byId.get(id))+'<span>'+esc(l)+'</span></a>').join('')+'</div>'}
function home(){
const categoryList='<div class="category-list">'+Object.entries(C).map(([k,t])=>'<a href="'+route('category',k)+'">'+icon(byId.get(cats[k]))+'<span>'+esc(t)+'</span><small>'+rates[k]+'</small></a>').join('')+'</div>';
let featured=hot.map(([id,l])=>{const x=byId.get(id);return x?'<a href="'+route('item',x.id)+'">'+icon(x,true)+esc(x.name)+'<small>'+esc(l)+'</small></a>':''}).join('');
let keyrows=[['开局条件','沿用原版初始设定','金钱0，力量/速度/智力50'],['随身背包','原版快捷栏与储物','新增70格真实背包'],['地图','原版视野与探索','绘制地图、图层、设施标记'],['学习配方','制作笔记','DVD一次学习最多2项未知常规配方'],['服装防御','原有装备规则','玩家与狱警按关卡防御分档'],['好友互动','原有好友指令','无线电远程命令、增改赠礼效果']];
M.innerHTML=title('逃脱者1 综合扩展版 Wiki')+'<section class="home-welcome"><div><h2>欢迎来到逃脱者综合扩展版百科</h2><p>以原版《逃脱者1》Android版为参照，查询综合扩展版的游戏机制、物品效果、合成路径，以及新增内容和已有功能的变化。</p><div class="wiki-stats"><span><b>258</b> 物品图鉴</span><span><b>'+D.recipes.length+'</b> 合成配方</span><span><b>89</b> 原版对照</span></div><div class="shortcut"><a class="btn primary" href="#guide">新手指南</a><a class="btn" href="#items">查看全部物品</a><a class="btn" href="#recipes">查找合成配方</a><a class="btn" href="#changes">浏览原版差异</a></div></div><div><img src="assets/title.png" alt="逃脱者改版游戏标题界面"><small>综合扩展版实机画面</small></div></section>'+
'<div class="home-grid">'+panel('物品百科',categoryList)+panel('合成与进阶',quickLinks([['sources','','物品获取方式','20'],['stats','','数值手册','149'],['recipes','','完整配方索引','157'],['item','9053','背包制作链','9053'],['item','9075','绘制地图','9075'],['item','102','无线电接收器','102'],['item','9079','永久违禁品储物袋','9079'],['item','9074','典狱长服','9074']]))+panel('游戏机制',quickLinks(groups.slice(0,8).map(g=>['mechanic',g[0],g[1],groupIcons[g[0]]])))+'</div>'+
'<h2>代表性物品</h2><div class="featured">'+featured+'</div><h2>合成图解</h2><p class="muted">每个节点都可点击，直接查询物品的游戏内效果、材料与关联配方。</p>'+paths()+'<h2>功能实机图解</h2>'+caseGrid()+'<p><a class="btn" href="#gallery">打开完整实机图集</a></p>'+
'<div class="home-two">'+panel('原版 vs. 改版','<table><thead><tr><th>功能</th><th>原版</th><th>综合扩展版</th></tr></thead><tbody>'+keyrows.map(x=>'<tr>'+x.map(z=>'<td>'+linked(z)+'</td>').join('')+'</tr>').join('')+'</tbody></table><a class="btn" href="#changes">89项完整对照</a>')+panel('近期重点内容','<div class="quickline">'+icon(byId.get('157'))+link('item','157','DVD 教学光盘')+'<span>学习配方</span></div><div class="quickline">'+icon(byId.get('9080'))+link('item','9080','电动螺丝刀')+'<span>工具扩展</span></div><div class="quickline">'+icon(byId.get('9077'))+link('item','9077','高级违禁品储物袋')+'<span>耐久机制</span></div><div class="quickline">'+icon(byId.get('9075'))+link('item','9075','绘制地图')+'<span>探索</span></div><div class="quickline">'+icon(byId.get('33'))+link('item','33','骰子游戏')+'<span>放置与回收</span></div><div class="quickline"><span class="status"></span>'+link('gallery','','实机画面与功能展示')+'</div>')+'</div>'+
'<div class="notice">百科依据综合扩展版的实际游戏数据、物品目录和已核对的规则编写。收录 '+items.length+' 条物品索引（252 个实际目录唯一物品及补充注册条目）、'+D.recipes.length+' 条可查阅游戏配方。物品违禁性质与合成智力已核对正式游戏数据；资料仍限你私人预览。</div>';bindShots();
}
function guide(){
const parts=[
['开局和成长','growth','growth','从零开始：金钱0，力量、速度、智力均为50。先了解日程与精力恢复，训练与工作交替。',['8','1','25','74','150']],
['储物与整理','inventory','storage','个人桌、三色储物盒和真实随身背包是不同类型的容器；随身增益仅在实际携带时生效。',['9053','9067','11','13','14']],
['学习与制作','dvd','craft','有制作笔记或教学光盘时，可了解尚未掌握的常规配方。按游戏内材料与智力条件进行制作。',['26','157','9076','9075']],
['探索与照明','map','explore','绘制地图支持楼层切换和缩放；手电、蜡烛可在游戏中提供照明。',['9075','130','17']],
['好友、委托与经济','sentry','npc','通过赠礼建立关系，查阅商人优惠、好友协助与远程警戒规则。',['102','1016','1017','156']],
['场景互动','placement','place','了解新放置物品及区别，骰子游戏可收回，雪人按实际观察时间计时。',['33','134','185','4000']]
];
M.innerHTML=title('玩家指南','从新游戏到熟悉扩展机制，按主题查看对应物品、原版对照和实机画面。')+'<div class="guide-deck">'+parts.map(([n,pic,g,desc,ids],i)=>'<section class="guide-card"><div class="guide-visual"><button data-shot="assets/'+pic+'.png"><img src="assets/'+pic+'.png" alt="'+esc(n)+' 实机截图" loading="lazy"></button></div><div class="guide-text"><span class="step-num">'+(i+1).toString().padStart(2,'0')+'</span><h2>'+esc(n)+'</h2><p>'+linked(desc)+'</p><div class="mini-items">'+ids.map(id=>node(byId.get(id))).join('')+'</div><a class="btn" href="'+route('mechanic',g)+'">查看机制与原版对照 →</a></div></section>').join('')+'</div>';bindShots();
}
function sourceSymbol(k){
const paths={
'书桌':'<path fill="#5a422f" d="M5 10h22v4H5zm3 5h4v12H8zm12 0h4v12h-4z"/><path fill="#bd8650" d="M4 7h24v5H4z"/><path fill="#d5ab73" d="M6 8h20v2H6z"/><path fill="#674623" d="M13 15h7v6h-7z"/><path fill="#e5cd99" d="M15 17h3v1h-3z"/>',
'囚犯':'<path fill="#51372b" d="M10 4h12v3h3v13h-3v3H10v-3H7V7h3z"/><path fill="#e1b07f" d="M10 7h12v12H10z"/><path fill="#7c4b30" d="M10 4h12v5H10z"/><path fill="#29312c" d="M12 12h2v2h-2zm6 0h2v2h-2z"/><path fill="#ba6e29" d="M6 22h20v7H6z"/><path fill="#eea54a" d="M12 22h8v7h-8z"/>',
'商人':'<path fill="#483b25" d="M4 13h24v14H4z"/><path fill="#ae8655" d="M5 15h22v10H5z"/><path fill="#f5df99" d="M4 10h24v4H4z"/><path fill="#556c45" d="M8 5h16v5H8z"/><path fill="#486540" d="M9 17h6v5H9zm9 0h6v5h-6z"/><path fill="#f2e8bb" d="M10 18h4v1h-4zm9 0h4v1h-4z"/>',
'狱警':'<path fill="#33445c" d="M5 5h22v5H5zm3 17h16v7H8z"/><path fill="#476a8c" d="M7 4h18v7H7zm0 20h18v5H7z"/><path fill="#e4b180" d="M10 11h12v10H10z"/><path fill="#27313f" d="M12 14h2v2h-2zm6 0h2v2h-2z"/><path fill="#e5ca67" d="M15 5h3v4h-3zm6 19h3v3h-3z"/>',
'合成':'<path fill="#405247" d="M5 6h6v8H5zm16 0h6v8h-6zM13 21h6v8h-6z"/><path fill="#88aa72" d="M11 9h10v2H11zm4 2h2v10h-2z"/><path fill="#e2b34f" d="M6 7h4v6H6zm16 0h4v6h-4zM14 22h4v6h-4z"/>',
'未确认':'<rect x="5" y="5" width="22" height="22" rx="2" fill="#e1e9db" stroke="#8fa58a" stroke-width="2"/><path fill="#547455" d="M11 8h10v3h2v6h-5v4h-4v-6h5v-4h-7v3h-4v-3h3zm3 15h4v3h-4z"/>'
};return '<svg class="source-symbol" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">'+(paths[k]||paths['合成'])+'</svg>'}

function sources(){let specs=[['书桌','2','翻找游戏内桌面容器的注册物品。'],['囚犯','155','通过囚犯库存或互动获取的注册物品。'],['商人','1017','通过游戏内交易获取的注册物品。'],['狱警','164','狱警相关的注册物品供给。'],['合成','9076','通过游戏内合成获得的成品。'],['工作','117','来自工作岗位、生产或加工的物品。'],['场景','135','通过游戏内环境交互获得。'],['关卡限定','164','特定关卡的任务相关物品。']];
M.innerHTML=title('物品获取方式','按已收录的获取途径浏览；来源类型不代表所有地图均可无条件获得。')+'<div class="source-grid">'+specs.map(([k,id,desc])=>{let a=items.filter(x=>sourceMatches(x,k));return '<section class="source-card"><div class="source-head">'+sourceSymbol(k)+'<div><h2>'+esc(k)+'</h2><small>'+a.length+' 个物品条目</small></div></div><p>'+esc(desc)+'</p><div class="source-icons">'+a.slice(0,10).map(x=>'<a aria-label="'+esc(x.name)+'" title="'+esc(x.name)+'" href="'+route('item',x.id)+'">'+icon(x)+'</a>').join('')+'</div><a class="btn" href="'+route('source',k)+'">浏览全部 →</a></section>'}).join('')+'</div><div class="notice">资料中的桌面、囚犯、商人、狱警是游戏注册数据里的来源类型；特殊关卡、每日补货、价格和概率以实际游戏为准。原版关卡保留项采用原版获取资料，改版新增项以正式游戏规则为准。</div>';
}

function stats(){
const sections=[
['恢复与成长','速度、智力、生命及精力相关的游戏内效果。',x=>x.category==='consumables'&&/生命|精力|速度|智力|力量|警戒/.test(x.desc)],
['挖掘、破墙、剪切及工具','只列已经载有具体强度、损耗或消耗的游戏说明。',x=>x.category==='tools'&&/挖掘|破墙|剪切|损耗|消耗|强度|武器[0-9]/.test(x.desc)],
['武器与服装','按游戏内登记的属性显示；没有数值的服装不作推定。',x=>['weapons','equipment'].includes(x.category)&&/武器|防御|击晕|\d/.test(x.desc)],
['携带与一次性增益','实际携带效果和主动使用后的增益。',x=>['others','equipment','storage','consumables','tools'].includes(x.category)&&/携带时|使用后/.test(x.desc)&&/%|[+-][0-9]/.test(x.desc)]
];
M.innerHTML=title('数值手册','快速核对具体效果、工具强度与耐久语义，点击物品查看详情。')+'<div class="stat-cards"><div><b>50</b><small>开局三维</small></div><div><b>0</b><small>开局金钱</small></div><div><b>70</b><small>真实背包容量</small></div><div><b>300</b><small>生命上限最高值</small></div></div><div class="notice">损耗：耐久耗尽后物品消失。消耗：耐久耗尽后物品保留，但对应功能暂不可用。</div>'+sections.map(([n,caption,fn])=>{let a=items.filter(fn);return '<h2>'+esc(n)+'（'+a.length+'）</h2><p class="muted">'+esc(caption)+'</p><div class="table-wrap"><table><thead><tr><th>物品</th><th>游戏内效果</th><th>性质</th></tr></thead><tbody>'+a.map(x=>'<tr><td>'+itemlink(x,true)+'</td><td>'+linked(x.desc)+'</td><td>'+legality(x)+'</td></tr>').join('')+'</tbody></table></div>'}).join('');
}

function renderItems(cat='',q='',initialSource=''){
let ct=cat?C[cat]:'全部物品';
const pills='<div class="catpills"><a class="'+(!cat?'active':'')+'" href="#items">全部 '+items.length+'</a>'+Object.entries(C).map(([k,t])=>'<a class="'+(cat===k?'active':'')+'" href="'+route('category',k)+'">'+esc(t)+' '+rates[k]+'</a>').join('')+'</div>';
M.innerHTML=title(ct,cat?'按物品性质浏览；点击名称查看效果、合成关系与供给线索。':'按物品类别、名称、描述和违禁性质查询当前资料。')+pills+
'<div class="toolbar"><input type="search" id="itemsearch" aria-label="筛选物品" placeholder="搜索名称 / 物品 ID / 效果" value="'+esc(q)+'"><select id="legfilter" aria-label="违禁性质"><option value="">所有性质</option><option value="1">违禁品</option><option value="0">非违禁品</option><option value="null">尚未核验</option></select><select id="sort" aria-label="排序"><option value="cat">类别与 ID</option><option value="name">名称</option><option value="id">物品 ID</option><option value="changed">有改动优先</option></select><button class="btn" id="viewmode" type="button" aria-label="切换表格视图">▤ 表格</button><select id="sourcefilter" aria-label="获取方式"><option value="">全部获取方式</option>'+sourceTypes.map(k=>'<option value="'+esc(k)+'" '+(k===initialSource?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select><select id="seen" aria-label="范围"><option value="">所有收录条目</option><option value="1">实际目录已出现</option></select></div><div class="countline" id="tablecount"></div><div id="itemtable"></div><div id="pagination"></div>';
let page=1;const size=32;let grid=true;
const draw=()=>{
let term=document.getElementById('itemsearch').value.trim().toLowerCase(),lf=document.getElementById('legfilter').value,sort=document.getElementById('sort').value,seen=document.getElementById('seen').value,src=document.getElementById('sourcefilter').value;
let a=items.filter(x=>(!cat||x.category===cat)&&(!term||[x.id,x.name,x.prefab,x.desc,x.wikiNote,summaryFor(x),categoryLabel(x)].join(' ').toLowerCase().includes(term))&&(!lf||lf==='null'&&x.legal==null||lf==='1'&&x.legal===true||lf==='0'&&x.legal===false)&&(!seen||x.seen)&&(!src||sourceMatches(x,src)));
a.sort(sort==='name'?(a,b)=>a.name.localeCompare(b.name,'zh-CN'):sort==='id'?(a,b)=>Number(a.id)-Number(b.id):sort==='changed'?(a,b)=>Number(b.changed)-Number(a.changed)||Number(a.id)-Number(b.id):(a,b)=>categoryLabel(a).localeCompare(categoryLabel(b),'zh-CN')||Number(a.id)-Number(b.id));
const max=Math.max(1,Math.ceil(a.length/size));page=Math.min(max,page);document.getElementById('tablecount').textContent='共 '+a.length+' 项 · 第 '+page+' / '+max+' 页';document.getElementById('itemtable').innerHTML=a.length?(grid?'<div class="item-grid">'+a.slice((page-1)*size,page*size).map(x=>'<a class="item-tile" href="'+route('item',x.id)+'">'+icon(x,true)+'<b>'+esc(x.name)+'</b><small>'+esc(categoryLabel(x))+'</small><span class="tile-tags">'+(x.changed?chip('改版','gold'):'')+legality(x)+'</span></a>').join('')+'</div>':'<div class="table-wrap"><table class="items-table"><thead><tr><th>物品</th><th>性质</th><th>分类</th><th>效果或说明</th></tr></thead><tbody>'+a.slice((page-1)*size,page*size).map(x=>'<tr><td><div class="itemcell">'+icon(x)+itemlink(x)+(x.changed?' '+chip('改版','gold'):'')+'</div></td><td>'+legality(x)+'</td><td>'+esc(categoryLabel(x))+'</td><td>'+esc(summaryFor(x))+'</td></tr>').join('')+'</tbody></table></div>'):'<p class="empty">没有匹配的物品，试试其他关键词。</p>';
document.getElementById('pagination').innerHTML='<button id="prev" '+(page===1?'disabled':'')+'>上一页</button><span>'+page+' / '+max+'</span><button id="next" '+(page===max?'disabled':'')+'>下一页</button>';document.getElementById('prev').onclick=()=>{page--;draw()};document.getElementById('next').onclick=()=>{page++;draw()};
};document.getElementById('viewmode').onclick=()=>{grid=!grid;document.getElementById('viewmode').textContent=grid?'▤ 表格':'▦ 图鉴';draw()};['itemsearch','legfilter','sort','seen','sourcefilter'].forEach(id=>document.getElementById(id).addEventListener('input',()=>{page=1;draw()}));draw();
}
function ingredientList(a){
let tally=new Map();for(const item of a){let k=item.id||item.name;const old=tally.get(k);tally.set(k,{item,n:(old?.n||0)+1})}
return '<div class="inline-recipe">'+Array.from(tally.values()).map(({item,n})=>'<span class="ingredient">'+(item.id?icon(byId.get(item.id))+itemlink(byId.get(item.id)):esc(item.name))+(n>1?' <b>×'+n+'</b>':'')+'</span>').join('<span class="arrow">+</span>')+'</div>';
}
function recipeTable(a,mode=''){
return a.length?'<div class="table-wrap"><table><thead><tr><th>产物</th><th>材料（游戏内）</th><th>智力要求</th><th>类型</th></tr></thead><tbody>'+a.map(r=>'<tr><td><span class="itemcell">'+icon(byId.get(r.product.id))+itemlink(byId.get(r.product.id))+'</span>'+(r.note?'<small class="recipe-note">'+esc(r.note)+'</small>':'')+'</td><td>'+ingredientList(r.ingredients)+'</td><td>'+esc(r.intelligence??'—')+'</td><td>'+chip(r.tag,r.tag==='扩展'?'gold':r.tag==='随机产物'?'gold':'gray')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">当前配方索引未收录对应关系。</p>';
}
function recipes(q=''){
M.innerHTML=title('合成配方','查询成品和所需材料；可从材料反向查找能制作的物品。仅提供虚构游戏内配方索引，不作为现实操作说明。')+'<div class="toolbar"><input id="rsearch" type="search" placeholder="输入成品或材料，例如 羽毛笔、胶水" value="'+esc(q)+'"><select id="rfilter"><option value="">全部配方</option><option value="扩展">扩展配方</option><option value="配方">普通配方</option><option value="随机产物">随机产物</option></select></div><div class="countline" id="rcount"></div><div id="rtable"></div><p class="small">智力要求 0 表示无额外智力门槛。随机产物表示相同材料随机产生其中一件物品。数值依据正式游戏数据与扩展注册核对。</p>';
let draw=()=>{let q=document.getElementById('rsearch').value.toLowerCase().trim(),tag=document.getElementById('rfilter').value,a=D.recipes.filter(x=>(!tag||tag===x.tag)&&(!q||[x.product.name,...x.ingredients.map(y=>y.name)].join(' ').toLowerCase().includes(q)));document.getElementById('rcount').textContent='共 '+a.length+' 条配方';document.getElementById('rtable').innerHTML=recipeTable(a)};
document.getElementById('rsearch').oninput=draw;document.getElementById('rfilter').oninput=draw;draw();
}
const episode={
'9075':['绘制地图','用羽毛笔和纸模等材料制作地图。使用后查看当前监狱的重要区域、楼层、路线及设施，支持缩放；不是直接把整张地图塞进小地图。','map'],
'102':['无线电','远程命令好友在玩家位置警戒，成功命令一次消耗10%耐久；耐久为0仍保留物品，但无法继续执行新命令。与电池的维护配方用于恢复满耐久。','sentry'],
'157':['教学光盘','成功使用随机学习最多2个未收录的常规配方。已学完时不浪费光盘，排除任务/地图限定产物。','dvd'],
'9053':['随身背包','使用成品解锁70格随身背包。常驻携带类效果可以从真实背包触发，但三色独立储物盒不能触发。','inventory'],
'9067':['便携箱子','可在允许的位置放置成独立70格容器，使用、搬运以及锉刀拆回；保存与库存状态独立。','chest'],
'33':['骰子游戏','放置后吸引最多2名囚犯观看20秒，倒计时结束不会自行消失，可以用2键收回。','placement'],
'9077':['高级储物袋','非违禁品；成功阻止违禁品检测时损耗10%，耐久降至0后按损耗道具规则消失。',null],
'9079':['永久储物袋','非违禁品；永久保护型储物袋。',null],
'9080':['电动螺丝刀','电动螺丝刀由普通螺丝刀升级。每次损耗5%，可执行通风罩拆卸，也可执行游戏内相应地形操作。',null]
};
function mapSources(x){let rows=Object.entries(x.supplyByMap||{});if(rows.length)return '<h3>已确认的地图供给</h3><div class="table-wrap"><table><thead><tr><th>地图</th><th>可用来源</th></tr></thead><tbody>'+rows.map(([m,a])=>'<tr><td>'+esc(m)+'</td><td>'+a.map(k=>link('source',k,k)).join('、')+'</td></tr>').join('')+'</tbody></table></div>';if(x.registeredMaps?.length)return '<p class="small">游戏登记范围：'+esc(x.registeredMaps.join('、'))+'。登记范围不等同于普通随机生成或固定掉落。</p>';return ''}
function itemPage(id){
const x=byId.get(id);if(!x){notFound();return}
let made=madeBy.get(id)||[],used=usedIn.get(id)||[],extra=episode[id],where=[...(x.source||[])];if(made.length&&!where.includes('合成'))where.push('合成');if(!where.length)where=['获取方式待确认'];
let entries=[['中文名称',esc(x.name)],['内部编号',esc(x.id)],['类别',link('category',x.category,categoryLabel(x))],['违禁性质',legality(x)],['获取方式',where.map(k=>k==='获取方式待确认'?esc(k):link('source',k,k)).join('、')],['基础标价',x.price?esc(x.price):'无设定标价'],['合成配方',made.length?String(made.length):'—'],['参与合成',used.length?String(used.length):'—']];
M.innerHTML=title(x.name,'',link('items','','物品')+' <span>›</span> '+link('category',x.category,categoryLabel(x)))+'<div class="article-grid"><article class="article-main"><p><strong>'+esc(x.name)+'</strong> 属于 '+link('category',x.category,categoryLabel(x))+'。'+' '+linked(summaryFor(x))+'</p>'+
'<div class="toc"><b>目录</b><ol><li><a data-scroll="effect" href="#effect">效果与说明</a></li><li><a data-scroll="obtaining" href="#obtaining">获取方式</a></li><li><a data-scroll="crafting" href="#crafting">合成</a></li><li><a data-scroll="used" href="#used">作为材料</a></li><li><a data-scroll="related" href="#related">原版差异</a></li></ol></div>'+
'<h2 id="effect">效果与说明</h2>'+(extra?'<p>'+esc(extra[1])+'</p>':(x.desc||x.wikiNote)?'<div class="callout">'+linked(x.desc||x.wikiNote)+'</div>':'<p class="muted">'+linked(summaryFor(x))+'。未知游戏效果不作推断。</p>')+
(extra?.[2]?'<div class="shot"><button data-shot="assets/'+extra[2]+'.png"><img src="assets/'+extra[2]+'.png" alt="'+esc(extra[0])+' 实机截图"></button><b>'+esc(extra[0])+' · 改版实机</b></div>':'')+
'<h2 id="obtaining">获取方式</h2><p>'+esc(where.join('、'))+'。'+(x.sourceNote?' '+esc(x.sourceNote):'')+(x.sourceReference?' <a href="'+esc(x.sourceReference)+'" target="_blank" rel="noopener">原版参考</a>':'')+'</p>'+mapSources(x)+
'<h2 id="crafting">合成</h2>'+(made.length?'<div class="article-flow">'+made.map(flowRow).join('')+'</div>':'')+recipeTable(made)+
'<h2 id="used">作为材料</h2>'+(used.length?'<div class="related-grid">'+[...new Set(used.map(r=>r.product.id))].map(n=>node(byId.get(n))).join('')+'</div>':'')+recipeTable(used)+
'<h2 id="related">原版差异与相关机制</h2>'+itemMechanics(x)+'<p>'+(x.changed?'此条目具有当前改版机制或参数说明。可进一步查阅 '+link('changes','','原版差异总表')+'。':'此物品已收入索引；未独立归因为新增改动。')+'</p><p class="small">来源：综合扩展版实际物品目录、游戏说明及已核对的规则。图标来自游戏素材。</p></article>'+
'<aside class="infobox"><h2>'+esc(x.name)+'</h2><div class="itemart">'+icon(x,true)+'<small>'+esc(x.prefab)+'</small></div><table><tbody>'+entries.map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+v+'</td></tr>').join('')+'</tbody></table></aside></div>';
M.querySelectorAll('[data-scroll]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.scroll)?.scrollIntoView({behavior:'smooth'})});bindShots();
}
function changeTable(g){return '<div class="table-wrap"><table class="changes"><thead><tr><th>功能</th><th>原版</th><th>综合扩展版</th></tr></thead><tbody>'+g[2].map(x=>'<tr>'+x.map(z=>'<td>'+linked(z)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function changes(){
M.innerHTML=title('原版差异','按功能类别逐项对照原版与综合扩展版，涵盖成长、储物、制作、道具、NPC、挑战及地图系统。')+'<div class="toc"><b>目录</b><ol>'+groups.map(g=>'<li><a data-scroll="c-'+g[0]+'" href="#c-'+g[0]+'">'+esc(g[1])+'（'+g[2].length+'）</a></li>').join('')+'</ol></div>'+groups.map(g=>'<h2 id="c-'+g[0]+'">'+link('mechanic',g[0],g[1])+'</h2>'+changeTable(g)).join('');M.querySelectorAll('[data-scroll]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.scroll)?.scrollIntoView({behavior:'smooth'})})
}
const related={growth:['158','150','25','74','1','8'],storage:['9053','9067','11','13','14','9077','9079'],craft:['157','26','102','9075','9076','9080','9074','164','20','118'],items:['155','160','176','1018','185','74','150','117','172','162','161','158','156','1016','1017','2010','169','4010','138','168'],place:['33','32','95','134','185','4000','36','9067'],npc:['102','32','2010','156','31','1016','1017'],combat:['9073','9065','109','9080','52','9077','9079','144','148','149','24'],explore:['9075','9076','130','17','135','125','9067'],ui:['9053','9067','157','9075']};
const mechShots={growth:['growth'],storage:['inventory','chest'],craft:['dvd'],items:['inventory'],place:['placement','chest'],npc:['sentry'],combat:['inventory'],explore:['map'],ui:['inventory']};
function itemMechanics(x){let gs=groups.filter(g=>(related[g[0]]||[]).includes(x.id)||g[2].some(row=>row.join(' ').includes(x.name)&&x.name.length>=3));return gs.length?'<div class="mech-links">'+gs.map(g=>'<a href="'+route('mechanic',g[0])+'">'+icon(byId.get(groupIcons[g[0]]))+esc(g[1])+'</a>').join('')+'</div>':''}

function mechanic(id){
let g=groups.find(x=>x[0]===id);if(!g){notFound();return}
let rel=(related[id]||[]).map(x=>byId.get(x)).filter(Boolean);
M.innerHTML=title(g[1],'以下列出该系统的改动及其相对于原版的区别。',link('changes','','原版差异'))+'<div class="mechanic-visuals">'+(mechShots[id]||[]).map(p=>'<button data-shot="assets/'+p+'.png" aria-label="查看实机画面"><img src="assets/'+p+'.png" alt="'+esc(g[1])+'实机画面"></button>').join('')+'</div>'+changeTable(g)+(rel.length?'<h2>相关物品</h2><div class="featured">'+rel.map(x=>'<a href="'+route('item',x.id)+'">'+icon(x,true)+esc(x.name)+'</a>').join('')+'</div>':'')+'<p>'+link('changes','','返回原版差异总览')+'</p>';bindShots();
}
function gallery(){let shots=[['map','绘制地图：地图图层、关键设施与缩放'],['growth','普通开局：金钱0、三维50'],['inventory','储物容器与物品说明'],['sentry','无线电远程命令'],['placement','骰子游戏放置'],['dvd','DVD 学习配方'],['chest','便携箱子储存'],['title','游戏标题画面']];M.innerHTML=title('实机图集','展示综合扩展版的真实游戏画面。部分画面取自测试场景，不表示普通玩家开局自带这些物品。')+'<div class="gallery">'+shots.map(([p,n])=>'<div class="shot"><button data-shot="assets/'+p+'.png" aria-label="放大 '+esc(n)+'"><img loading="lazy" src="assets/'+p+'.png" alt="'+esc(n)+'"></button><b>'+esc(n)+'</b></div>').join('')+'</div>';bindShots()}
function bindShots(){let dlg=document.getElementById('shotmodal');if(!dlg){dlg=document.createElement('dialog');dlg.id='shotmodal';dlg.innerHTML='<button aria-label="关闭">关闭 ×</button><img alt="放大实机截图">';document.body.append(dlg);dlg.querySelector('button').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})}M.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>{dlg.querySelector('img').src=b.dataset.shot;dlg.showModal()});}
function about(){M.innerHTML=title('资料说明')+'<p>这是《逃脱者1》Android 综合扩展版 的非官方玩家百科。以原版作为参照，不是官方 Wiki，不包含公开安装包或真实物品的制作说明。</p><h2>版本与资料范围</h2><ul><li>'+items.length+' 条物品索引：实际游戏目录出现252种唯一物品，附补充注册条目；不将全部注册视为自然生成。</li><li>'+D.recipes.length+' 条配方索引取自近源原生配方及扩展注册；全部配方智力要求已对照正式包和扩展逻辑核验。</li><li>游戏内物品图标复用既有原生/研发素材，258 条物品全部配置对应图标。</li><li>原版对照来自研发汇总与本次冻结验收，抽样验证不意味着所有地图、所有状态均实机穷举。</li></ul><h2>参考</h2><ul><li><a target="_blank" rel="noopener" href="https://terraria.wiki.gg/wiki/Main_Page">泰拉瑞亚官方 Wiki</a>：主页导航、条目层级、合成表和图标索引的信息架构。</li><li><a target="_blank" rel="noopener" href="https://www.team17.com/games/the-escapists">Team17 原版游戏</a>：原作与发行方。</li></ul><p>未改动的部分原版取得途径参考原版社区资料，已在对应条目标注来源。</p><div class="notice">原版权利归 Team17 及相关权利人所有。本站为私人预览，不发放游戏安装包。</div>'}
function notFound(){M.innerHTML=title('未找到条目')+'<p class="empty">该页面不存在。'+link('home','','返回首页')+'</p>'}
function search(q){let term=q.toLowerCase(),res=items.filter(x=>[x.name,x.id,x.desc,x.wikiNote,summaryFor(x),x.prefab].join(' ').toLowerCase().includes(term)),gs=groups.filter(g=>[g[1],...g[2].flat()].join(' ').toLowerCase().includes(term)),rs=D.recipes.filter(x=>[x.product.name,...x.ingredients.map(a=>a.name)].join(' ').toLowerCase().includes(term));
M.innerHTML=title('搜索：'+q)+'<div class="toolbar"><input id="searchAgain" type="search" value="'+esc(q)+'" aria-label="搜索"><button class="btn" id="searchAgainGo">搜索</button></div><h2>物品（'+res.length+'）</h2>'+(res.length?'<div class="table-wrap"><table><thead><tr><th>物品</th><th>说明</th></tr></thead><tbody>'+res.map(x=>'<tr><td><span class="itemcell">'+icon(x)+itemlink(x)+'</span></td><td>'+esc(summaryFor(x))+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">无物品匹配。</p>')+'<h2>合成配方（'+rs.length+'）</h2>'+recipeTable(rs)+'<h2>机制（'+gs.length+'）</h2>'+listLinks(gs.map(g=>link('mechanic',g[0],g[1])));
document.getElementById('searchAgainGo').onclick=()=>{const v=document.getElementById('searchAgain').value.trim();if(v)location.hash=route('search',v)};document.getElementById('searchAgain').onkeydown=e=>{if(e.key==='Enter')document.getElementById('searchAgainGo').click()};
}
function render(){let [p,q]=categoryPath();switch(p){case'home':home();break;case'guide':guide();break;case'sources':sources();break;case'stats':stats();break;case'source':renderItems('','',q);break;case'items':renderItems();break;case'category':C[q]?renderItems(q):notFound();break;case'item':itemPage(q);break;case'recipes':recipes(q);break;case'changes':changes();break;case'mechanic':mechanic(q);break;case'gallery':gallery();break;case'about':about();break;case'search':q?search(q):renderItems();break;default:notFound()}currentSide();window.scrollTo(0,0);document.getElementById('sidebar').classList.remove('open');document.getElementById('mobileNav').setAttribute('aria-expanded','false')}
const s=document.getElementById('globalSearch'),suggest=document.getElementById('suggest');
function closeSuggest(){suggest.hidden=true;s.setAttribute('aria-expanded','false')}
function globalGo(){let q=s.value.trim();closeSuggest();if(q)location.hash=route('search',q)}
s.oninput=()=>{let q=s.value.trim().toLowerCase();if(!q){closeSuggest();return}let exact=items.filter(x=>x.name.toLowerCase().includes(q)||x.id===q||x.prefab.toLowerCase().includes(q)).slice(0,8);let g=groups.filter(x=>x[1].includes(q)).slice(0,2);suggest.innerHTML=exact.map(x=>'<a role="option" href="'+route('item',x.id)+'">'+icon(x)+esc(x.name)+'<small>'+esc(categoryLabel(x))+'</small></a>').join('')+g.map(x=>'<a role="option" href="'+route('mechanic',x[0])+'">'+esc(x[1])+'<small>机制</small></a>').join('')+'<a role="option" href="'+route('search',s.value.trim())+'">查看全部搜索结果 <small>↵</small></a>';suggest.hidden=false;s.setAttribute('aria-expanded','true')};s.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();globalGo()}if(e.key==='Escape')closeSuggest()};document.getElementById('goSearch').onclick=globalGo;suggest.onclick=closeSuggest;document.addEventListener('click',e=>{if(!e.target.closest('.global-search'))closeSuggest()});
document.getElementById('mobileNav').onclick=e=>{let open=document.getElementById('sidebar').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open))};
side();window.addEventListener('hashchange',render);render();
})();

