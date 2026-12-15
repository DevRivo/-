const $ = (s, root=document) => root.querySelector(s);
const categoriesGrid = $('#categoriesGrid');
const popularGrid = $('#popularGrid');
const browseGrid = $('#browseGrid');
const searchInput = $('#searchInput');
const suggestions = $('#searchSuggestions');
const dialog = $('#diseaseDialog');
const details = $('#diseaseDetails');
let currentDisease = null;
let currentList = [];
let toastTimer;
const favorites = new Set(JSON.parse(localStorage.getItem('diseaseFavorites') || '[]'));

const categoryById = id => categories.find(c => c.id === id);
const uniqueDiseases = [...new Map(diseases.map(d => [d.id,d])).values()];
const categoryCount = id => uniqueDiseases.filter(d => d.categories.includes(id)).length;
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function renderCategories(){
  categoriesGrid.innerHTML = categories.map(c => `<button class="category-card" data-category="${c.id}"><span class="category-icon" aria-hidden="true">${c.icon}</span><span><strong>${safe(c.name)}</strong><small>${categoryCount(c.id)} أمراض مضافة حالياً</small></span></button>`).join('');
  $('#totalDiseases').textContent = `${uniqueDiseases.length} مرض مضاف`;
}
function cardHTML(d){
  const type = categoryById(d.categories[0])?.name || 'معلومات طبية';
  return `<article class="disease-card"><div class="disease-card-top"><span class="disease-symbol" aria-hidden="true">${d.symbol || '✧'}</span><span class="disease-type">${safe(type)}</span></div><h3>${safe(d.name)}</h3><p>${safe(d.summary)}</p><button class="card-link" data-disease="${d.id}">اقرأ التفاصيل ←</button></article>`;
}
function renderPopular(){popularGrid.innerHTML = uniqueDiseases.filter(d=>d.popular).slice(0,6).map(cardHTML).join('');}
function showBrowse(title, desc, list, eyebrow='نتائج التصفح'){
  $('#popularSection').hidden = true; $('#categoriesSection').hidden = true; $('#browseSection').hidden = false;
  $('#browseTitle').textContent=title; $('#browseDescription').textContent=desc; $('#browseEyebrow').textContent=eyebrow;
  currentList=[...list]; renderBrowse(); $('#browseSection').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderBrowse(){
  const sorted=[...currentList].sort((a,b)=>$('#sortSelect').value==='za'?b.name.localeCompare(a.name,'ar'):a.name.localeCompare(b.name,'ar'));
  browseGrid.innerHTML=sorted.map(cardHTML).join(''); $('#resultsCount').textContent=`${sorted.length} نتيجة`;
  $('#emptyState').hidden=sorted.length!==0;
}
function goHome(){ $('#browseSection').hidden=true; $('#popularSection').hidden=false; $('#categoriesSection').hidden=false; searchInput.value=''; suggestions.hidden=true; $('#clearSearch').hidden=true; window.scrollTo({top:0,behavior:'smooth'}); }
function showDisease(id){
  const d=uniqueDiseases.find(x=>x.id===id); if(!d)return; currentDisease=d;
  const tags=[...new Set(d.categories.map(x=>categoryById(x)?.name).filter(Boolean))];
  const section=(title,content)=>`<section class="detail-section"><h3>${title}</h3>${content}</section>`;
  details.innerHTML=`<span class="detail-kicker">${safe(tags[0]||'معلومات طبية')}</span><h2 class="detail-title">${safe(d.name)}</h2><p class="detail-summary">${safe(d.summary)}</p><div class="detail-tags">${tags.map(t=>`<span>${safe(t)}</span>`).join('')}<span>${safe(d.contagious||'تختلف حسب المرض')}</span></div>
  ${section('ما هو المرض؟',`<p>${safe(d.summary)}</p>`)}
  ${section('الأسباب',`<p>${safe(d.causes||'تختلف الأسباب حسب الحالة، ويجب الرجوع إلى مرجع طبي متخصص.')}</p>`)}
  ${section('الأعراض والعلامات',`<ul>${(d.symptoms||[]).map(x=>`<li>${safe(x)}</li>`).join('')}</ul>`)}
  ${section('المضاعفات المحتملة',`<p>${safe(d.risks||'تختلف المضاعفات من شخص لآخر وتعتمد على شدة الحالة.')}</p>`)}
  ${section('التشخيص',`<p>${safe(d.diagnosis||'يحدّد الطبيب الفحوص المناسبة بناءً على الحالة.')}</p>`)}
  ${section('العلاج',`<p>${safe(d.treatment||'تختلف خيارات العلاج حسب نوع المرض ومرحلته، ويحددها الطبيب المختص.')}</p>`)}
  ${section('الوقاية',`<p>${safe(d.prevention||'تختلف وسائل الوقاية حسب المرض، ولا يمكن الوقاية من جميع الأمراض.')}</p>`)}
  ${section('هل المرض وراثي؟',`<p>${safe(d.genetic||'تختلف العلاقة بالوراثة حسب نوع المرض.')}</p>`)}
  ${section('هل المرض معدٍ؟',`<p>${safe(d.contagious||'يجب مراجعة المعلومات الخاصة بطريقة انتقال المرض.')}</p>`)}
  ${d.when?section('متى يجب طلب الرعاية الطبية؟',`<p>${safe(d.when)}</p>`):''}
  <div class="detail-footer">هذه نبذة تثقيفية وليست تشخيصاً أو وصفة علاجية. المعلومات المختصرة هنا تحتاج إلى مراجعة وتوثيق بمراجع طبية حديثة قبل الاعتماد عليها.</div>`;
  updateFavoriteButton(); dialog.showModal();
}
function updateFavoriteButton(){const b=$('#favoriteButton');const active=favorites.has(currentDisease?.id);b.classList.toggle('active',active);b.innerHTML=active?'♥ <span>محفوظ</span>':'♡ <span>حفظ</span>';}
function search(query){const q=query.trim().toLocaleLowerCase('ar');if(!q)return[];return uniqueDiseases.filter(d=>d.name.toLocaleLowerCase('ar').includes(q)||d.summary.toLocaleLowerCase('ar').includes(q)||d.categories.some(id=>categoryById(id)?.name.toLocaleLowerCase('ar').includes(q)));}
function renderSuggestions(){const q=searchInput.value.trim();$('#clearSearch').hidden=!q;if(!q){suggestions.hidden=true;return;}const matches=search(q).slice(0,6);suggestions.innerHTML=matches.length?matches.map(d=>`<button class="suggestion-item" data-disease="${d.id}"><span>${safe(d.name)}</span><small>${safe(categoryById(d.categories[0])?.name||'مرض')}</small></button>`).join(''):`<div class="suggestion-item"><span>لا توجد نتائج مطابقة</span><small>جرّب اسماً آخر</small></div>`;suggestions.hidden=false;}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);}

