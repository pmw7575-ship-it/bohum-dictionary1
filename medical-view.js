const catalogCopy={
 children:{kicker:'태아·어린이보험 편',title:'우리 아이 보험,<br><em>보장부터</em> 확인하세요.',lead:'태아·어린이보험 특약명이나 질병명을 검색하고, 설계 전에 확인할 핵심 조건을 한눈에 살펴보세요.',placeholder:'예: 선천이상, 암, 골절, 입원일당',quick:['NICU','치과치료','간호간병','종수술','선천이상','암','수족구','골절'],heading:'특약 찾아보기',review:'아이를 위한 특약,<br>하나씩 꼼꼼하게 살펴보세요.',contact:'내 아이의 보험 설계가 궁금하신가요?'},
 medical:{kicker:'실손의료보험 편',title:'내 실손보험,<br><em>몇 세대</em>인가요?',lead:'가입 시기별 1~5세대 핵심 보장과 자기부담금의 차이를 나란히 비교해 보세요.',contact:'실손보험 설계가 궁금하신가요?'},
 adult:{kicker:'성인보험 편',title:'성인보험의 <em>핵심 보장</em>,<br>하나씩 확인하세요.',lead:'암·뇌·심장 진단, 수술비, 입원 및 간병 등 성인보험 담보를 분류별로 확인합니다.',placeholder:'예: 암, 뇌혈관, 종수술, 간호간병',quick:['암','뇌혈관','허혈성','종수술','간호간병','입원일당','후유장해'],heading:'성인보험 특약 찾아보기',review:'성인보험 설계,<br>보장별로 꼼꼼하게 확인하세요.',contact:'성인보험 설계가 궁금하신가요?'},
 savings:{kicker:'저축편',title:'저축편',lead:'',contact:''}
};
let childrenNotice;
function renderMode(){
 const medical=state.catalog==='medical',savings=state.catalog==='savings',copy=catalogCopy[state.catalog]||{kicker:config.catalogLabels[state.catalog]||state.catalog,title:h(config.catalogLabels[state.catalog]||state.catalog),lead:'특약별 보장 및 추가 자료를 확인하세요.',placeholder:'특약명 또는 질병명 검색',quick:[],heading:'특약 찾아보기',review:'보장별로 확인하세요.',contact:'보험 설계가 궁금하신가요?'};
 const hasRiders=riderRows(state.catalog).length>0,showRiders=(!medical&&!savings)||hasRiders;
 for(const id of ['childrenHeading','childrenWorkspace','reviewSection','heroSearch','quickSearch']) $(id).hidden=!showRiders;
 $('medicalPanel').hidden=!medical;$('heroLead').hidden=savings;$('contact').hidden=savings;$('heroKicker').innerHTML='<span></span> '+h(copy.kicker);$('heroTitle').innerHTML=copy.title;$('heroLead').textContent=copy.lead;$('contactTitle').textContent=copy.contact;
 if(showRiders){if(!childrenNotice)childrenNotice=$('catalogNotice').innerHTML;$('catalogNotice').innerHTML=state.catalog==='children'?childrenNotice:state.catalog==='adult'? '흥국생명 다(多)사랑 통합보험V2 · 다사랑3N5간편건강보험 · 오튼튼 5.10.5건강보험(10년 고지형 검토). 공식 상품안내 참고 내용과 원문 확인 전 항목을 구분했습니다. 공시실 원문 다운로드 제한으로 세부 지급 조항·가입금액은 미확인입니다. <a class="source-link" href="https://www.heungkukdirect.com/health" target="_blank" rel="noopener">다사랑 통합보험</a> · <a class="source-link" href="https://www.heungkuklife.co.kr/front/product/productInfo.do?cd_prt=G01921&cd_prts=P003&previews=Y&prt_num_seq=1513" target="_blank" rel="noopener">3N5</a> · <a class="source-link" href="https://www.heungkuklife.co.kr/front/product/productInfo.do?cd_prt=G01915&cd_prts=P003&previews=Y&prt_num_seq=1505" target="_blank" rel="noopener">오튼튼</a> · <a class="source-link" href="https://www.heungkuklife.co.kr/front/public/saleProduct.do" target="_blank" rel="noopener">공시실</a>':'';$('catalogHeadingTitle').textContent=copy.heading||'특약 찾아보기';$('reviewTitle').innerHTML=copy.review||'특약별로 확인하세요.';$('search').placeholder=copy.placeholder||'특약명 또는 질병명 검색';$('quickSearch').innerHTML='<span>자주 찾는 '+(state.catalog==='savings'?'항목':'보장')+'</span>'+(copy.quick||[]).map(q=>`<button data-query="${h(q)}">${h(q)}</button>`).join('');}
}
function renderMedical(){
 const gens=window.MEDICAL_GENERATIONS,source=window.MEDICAL_SOURCE;
 const rows=[['가입 시기','period'],['대표 자기부담','pay'],['갱신·재가입','renewal'],['비급여 구조','nonpay']];
 $('medicalPanel').innerHTML=`<div class="medical-heading"><h2>1~5세대 실손 비교</h2><p>가입한 날짜와 증권을 먼저 확인하세요. 같은 세대라도 약관과 유형에 따라 조건이 다릅니다.</p></div>
 <div class="generation-select" aria-label="세대 상세보기">${gens.map(g=>`<button data-gen="${g.n}" class="generation-tile ${g.n===5?'latest':''}"><strong>${g.label}</strong><span>${g.name}</span><small>${g.period}</small></button>`).join('')}</div>
 <div class="compare-wrap" tabindex="0" aria-label="세대 비교표, 좌우로 스크롤"><table class="compare-table"><thead><tr><th>구분</th>${gens.map(g=>`<th class="${g.n===5?'new-gen':''}">${g.label}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,key])=>`<tr><th>${label}</th>${gens.map(g=>`<td class="${g.n===5?'new-gen':''}">${h(g[key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="medical-note">1~4세대: 일반적 표준화 제도 안내(개별 상품 원문은 대조 전). 5세대: 현대해상 Hi2607 약관 확인. 가입 시기 경계는 상품별 판매일에 따라 달라질 수 있습니다.</p>
 <h2 class="medical-subhead">세대별 장점과 주의사항</h2>
 <div class="generation-details">${gens.map(g=>`<details id="gen${g.n}" class="card generation-detail" ${g.n===5?'open':''}><summary><span><span class="rider-name">${g.label} · ${g.name}</span><span class="rider-preview">${g.period}</span></span><span class="chevron"></span></summary><div class="detail"><div><h4>특징과 장점</h4><p>${h(g.benefit)}</p></div><div class="checks"><h4>유지·전환 시 확인</h4><p>${h(g.attention)}</p></div></div></details>`).join('')}</div>
 <div class="fifth-box"><div class="medical-heading"><p class="kicker">현대해상 실손의료비보장보험 Hi2607</p><h2>5세대, 중증과 비중증의 차이</h2><p>2026년 7월 1일 판매 개시 상품의 원문 약관 기준입니다. 해당 비급여 특약 가입이 전제입니다.</p></div>
 <div class="fifth-grid"><article><h3>급여 기본계약</h3><strong>입원 20% 자기부담</strong><p>상해·질병 급여 각각 연간 최대 5천만원 선택형. 통원은 병·의원 1만원, 종합·상급병원 2만원, 보장대상 의료비의 20%, 건강보험 본인부담률을 곱한 금액 중 가장 큰 금액 공제.</p><small>약관 14, 32쪽</small></article>
 <article class="severe"><h3>중증 비급여</h3><strong>30% 자기부담</strong><p>입원은 원칙적으로 70% 보상(병실료 차액 별도). 통원은 3만원 또는 30% 중 큰 금액 공제. 입통원 합산 연간 최대 5천만원 선택형.</p><small>약관 14, 33–35쪽</small></article>
 <article class="nonsevere"><h3>비중증 비급여</h3><strong>50% 자기부담</strong><p>통원은 5만원 또는 50% 중 큰 금액 공제. 연간 최대 1천만원 선택형, 통원 일수 제한 및 의료기관별 입원 한도 확인.</p><small>약관 14, 34–35쪽</small></article></div>
 <div class="medical-info"><h3>중증 여부는 어떻게 판단하나요?</h3><p>단순히 병명이 무겁거나 입원했다는 이유만으로 중증이 되는 것은 아닙니다. 보건복지부 산정특례 기준의 암, 뇌혈관·심장질환, 중증화상·외상, 희귀·중증난치질환 등 해당 질환인지, 그리고 그 질환 치료와 의학적으로 관련된 비용인지를 확인합니다.</p><p class="medical-note">약관 71–72쪽 및 85쪽</p></div>
 <div class="medical-info"><h3>도수치료·주사·MRI는?</h3><p>중증 관련 3대 비급여는 별도 보장조건과 한도를 따릅니다. 비중증 비급여의 근골격계 이학요법(도수치료 등)·체외충격파·일반 비급여 주사 등은 약관상 제외되는 경우가 있으며, 비중증 MRI는 별도 담보와 공제 기준을 확인해야 합니다.</p><p class="medical-note">약관 33–35, 89–95쪽</p></div>
 <div class="medical-info"><h3>태아·산모 관련 체크 포인트</h3><p>태아 가입의 선천성 뇌질환(Q00~Q04) 보상 예외가 있으며, 정신발달장애(F80~F89) 관련 급여는 태아 가입 시 18세까지 보상 조건을 확인할 수 있습니다. 임신·출산·산후기 급여 일부 본인부담금은 분만예정일 280일 이전 가입 등 조건을 충족할 때 보상 예외가 적용됩니다. 산모 자신의 실손계약이 기준이며 신생아 계약과 구별해야 합니다.</p><p class="medical-note">약관 45쪽. 비급여 및 전액본인부담금은 별도 제한 확인.</p></div>
 <div class="medical-info"><h3>전환 전 꼭 확인하세요</h3><p>1~4세대 기존 계약은 신규 5세대 조건으로 자동 동일해지지 않습니다. 현재 계약의 실제 약관, 보험료, 치료 이력, 보장 차이 및 복귀 가능 여부를 비교한 뒤 결정하세요.</p></div>
 <a class="source-link" href="${source}" target="_blank" rel="noopener">현대해상 공식 Hi2607 실손 약관 원문 (168쪽) 열기</a></div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gen]');if(!b)return;const el=document.getElementById('gen'+b.dataset.gen);if(el){el.open=true;el.scrollIntoView({behavior:'smooth',block:'center'});}});

