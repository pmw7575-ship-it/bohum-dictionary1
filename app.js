'use strict';
const config=window.COVERAGE_SITE;
const catalogs=window.COVERAGE_CATALOG;
const enabled=config.enabledCatalogs.filter(key=>Array.isArray(catalogs[key]));
const isPageMedia=d=>d?.kind==='pageMedia';
const riderRows=key=>(catalogs[key]||[]).filter(d=>!isPageMedia(d));
const allData=enabled.flatMap(riderRows);
const categories=['전체','기본계약·납입면제','상해·골절','질병후유장해','암 진단·치료','뇌·심장','질병 진단','입원·통원','입원일당','산모특약(모성자특약)','수술비','태아·출생','실손·치료','간병·장기요양','배상·기타','노후·연금','목돈·저축','절세·세금'];
const ratings=['전체','필수 검토 (4–5점)','권장 검토 (3점)','선택 검토 (1–2점)','미평가'];
let data=riderRows(enabled[0]),types=[];
const state={catalog:enabled[0],type:'전체 특약',category:'전체',rating:'전체',query:'',expanded:false};
const $=id=>document.getElementById(id);
const h=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const normal=s=>String(s).toLowerCase().replace(/[\s·\-()]/g,'');
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('az-coverage-checklist')||'[]').filter(id=>allData.some(d=>d.id===id)))}catch{}
function record(d){return {...d}}
function ratingOf(d){const n=Number(record(d).priority);return n>=1&&n<=5?n:0}
function ratingLabel(d){const n=ratingOf(d);return n>=4?'필수 검토 (4–5점)':n===3?'권장 검토 (3점)':n>=1?'선택 검토 (1–2점)':'미평가'}
function ratingClass(d){const n=ratingOf(d);return n>=4?'priority-high':n===3?'priority-mid':n>=1?'priority-low':'unrated'}
function shortRating(d){const n=ratingOf(d);return n>=4?'필수 검토':n===3?'권장 검토':n>=1?'선택 검토':'미평가'}
function criteria(d,key,value){if(key==='type')return value==='전체 특약'||d.type===value;if(key==='category')return value==='전체'||d.category===value;if(key==='rating')return value==='전체'||ratingLabel(d)===value;return true}
function matchesQuery(d){const r=record(d);const searchable=normal([d.name,d.category,d.type,d.keywords,d.summary,d.medical,d.example,r.opinion,r.condition,d.enrollment,d.codes,d.claimLine,...d.checks].join(' '));return state.query.trim().split(/\s+/).filter(Boolean).every(q=>searchable.includes(normal(q)))}
function filtered(except){return data.filter(d=>['type','category','rating'].every(k=>k===except||criteria(d,k,state[k]))&&matchesQuery(d))}
function makeButtons(values,key){const base=filtered(key);return values.map(value=>{const n=base.filter(d=>criteria(d,key,value)).length;return `<button class="filterbtn ${state[key]===value?'active':''}" data-filter="${key}" data-value="${h(value)}" aria-pressed="${state[key]===value}">${h(value)}<span>${n}</span></button>`}).join('')}
function renderFilters(){const available=[...new Set([...categories.filter(c=>c==='전체'||data.some(d=>d.category===c)),...data.map(d=>d.category).filter(Boolean)])];$('typeOptions').innerHTML=makeButtons(types,'type');$('categories').innerHTML=makeButtons(available,'category');$('topics').innerHTML=makeButtons(ratings,'rating');$('mobileFilters').innerHTML=[['보장 대상',types,'type'],['보장 분류',available,'category'],['설계 평가',ratings,'rating']].map(([label,vals,key])=>`<div><label>${label}</label><div class="scroll">${makeButtons(vals,key)}</div></div>`).join('')}
function renderCatalogTabs(){const el=$('catalogTabs');el.hidden=enabled.length<2;el.innerHTML=enabled.map(key=>`<button class="section-tab ${state.catalog===key?'selected':''}" data-catalog="${key}" aria-pressed="${state.catalog===key}">${h(config.catalogLabels[key]||key)}</button>`).join('');$('brandSubtitle').textContent=config.affiliation;document.title=config.brand+' | '+(config.catalogLabels[state.catalog]||state.catalog)}
function limitBadge(d){
  if(d.catalog==='savings')return '<span class="limit-badge unknown">상품·가입조건 확인</span>';
  if(d.maxStatus==='verified-public')return `<span class="limit-badge confirmed"><span>공시 최대</span><b>${h(d.maxAmount)}</b></span>`;
  if(d.maxStatus==='example-only')return `<span class="limit-badge example"><span>가입 예시</span><b>${h(d.exampleAmount)}</b><span>최대 미확인</span></span>`;
  return '<span class="limit-badge unknown">최대 가입금액 확인 필요</span>';
}
function limitDetails(d){
  if(d.catalog==='savings')return '<section class="limit-detail"><h4>설계 자료 확인</h4><p>보험료, 납입기간, 연금 개시일, 수령 방식 및 해약환급금은 실제 가입설계서와 상품설명서로 확인합니다.</p></section>';
  const verified=d.maxStatus==='verified-public',example=d.maxStatus==='example-only';
  const source=verified?'현대해상 장기보험 가격공시 · 보험료 계산기':example?(d.catalog==='adult'?'흥국생명 공식 상품안내 지급 예시':'공개 가입제안서 예시'):'';
  return `<section class="limit-detail"><h4>최대 가입금액 · 설계 참고</h4>${limitBadge(d)}<p>${h(d.maxNote||'상품별 가입 한도를 확인해야 합니다.')}</p>${verified?'<p>Hi2607 1종 표준형 기본플랜 · 태아(출생예정일 2027.06.01) · 원칙 20년납 30세만기, 예외는 위 설명 참조. 2026.12.22 조회. 공개 계산기의 담보별 입력 상한이며 실제 인수 한도나 동시 가입 가능액이 아닙니다.</p>':''}${d.maxSourceUrl?`<a class="source-link" href="${h(d.maxSourceUrl)}" target="_blank" rel="noopener">${h(source)} 자료</a>`:''}</section>`;
}
function detailedSections(d){return (d.detailSections||[]).map(section=>`<section class="rider-explainer"><h4>${h(section.title)}</h4>${section.headers&&section.table?`<div class="rider-table-wrap"><table class="rider-detail-table"><thead><tr>${section.headers.map(x=>`<th scope="col">${h(x)}</th>`).join('')}</tr></thead><tbody>${section.table.map(row=>`<tr>${row.map((x,i)=>i===0?`<th scope="row">${h(x)}</th>`:`<td>${h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}${section.rows?`<dl class="rider-detail-list">${section.rows.map(row=>`<div><dt>${h(row.label)}</dt><dd>${h(row.text)}</dd></div>`).join('')}</dl>`:''}${section.note?`<p class="rider-detail-note">${h(section.note)}</p>`:''}${section.sourceUrl?`<a class="source-link" href="${h(section.sourceUrl)}" target="_blank" rel="noopener">${h(section.sourceLabel||'약관 원문')}</a>`:''}</section>`).join('')}
function youtubeId(value){try{const u=new URL(value);if(u.protocol!=='https:')return '';const host=u.hostname.toLowerCase();let id=host==='youtu.be'?u.pathname.split('/')[1]:['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(host)?(u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]):'';return /^[\w-]{11}$/.test(id||'')?id:''}catch{return ''}}
function mediaUrl(value){if(/^assets\/uploads\/[a-f0-9-]+\.(?:png|jpe?g|webp|gif|pdf|mp4)$/i.test(value))return value;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
function mediaContent(d){const blocks=(Array.isArray(d.mediaBlocks)?d.mediaBlocks:[]).filter(b=>b&&b.visible===true).map(b=>{const url=mediaUrl(b.value);let inner='';if(b.type==='text')inner='<p class="media-text">'+h(b.value)+'</p>';else if(b.type==='youtube'){const id=youtubeId(b.value);if(id)inner='<div class="media-video"><iframe loading="lazy" title="'+h(b.title||'유튜브 영상')+'" src="https://www.youtube-nocookie.com/embed/'+id+'" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><a class="source-link" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">유튜브에서 보기 ↗</a>'}else if(url){const u=h(url);if(b.type==='image')inner='<a href="'+u+'" target="_blank" rel="noopener noreferrer"><img class="media-image" src="'+u+'" alt="'+h(b.title||'설명 이미지')+'" loading="lazy" referrerpolicy="no-referrer"></a>';else if(b.type==='video')inner='<video class="media-player" src="'+u+'" controls preload="none" playsinline></video>';else if(['pdf','link'].includes(b.type))inner='<a class="source-link" href="'+u+'" target="_blank" rel="noopener noreferrer">'+(b.type==='pdf'?'PDF 자료 열기 ↗':'관련 자료 열기 ↗')+'</a>'}return inner?'<section class="rider-explainer media-content">'+(b.title?'<h4>'+h(b.title)+'</h4>':'')+inner+'</section>':''}).join('');return blocks?'<section class="media-preview-panel" aria-label="추가 콘텐츠 미리보기"><h3>추가 콘텐츠</h3>'+blocks+'</section>':''}

function card(item){const d=record(item),n=ratingOf(item);const source=d.source?(d.sourceUrl?`<a class="source-link" href="${h(d.sourceUrl)}" target="_blank" rel="noopener">${h(d.source)} · ${d.catalog==='adult'?'자료 열기':'원문 열기'}</a>`:h(d.source)):'현대해상 약관 원문 연결 전 · 일반적인 상담 검토용 예시';return `<details class="card" data-id="${d.id}" ${state.expanded?'open':''}><summary><span class="rider-card-title"><span class="rider-label-line"><span class="rider-name">${h(d.name)}</span>${limitBadge(d)}</span><span class="rider-preview">${h(d.type)} · ${d.verified?"약관 대조":h(d.reviewStatus||d.referenceStatus||"상품 안내 참고 · 세부 약관 미대조")}</span></span><span class="detail-right"><span class="tag ${ratingClass(item)}">${shortRating(item)}</span>${n?`<span class="stars" aria-label="별점 ${n}점">${'★'.repeat(n)+'☆'.repeat(5-n)}</span>`:''}<span class="chevron" aria-hidden="true"></span></span></summary><div class="detail"><div><h4>어떤 보장인가요?</h4><p>${h(d.summary)}</p><p><strong>대표 청구 검토 사례:</strong> ${h(d.claimLine||"원문 확인 후 작성")}</p><p><strong>질병코드:</strong> ${h(d.codes||"미확인 또는 해당 없음")}</p><small>${h(d.reviewStatus||"")}</small></div><div class="checks"><h4>지급 조건 · 약관에서 확인할 핵심</h4>${d.condition&&!d.checks.includes(d.condition)&&d.condition!=='보험사와 상품별 약관에서 확인해야 할 핵심 기준'?`<p>${h(d.condition)}</p>`:''}<ul>${d.checks.map(c=>`<li>${h(c)}</li>`).join('')}</ul></div><div class="detail-grid"><section><h4>${d.catalog==='savings'?'상품·제도 정보':'질병·상해 정보'}</h4><p>${h(d.medical||'해당 질환 및 치료 관련 기준은 약관·의료자료를 확인합니다.')}</p></section><section><h4>어떤 경우에 확인하면 좋을까요?</h4><p>${h(d.example||'관련 진단서나 수술·진료 기록으로 지급 사유를 확인합니다.')}</p></section></div>${detailedSections(d)}<div class="opinion-box"><h4>박선생의 설계 의견 ${n?`<span class="stars">${'★'.repeat(n)+'☆'.repeat(5-n)}</span>`:''}</h4><p>${h(d.opinion||('아직 설계 의견이 등록되지 않았습니다. 실제 '+(d.catalog==='adult'?'흥국생명':'현대해상')+' 약관 및 설계 기준 검토 후 작성합니다.'))}</p></div>${limitDetails(d)}<div class="contract-details">${d.enrollment?`<div class="enrollment-detail"><strong>가입 시기 · 가입 대상</strong><span>${h(d.enrollment)}</span>${d.enrollmentUrl?` <a class="source-link" href="${h(d.enrollmentUrl)}" target="_blank" rel="noopener">가입 안내 참고</a>`: ''}</div>`: ''}<div><strong>${d.catalog==='savings'?'예상 연금·환급금':'실제 설계 가입금액'}</strong><span>${h(d.amount||'설계서 확인 필요')}</span></div><div><strong>보험기간·납입기간</strong><span>${h(d.term||'설계서 확인 필요')}</span></div><div><strong>보험료</strong><span>${h(d.premium||'설계서 확인 필요')}</span></div></div><div class="detail-source">${source}<br>${d.catalog==='savings'?'실제 수령액과 과세는 가입 계약, 수령 시점 및 세법상 요건에 따릅니다.':'실제 보험금은 가입 계약의 보장 범위 및 지급 심사 결과에 따릅니다.'}</div><div class="detail-bottom"><small>상품별 약관 확인 필요</small><div class="detail-actions"><a class="plain" href="#contact">상담 QR 보기</a><button class="save ${saved.has(d.id)?'saved':''}" data-save="${d.id}" aria-pressed="${saved.has(d.id)}">${saved.has(d.id)?'✓ 검토 목록에 담김':'+ 검토 목록에 담기'}</button></div></div>${mediaContent(d)}</div></details>`}
function render(preserveId){data=riderRows(state.catalog);renderMode();const page=$('pageMediaPanel');page.innerHTML=(catalogs[state.catalog]||[]).filter(isPageMedia).map(mediaContent).join('');page.hidden=!page.innerHTML;renderCatalogTabs();if((state.catalog==='medical'||state.catalog==='savings')&&!data.length){$('cards').replaceChildren();updateSaved();return;}types=['전체 특약',...new Set(data.map(d=>d.type))];renderFilters();const items=filtered();$('resultCount').textContent=`${items.length}개 ${state.catalog==='savings'?'항목':'특약'}`;$('searchLabel').textContent=state.query?`“${state.query}” 검색 결과`:(state.catalog==='savings'?'저축·연금 검토 목록':'검토용 특약 목록');const groups=[...categories.filter(c=>c!=='전체'),...new Set(items.filter(d=>!categories.includes(d.category)).map(d=>d.category))];$('cards').innerHTML=groups.filter(c=>items.some(d=>d.category===c)).map(c=>`<div class="group-title">${h(c)}</div>${items.filter(d=>d.category===c).map(card).join('')}`).join('');$('empty').hidden=!!items.length;$('expandAll').textContent=state.expanded?'모두 접기':'모두 펼치기';$('expandAll').hidden=!items.length;if(preserveId){const el=document.querySelector(`details[data-id="${preserveId}"]`);if(el)el.open=true}updateSaved()}
function updateSaved(){$('savedCount').textContent=saved.size;try{localStorage.setItem('az-coverage-checklist',JSON.stringify([...saved]))}catch{};document.querySelectorAll('[data-save]').forEach(btn=>{const on=saved.has(+btn.dataset.save);btn.classList.toggle('saved',on);btn.textContent=on?'✓ 검토 목록에 담김':'+ 검토 목록에 담기';btn.setAttribute('aria-pressed',String(on))});renderSelection()}
function selectedItems(){return allData.filter(d=>saved.has(d.id)).map(record)}
function reviewText(items){
 const groups=new Map();
 for(const d of items){const key=config.catalogLabels[d.catalog]||d.category||'기타';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(d)}
 const sections=[...groups].map(([label,rows])=>'['+label+']\n'+rows.map((d,i)=>{const lines=[(i+1)+'. '+d.name];if(d.enrollment)lines.push('· 가입 시기: '+d.enrollment);if(d.condition&&!d.checks.includes(d.condition)&&d.condition!=='보험사와 상품별 약관에서 확인해야 할 핵심 기준')lines.push('· '+d.condition);for(const c of d.checks)lines.push('· '+c);return lines.join('\n')}).join('\n\n'));
 return ['안녕하세요, 박민우 FC님.','박선생의 보험사전에서 선택한 특약 '+items.length+'건의 상담을 요청드립니다.','',sections.join('\n\n'),'','선택한 특약의 보장 조건과 가입 가능 금액을 확인 부탁드립니다.'].join('\n');
}
function renderSelection(){
 const picked=selectedItems();
 $('selectionCount').textContent=picked.length+'개';
 $('selection').innerHTML=picked.length?picked.map(d=>`<div class="selection-item"><div><strong>✓ ${h(d.name)}</strong><p class="selection-category">${h(config.catalogLabels[d.catalog]||d.category)}</p><p>${h(d.checks.join(' · '))}</p></div><button data-remove="${d.id}" aria-label="${h(d.name)} 삭제">삭제</button></div>`).join(''):'<p class="empty-selection">아직 담은 특약이 없습니다. 상세보기에서 검토 목록에 담아보세요.</p>';
 $('sendReview').hidden=!picked.length;
 $('reviewText').value=picked.length?reviewText(picked):'';
 for(const id of ['copyList','sendList','clearList']){$(id).disabled=!picked.length;$(id).classList.toggle('disabled',!picked.length)}
}
function setQuery(q){state.query=q;$('search').value=q;state.expanded=false;render()}
function reset(){Object.assign(state,{type:'전체 특약',category:'전체',rating:'전체',query:'',expanded:false});$('search').value='';render()}
function jump(){$('catalog').scrollIntoView({behavior:'smooth',block:'start'})}
$('search').addEventListener('input',e=>{state.query=e.target.value;state.expanded=false;render()});$('search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();jump()}});$('searchBtn').addEventListener('click',jump);$('reset').addEventListener('click',reset);$('emptyReset').addEventListener('click',reset);$('expandAll').addEventListener('click',()=>{state.expanded=!state.expanded;document.querySelectorAll('.card').forEach(el=>el.open=state.expanded);$('expandAll').textContent=state.expanded?'모두 접기':'모두 펼치기'});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.catalog&&enabled.includes(b.dataset.catalog)){state.catalog=b.dataset.catalog;reset();window.scrollTo({top:0,behavior:'smooth'})}if(b.dataset.query){state.category='전체';state.rating='전체';state.type='전체 특약';setQuery(b.dataset.query);jump()}if(b.dataset.filter){state[b.dataset.filter]=b.dataset.value;state.expanded=false;if(b.dataset.filter==='type'){state.category='전체';state.rating='전체'}render()}if(b.dataset.save){const id=+b.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);updateSaved()}if(b.dataset.remove){saved.delete(+b.dataset.remove);updateSaved()}});
function openList(){$('copyStatus').textContent='';renderSelection();$('listDialog').showModal()}
$('openList').addEventListener('click',openList);$('bottomList').addEventListener('click',openList);$('closeList').addEventListener('click',()=>$('listDialog').close());
$('clearList').addEventListener('click',()=>{saved.clear();updateSaved();$('copyStatus').textContent='검토 목록을 비웠습니다.'});
function selectForCopy(){
 $('reviewMessage').open=true;
 const area=$('reviewText');area.focus();area.select();area.setSelectionRange(0,area.value.length);
}
async function copyReview(){
 const txt=reviewText(selectedItems());
 if(!saved.size)return false;
 try{if(!navigator.clipboard)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(txt);return true}catch{
  selectForCopy();
  try{if(document.execCommand('copy'))return true}catch{}
  return false;
 }
}
$('copyList').addEventListener('click',async()=>{
 if(await copyReview())$('copyStatus').textContent='목록을 모두 복사했습니다. 카카오톡에서 붙여넣어 전송하세요.';
 else $('copyStatus').textContent='자동 복사가 제한되어 있습니다. 선택된 메시지를 직접 복사해 주세요.';
});
$('sendList').addEventListener('click',async()=>{
 if(!saved.size)return;
 // Confirm copying before opening KakaoTalk so the text is ready to paste.
 if(!await copyReview()){
  $('copyStatus').textContent='자동 복사가 제한되었습니다. 메시지를 직접 복사한 뒤 위의 카카오톡 열기 링크를 눌러주세요.';
  return;
 }
 $('copyStatus').textContent='검토 목록을 복사했습니다. 카카오톡 대화창에 붙여넣고 보내세요. 창이 열리지 않으면 위의 카카오톡 열기 링크를 눌러주세요.';
 try{window.open(config.contact.kakaoUrl,'_blank','noopener,noreferrer')}catch{}

});
$('listDialog').addEventListener('click',e=>{if(e.target===$('listDialog'))$('listDialog').close()});
function applyConfig(){
 document.querySelectorAll('[data-brand]').forEach(el=>el.textContent=config.brand);$('brandSubtitle').textContent=config.affiliation;
 const contact=config.contact;
 $('contactQr').src=contact.qrImage;$('qrFrame').href=contact.qrImage;
 $('contactId').textContent='카카오톡 ID · '+contact.kakaoId;
 $('sendKakaoId').textContent=contact.kakaoId;
 $('contactKakao').href=contact.kakaoUrl;$('sendKakaoLink').href=contact.kakaoUrl;
}
renderMedical();applyConfig();render();