categoriesGrid.addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;const c=categoryById(b.dataset.category);const list=uniqueDiseases.filter(d=>d.categories.includes(c.id));showBrowse(c.name,c.desc,list,'تصنيف الأمراض');});
document.addEventListener('click',e=>{const b=e.target.closest('[data-disease]');if(b){suggestions.hidden=true;showDisease(b.dataset.disease);}});
searchInput.addEventListener('input',renderSuggestions);
searchInput.addEventListener('keydown',e=>{if(e.key==='Enter'){const matches=search(searchInput.value);suggestions.hidden=true;showBrowse(`نتائج البحث عن «${searchInput.value.trim()}»`,'الأمراض المطابقة لعبارة البحث.',matches,'البحث في الموسوعة');}if(e.key==='Escape')suggestions.hidden=true;});
$('#clearSearch').addEventListener('click',()=>{searchInput.value='';renderSuggestions();searchInput.focus();});
$('#showAllDiseases').addEventListener('click',()=>showBrowse('جميع الأمراض','استكشف الأمراض المضافة إلى النسخة الحالية من الموسوعة.',uniqueDiseases,'الموسوعة الطبية'));
$('#backHome').addEventListener('click',goHome);
$('#sortSelect').addEventListener('change',renderBrowse);
$('#closeDialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
$('#favoriteButton').addEventListener('click',()=>{if(!currentDisease)return;if(favorites.has(currentDisease.id)){favorites.delete(currentDisease.id);toast('تمت إزالة المرض من المفضلة');}else{favorites.add(currentDisease.id);toast('تم حفظ المرض في المفضلة على هذا الجهاز');}localStorage.setItem('diseaseFavorites',JSON.stringify([...favorites]));updateFavoriteButton();});
$('#themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('diseaseTheme',document.body.classList.contains('dark')?'dark':'light');});
if(localStorage.getItem('diseaseTheme')==='dark')document.body.classList.add('dark');
$('#year').textContent=new Date().getFullYear();
renderCategories();renderPopular();
