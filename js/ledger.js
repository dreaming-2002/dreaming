/* 가계부 탭(가계부·고정/변동 항목·세부내역·카드 문자 해석·빠른 분류) */
/* ledger */
/* 가계부 맨 위 '몇 월 가계부' 제목(v10.15): 월을 크게, 연도는 작게 */
function lmSet(t){const e=$('#lm');e.replaceChildren(mk('small','',lmo.getFullYear()+'년'),mk('b','',(lmo.getMonth()+1)+'월 '+t))}
function rLed(){$$('#lv button').forEach(b=>b.classList.toggle('on',b.dataset.lv===lvw));$('#lsimple').classList.toggle('hide',lvw!=='s');$('#ldet').classList.toggle('hide',lvw!=='d');$('#lkid').classList.toggle('hide',lvw!=='k');$('#lyr').classList.toggle('hide',lvw!=='y');$('#lhg').classList.add('hide');if(lvw!=='d')return;rDet();const ym=ymd(lmo).slice(0,7);lmSet('세부내역');
 let o=fxTxSum(ym,calnf);by('t').forEach(i=>{const x=D[i];if(x.type!=='in'&&x.date.startsWith(ym))o+=x.amt});const ni=incT(inSum(ym)),nl=incv==='w'?'임금':'임금+기타';
 hbGen([{l:'🧾 사용',v:o},{l:incTg(mk('small')),v:ni,cls:'hbi',go:hbInc},{l:nl+' − 지출',v:ni-o}],(calnf?'고정비 뺌 · ':'')+(isTest(ym)?'⚠ '+TEST_MSG:'카드는 쓴 날짜 기준 · 결제일 기준 금액은 가계부에서'))}
/* 가게 이름 → 분류(11.49에 넓힘, 사용자 2026-12-22: 업종이 뻔한 가게는 묻지 말기). 위에서부터 먼저 맞는 것. '병원점'처럼 지점 이름은 뺌('주점'은 '청주점'에 걸리니 넣지 말 것). 여러 가지를 파는 곳(마트·편의점·백화점 등)은 여기 넣지 말 것 */
const CAT_RULES=[
 [/장례식장|예식장|웨딩|화환|꽃배달/,'경조사'],
 [/학원(?!가|점|사거리|앞)|교습소|유치원|어린이집|독서실|스터디카페|공부방|태권도|눈높이|구몬|밀크T/i,'교육'],
 [/키즈카페|만화카페|보드게임|방탈출|PC방|피씨방|스크린골프/i,'여가·여행'],
 [/약국(?!점|앞)|의원(?!점|앞)|병원(?!점|앞|내|역)|치과|한의원|내과|외과|이비인후과|피부과|안과|소아과|소아청소년과|산부인과|비뇨기과|신경과|정신건강|보건소/,'의료'],
 [/하이마트|전자랜드|LG전자|엘지전자|삼성전자|LG베스트샵|삼성스토어|디지털프라자|이케아|IKEA|한샘|까사미아|일룸|시몬스|에이스침대|가구/i,'가전·가구'],
 [/손해보험|생명보험|현대해상|삼성화재|메리츠화재/,'보험'],
 [/SK텔레콤|에스케이텔레콤|SK브로드밴드|LG유플러스|엘지유플러스|도시가스|한국전력|상수도|관리비/i,'주거·통신'],
 [/요기요|배달의민족|배민|쿠팡이츠|우아한형제들|맥도날드|롯데리아|버거|맘스터치|KFC|써브웨이|서브웨이|치킨|통닭|닭갈비|닭강정|찜닭|BBQ|BHC|교촌|굽네|푸라닭|피자|도미노|파파존스|토스트|이삭|샌드위치|핫도그|김밥|김가네|바르다김선생|식당|식육|정육|한우(?!리)|반점|국밥|덮밥|비빔밥|쌈밥|분식|떡볶이|엽떡|떡집|떡방|족발|보쌈|횟집|초밥|스시|도시락|한솥|삼겹|갈비|곱창|막창|냉면|면옥|국수|우동|라멘|짬뽕|짜장|마라탕|훠궈|돈까스|돈가스|카츠|해장국|설렁탕|곰탕|순대|감자탕|삼계탕|추어탕|매운탕|찌개|본죽|뷔페|부페|레스토랑|푸드코트|이자카야|포차|반찬|아웃백|빕스|애슐리/i,'식비'],
 [/스타벅스|투썸|이디야|메가MGC|메가엠지씨|메가커피|컴포즈|빽다방|빙다방|더벤티|매머드|할리스|엔제리너스|파스쿠찌|폴바셋|커피빈|공차|쥬씨|카페(?!24)|커피|베이커리|제과|제빵|빵집|파리바게|파리크라상|뚜레쥬르|뚜레주르|성심당|던킨|도넛|도너츠|배스킨|아이스크림|설빙|빙수/i,'식비'],
 [/CGV|씨지브이|메가박스|롯데시네마|영화관|노래방|노래연습장|볼링|헬스장|피트니스|휘트니스|필라테스|수영장|에버랜드|롯데월드|서울랜드|놀이공원|테마파크|박물관|미술관|동물원|아쿠아리움|호텔|리조트|콘도|펜션|모텔|캠핑장|글램핑|야놀자|여기어때|아고다|에어비앤비|대한항공|아시아나|제주항공|진에어|티웨이|여행사|투어|넷플릭스|NETFLIX|유튜브|YOUTUBE|티빙|디즈니플러스|쿠팡플레이|멜론/i,'여가·여행'],
 [/올리브영|유니클로|스파오|탑텐|ABC마트|에이비씨마트|나이키|아디다스|뉴발란스|이랜드월드|아트박스|(?<!대)문구(?!청)|미용실|헤어|네일|세탁|크린토피아|빨래방|화장품|이니스프리/i,'생활·쇼핑'],
 [/주유소|충전소|SK에너지|GS칼텍스|S-OIL|에쓰오일|오일뱅크|세차|주차|하이패스|도로공사|톨게이트|택시|카카오T(?!A)|카카오모빌리티|티맵모빌리티|코레일|한국철도|SRT|티머니|(?<!네이)버스|지하철|교통공사|타이어|카센터|공업사|블루핸즈|오토큐|스피드메이트|렌터카|렌트카|쏘카/i,'교통·차량']];
/* 여러 가지를 파는 곳·간편결제: 이름만으론 분류를 정하지 않음 */
const AMB=/쿠팡(?!이츠|플레이)|(?<!굿)네이버|카카오페이|토스(?![트터])|11번가|G마켓|지마켓|옥션|다이소|(?<!하이|스|ABC|에이비씨)마트|백화점|아울렛|편의점|GS25|지에스25|(?<![A-Z])CU(?![A-Z])|씨유|세븐일레븐|이마트24|카페24/i;
// 카드 문자 사용처 다듬기(v10.41): '주식회사 '·'(주)'·'㈜' 떼고, 글자 수 제한으로 잘린 이름은 아는 것만 채움(예: 홈플러스익 → 홈플러스익스프레스)
const SHOP_FULL=[[/^홈플러스익(스|스프|스프레)?$/,'홈플러스익스프레스'],[/^이마트에브(리|리데)?$/,'이마트에브리데이'],[/^롯데슈퍼프(레|레시)?$/,'롯데슈퍼프레시']];
function shopClean(v){let s=String(v||'').replace(/^\s*(주식회사|\(주\)|㈜|\(유\)|유한회사)\s*/,'').replace(/\s*(\(주\)|㈜|주식회사)\s*$/,'').trim();for(const[re,f]of SHOP_FULL)if(re.test(s)){s=f;break}return s||String(v||'')}
/* 카드 문자에서 사용처 찾기(v10.44): 카드사마다 머리말([Web발신])·줄바꿈·제목 줄이 달라도
   ① '날짜 시각' 바로 뒤 글자 → ② 금액 바로 뒤 글자 → ③ 머리말·카드 이름·승인·이름·금액·날짜 줄을 뺀 첫 줄 순서로 찾음 */
const CSTOP=/\s*(고객명|승인시각|총\s*누적|누적|(?:충전|보유|사용\s*가능)\s*잔액|잔액|(?:보유|잔여|남은|충전|사용\s*가능|이용\s*가능)\s*금액|결제금액|한 달 동안|\d{1,2}\/\d{1,2}(?!\d))[\s\S]*$/;
/* 국내 카드사 이름(11.1, 사용자: 가진 카드 말고 모든 카드사 공통) — 카드 이름 거르기·카드사 찾기·여러 문자 나누기에 같이 씀 */
const CNMB='(?:KB\\s*)?국민|신한|삼성|현대백화점|현대|롯데|하나|우리|NH\\s*농협|농협|NH|BC|비씨|씨티|시티|IBK\\s*기업|IBK|카카오뱅크|토스뱅크|케이뱅크|수협|광주|전북|제주|BNK\\s*경남|BNK\\s*부산|BNK|경남|부산|iM|DGB|대구|SC\\s*제일|우체국|MG|새마을|신협|KDB|산업';
// 이름만 한 줄로 와도 카드사로 볼 것(우체국·제주처럼 가게 이름일 수 있는 건 뒤에 체크·카드·뱅크가 붙어야)
cfgVar('CNM',()=>[...NMX.card.map(x=>reE(x.w)),CNMB].join('|'));// 11.88 설정에서 더한 카드사까지
const CNM1='KB\\s*국민|KB|국민|신한|삼성|현대|롯데|하나|우리|NH\\s*농협|농협|NH|BC|비씨|씨티|IBK\\s*기업|IBK|카카오뱅크|토스뱅크|케이뱅크|BNK\\s*경남|BNK\\s*부산|BNK|DGB|SC\\s*제일';
cfgVar('CCO',()=>'(?:KB|NH|IBK|BNK)?\\s*(?:'+CNM+')(?:\\s*체크)?');
cfgVar('CNOISE',()=>new RegExp(['발신\\]','^\\[?\\s*(Web|국외|해외)\\s*발신\\s*\\]?$','카드.*(승인|취소)','(승인|취소).*카드','^\\[[^\\]]*\\]$','^\\[?\\s*'+CCO+'?\\s*카드\\s*[\\d*()]*\\s*\\]?$','^\\[?\\s*(?:'+CNM1+')\\s*[\\d*()]*\\s*\\]?$','^\\[?\\s*(?:'+CNM+')\\s*(체크카드|체크|뱅크|카드)\\s*[\\d*()]*\\s*\\]?$','^'+CCO+'\\s*[\\d*()]+\\s*(승인|취소)','^(승인|취소|승인취소|결제|사용|결제완료|승인완료|결제\\s*취소)(\\s*[\\d*()]{3,6})?$','\\d\\s*원','고객명|승인시각|누적|잔액|한 달','^\\[?\\s*('+LPS+')\\s*\\]?$','(완료|처리|승인|결제)\\s*(되었|됐|하셨)(습니다|어요)','^\\d{1,2}\\/\\d{1,2}','^[\\d\\-\\s*()]{4,}$','^(자동납부|정기결제|일시불|\\d+\\s*개월)$','^\\(\\s*(본인|가족)[^)]*\\)$','^[가-힣A-Za-z]{1,2}\\*[가-힣A-Za-z*]{0,3}\\s*(님|회원님)?(\\s*(승인|취소))?$'].join('|')));
const CSHOPLB=/(?:^|\n)[ \t\-·•*▶■□○●>]*(?:이용|사용)?\s*(?:가맹점\s*명?|사용처|이용처|상호\s*명?)\s*[:：]\s*([^\n]+)/;
const DPC=/현대백화점\s*카드/;
const CLBL=/^[\s\-·•*▶■□○●>]*[가-힣A-Za-z ]{1,10}\s*[:：]/;// '- 승인일시: 12/21 14:23'처럼 항목 이름이 붙은 줄
// 11.42 사용처 앞뒤에 붙은 승인·일시불·이름(홍*동님)·카드 이름·금액·날짜 글자를 떼어 냄(순서가 바뀐 문자용)
cfgVar('C_TOK',()=>new RegExp('^(?:\\[|\\]|승인취소|승인완료|결제완료|승인|취소|결제|사용|완료|일시불|\\(?\\s*\\d+\\s*개월\\s*\\)?|\\(\\s*일시불\\s*\\)|[가-힣A-Za-z]{1,2}\\*[가-힣A-Za-z*]{0,3}\\s*(?:님|회원님)?|[가-힣]{2,4}님|(?:KB\\s*)?(?:'+CNM+')\\s*(?:체크)?\\s*카드\\s*\\(?[\\d*]{0,4}\\)?|[\\d,]+\\s*원|\\([\\d*]{3,6}\\)|\\d{1,2}\\/\\d{1,2}|\\d{1,2}:\\d{2})(?=\\s|$|\\[|\\(|\\]|승인|취소)'));
function cTrim(v){let s=String(v||'').trim(),o;do{o=s;s=s.replace(C_TOK,'').replace(/^[\s:·,\-|]+/,'').trim()}while(s&&s!==o);
 do{o=s;s=s.replace(/\s+(?:승인|취소|일시불|[\d,]+\s*원|\d{1,2}\/\d{1,2}|\d{1,2}:\d{2})$/,'').trim()}while(s&&s!==o);return s}
function cardShop(s,am){
 /* 11.68 '가게에서 23,000원이 결제되었습니다' 같은 문장·'항목 / 항목' 한 줄·'(충전금 N원 + …)' 묶음도 읽게 글을 먼저 다듬음 */
 const t=s.replace(/\[[^\]\n]*발신\]/g,'\n').replace(/(\d\s*원)[이을]\s+/g,'$1 ').replace(/(?:결제|승인|사용|이용|처리)*(?:이|가)?\s*(?:정상\s*)?(?:결제|승인|처리|완료)*\s*(?:되었|됐|하셨)(?:습니다|어요)[.!]?/g,' ').replace(/\([^()\n]*\d\s*원[^()\n]*\)/g,x=>x.includes(am[0])?x:' ').replace(/[ \t]+\/[ \t]+/g,'\n').replace(/(\d{1,2}:\d{2})[ \t]*\(\s*(?:본인|가족)[^)\n]*\)/g,'$1 '),ok=v=>v&&!CNOISE.test(v)&&!CLBL.test(v)&&!/^[\d,.\s:()\-]+$/.test(v)&&!CARDNM.test(v);
 const sen=/(?:되었|됐|하셨)(?:습니다|어요)|결제\s*완료/.test(s),fix=v=>cTrim(String(v||'').replace(/\s+(?:일시불|\d+\s*개월)\s*\/.*$/,'').replace(/\s*[|·]\s*[^|·]*(카드|체크)\s*$/,'').replace(CSTOP,'').replace(/\s*(승인|취소)\s*$/,'').replace(/^[\s:·,\-]+/,'').trim()).replace(sen?/에서$/:/$^/,'');
 /* 11.70 현대백화점카드(현대카드와 다른 회사, 사용자 2026-12-25): '일시(본인)' 다음에 지점·매장이 한 줄씩 온 뒤 금액 → 매장 이름만(매장이 없으면 지점) */
 if(DPC.test(s)){const m=t.match(/\d{1,2}:\d{2}([\s\S]*?)[\d,]+\s*원/),B=m?m[1].split('\n').map(cTrim).filter(ok):[],v=B.pop();
  if(v){const w=B.length?v:v.replace(/^(?:(?:더현대|커넥트현대|현대\S*)\s+)?(?:\S+점|청주)\s+(?=\S)/,'');return/^[가-힣]{1,4}점$/.test(w)?'현대백화점 '+w:w}}
 /* 11.41 '- 항목: 값' 줄 형식(신한카드 새 문자 등): '가맹점명: OO'이 있으면 그 값, 다른 항목 줄(승인일시·금액·카드…)은 사용처 후보에서 뺌 */
 {const m=t.match(CSHOPLB);if(m){const c=fix(m[1]);if(c&&!CARDNM.test(c)&&!/^[\d,.\s:()\-\/]+$/.test(c))return c}}
 {const m=t.match(/(?:^|\n)([^\n]+?)에서[ \t]*[\d,]+\s*원/);if(m){const c=fix(m[1].replace(/\[[^\]]*\]/g,' ').replace(/^.*\d{1,2}:\d{2}[ \t]+/,''));if(ok(c))return c}}
 {const m=t.match(/\d{1,2}\/\d{1,2}[ \t]+\d{1,2}:\d{2}[ \t]+([^\n]+)/);if(m){const c=fix(m[1]);if(ok(c))return c}}
 {const i=t.indexOf(am[0]);if(i>=0){const c=fix(t.slice(i+am[0].length).split('\n')[0].replace(/^\s*\(?\s*(일시불|\d+\s*개월)\s*\)?/,'').replace(/^\s*(자동납부|정기결제)/,'').replace(/^\s*\d{1,2}\/\d{1,2}(\s+\d{1,2}:\d{2})?/,''));if(ok(c))return c}}
 /* 11.68 청주페이 '[결제] 가게 23,000원 (캐시백…)'처럼 금액이 뒤에 오면 금액 바로 앞 글자 */
 if(LOCALPAY.test(t)){const i=t.indexOf(am[0]),c=i>0?fix(t.slice(t.lastIndexOf('\n',i-1)+1,i).replace(/\[[^\]]*\]/g,' ')):'';if(ok(c)&&!/금액|완료|결제|지역사랑/.test(c)&&!LOCALPAY.test(c))return c}
 /* 제목 줄('네이버 현대카드 승인'·'체크승인'·'결제금액 …')은 다른 줄에 사용처가 없을 때만 */
 const L0=t.split('\n').map(x=>(LOCALPAY.test(t)?x.replace(/\[[^\]]*\]/g,' '):x).trim()).filter(Boolean),ttl=x=>/카드|체크|뱅크/.test(x)&&/승인|취소|결제/.test(x)||/^(?:결제|승인|이용|사용)\s*금액/.test(x),L=[...L0.filter(x=>!ttl(x)),...L0.filter(ttl)];for(const x0 of L){const x=cTrim(x0);if(ok(x)){const c=x.replace(/\s*[|·]\s*[^|·]*(카드|체크)\s*$/,'').trim();return ok(c)?c:x}}
 return t.replace(/[가-힣A-Za-z]*카드(?:\s*\d{3,4}(?![\d\/]))?(?![가-힣])/g,'').replace(/(결제|승인)\s*완료/g,'').replace(/승인취소|승인|취소/g,'').replace(/[가-힣*]{2,4}님/g,'').replace(/[가-힣A-Za-z]{1,2}\*[가-힣A-Za-z*]{0,3}/g,'').replace(/[\d,]+\s*원/g,'').replace(/\(?\s*(일시불|\d+\s*개월)\s*\)?/g,'').replace(/\d{1,2}\/\d{1,2}(\s+\d{1,2}:\d{2})?/g,'').replace(/자동납부|정기결제|총?누적|고객명|승인시각/g,'').replace(/\[\s*\]/g,'').replace(/\s+/g,' ').trim()}
/* 보이지 않는 글자(v10.53): RCS 알림 등에 섞인 폭 0 공백·방향 표시 글자 때문에 'KB국민카드'가 카드 이름으로 안 걸러지던 원인 → 먼저 지움 */
const unInv=t=>String(t||'').replace(/[\u00ad\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'');
/* 11.42 문자 형식·순서가 바뀌어도 읽기(사용자 2026-12-22): 날짜·시각 쓰는 법을 '12/21 14:23' 하나로 맞추고,
   금액은 '승인금액:'처럼 이름 붙은 것 → 누적·잔액·한도 같은 금액이 아닌 첫 'N원' 순서로 찾음 */
const C_MD=(m,d)=>+m>=1&&+m<=12&&+d>=1&&+d<=31;
function cnorm(s){return s
 .replace(/\(\s*[월화수목금토일]\s*\)/g,' ')
 .replace(/(?<!\d)(?:20)?\d{2}\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})\s*일?(?![\d,])/g,(a,m,d)=>C_MD(m,d)?' '+(+m)+'/'+(+d)+' ':a)
 .replace(/(?<!\d)(\d{1,2})\s*월\s*(\d{1,2})\s*일/g,(a,m,d)=>C_MD(m,d)?(+m)+'/'+(+d):a)
 .replace(/(?<![\d,.\/\-])(\d{1,2})[.\-](\d{1,2})(?=\s+\d{1,2}:\d{2})/g,(a,m,d)=>C_MD(m,d)?(+m)+'/'+(+d):a)
 .replace(/(?<!\d)(오전|오후)\s*(\d{1,2}):(\d{2})/g,(a,ap,h,mi)=>(ap==='오후'&&+h<12?+h+12:ap==='오전'&&+h===12?0:+h)+':'+mi)
 .replace(/(?<!\d)(\d{1,2})\s*시\s*(\d{1,2})\s*분/g,(a,h,mi)=>+h<24&&+mi<60?h+':'+String(mi).padStart(2,'0'):a)
 .replace(/(?<!\d)(\d{1,2}:\d{2}):\d{2}(?!\d)/g,'$1')
 .replace(/(\d{1,2}\/\d{1,2})(\d{1,2}:\d{2})/g,'$1 $2')
 /* 13.4 현대백화점 앱 알림 '월/일,시:분,본인,지점,매장'(쉼표로 이음) → 같은 결제의 문자와 똑같은 줄 모양으로(그래야 한 건) */
 .replace(/(\d{1,2}\/\d{1,2}),\s*(\d{1,2}:\d{2}),\s*(본인|가족)([^,\n]*),([^\n]*)/g,(a,d,h,w,x,r)=>d+' '+h+'('+w+x+')\n'+r.replace(',','\n'))}
const C_NOTAMT=/(누적|잔액|한도|잔여|보유|남은|충전(?!소)|포인트|적립|할인|캐시백|인센티브|이용\s*가능|사용\s*가능|총)[^\n\d]{0,6}$/;
function cardAmt(s){
 /* 11.58 취소 문자: 원래 결제금액이 같이 적혀 있어도 '취소금액 N' · 'N원 취소' · '취소 N원'(둘 다면 작은 쪽)을 먼저 */
 if(/취소/.test(s)){const lb=s.match(/취소\s*(?:요청\s*)?금액\s*[:：]?\s*([\d,]+)\s*원?/);if(lb&&+lb[1].replace(/,/g,'')>0)return lb;
  const C=[/([\d,]+)\s*원[ \t]*(?:승인)?취소/,/취소[ \t]*[:：]?[ \t]*([\d,]+)\s*원/].map(q=>s.match(q)).filter(m=>m&&+m[1].replace(/,/g,'')>0&&!C_NOTAMT.test(s.slice(Math.max(0,m.index-12),m.index))).sort((a,b)=>a[1].replace(/,/g,'')-b[1].replace(/,/g,''));if(C.length)return C[0]}
 {const re=/([가-힣]{0,4})\s*금액\s*[:：]?\s*([\d,]{1,})\s*원?/g;let m;while((m=re.exec(s))){if(/누적|총|잔여|잔액|한도|할인|가능|결제예정|보유|남은|충전|적립|백$|인트$|티브$/.test(m[1])||!(+m[2].replace(/,/g,'')>0))continue;const a=[m[0],m[2]];a.index=m.index;return a}}
 const re=/([\d,]{3,})\s*원/g;let m,first=null;while((m=re.exec(s))){if(!first)first=m;if(!C_NOTAMT.test(s.slice(Math.max(0,m.index-12),m.index)))return m}return first}
/* 11.58 '부분취소'·'부분 승인취소'·'이용건' 글자는 '취소'로 맞춘 뒤 읽고, 부분취소인지는 part로 남김 */
/* 11.83 토스 앱 알림 'N원 결제 완료 / 결제수단 ・ 가게(토스)'(사용자 2026-12-28): 결제수단이 은행이면 bk:true = 통장에서 바로 나간 지출(카드 결제에 안 넣음),
   카드면 bk:false = 카드사 알림이 따로 오므로 자동 입력에서 버림. 토스뱅크 카드는 카드사 알림이 이것뿐이라 null(예전처럼 읽음) */
function tossOf(t){const s=unInv(t).replace(/\r/g,''),m=s.match(/(?:^|\n|\/|완료|취소)[ \t]*([^\n\/・·•ㆍ･]{2,20}?)[ \t]*[・·•ㆍ･][ \t]*([^\n]+)/);
 if(!m||!/\(\s*토스\s*\)/.test(m[2])&&!(/^\s*[\d,]+\s*원\s*결제\s*(?:완료|취소)/.test(s)&&/[・･]/.test(m[0])))return null;
 const w=m[1],card=/카드|체크/.test(w),bk=!card&&/(?:은행|뱅크|금고|신협|수협|농협|우체국|증권)$/.test(w);if(!card&&!bk||card&&/토스\s*뱅크/.test(w))return null;
 return{bk,shop:m[2].replace(/\s*\(\s*토스\s*\).*$/,'').replace(/\s*보너스\s*포인트.*$/,'').trim()}}
const isBk=x=>{const q=x&&x.raw&&tossOf(x.raw);return!!q&&q.bk};
/* 12.7 체크카드(사용자 2026-12-30): 통장에서 바로 나가므로 t.dc=true, card:false(카드사 cn은 남김) → 쓴 달에 사용·결제 둘 다. 카드사 이름·승인 글자에 붙은 '체크'만 봄(가게 이름 '체크인…', '신용/체크' 안내는 아님) */
cfgVar('C_DC',()=>new RegExp('(?<!신용\\s*[\\/·,]\\s*)(?:체크\\s*카드(?!\\s*(?:발급|신청|혜택|이벤트))|체크\\s*(?:승인|취소|결제|사용|이용)|(?:'+CNM+')\\s*(?:BC|비씨)?\\s*체크(?![가-힣])|체크\\s*\\(?\\d{4})'));
const dcOf=t=>!!t&&!LOCALPAY.test(t)&&C_DC.test(unInv(t));
const noCr=r=>!!(r.bk||r.dc);// 신용카드가 아니라 통장에서 바로 나간 결제
const C_PART=/(?:승인\s*)?(?:부분|일부)\s*(?:승인\s*|매출\s*)?취소/;
/* 알림의 월·일 → 날짜: 가장 가까운 지난 날(하루 앞까지는 인정 — 12.8 시계가 조금 늦은 기기에 12/31 밤 '1/1' 알림이 와도 새해로). 11.91 없는 날짜(13/45)는 비워 두고(받은 날로 넣음) 2/29는 가장 가까운 지난 윤년 */
const mdDt=(m,d)=>{m=+m;d=+d;const ok=y=>{const x=new Date(y,m-1,d);return x.getMonth()===m-1&&x.getDate()===d};if(!ok(2024))return'';const now=new Date();let y=now.getFullYear()+1;while(new Date(y,m-1,d)-now>864e5||!ok(y))y--;return y+'-'+P(m)+'-'+P(d)};
function parseCard(t){const s0=cnorm(unInv(t).replace(/\r/g,'').trim());if(!s0)return null;const part=C_PART.test(s0),s=part?s0.replace(new RegExp(C_PART.source,'g'),' 취소 ').replace(/[ \t]*이용\s*건(?![가-힣])/g,' '):s0;
 const am=cardAmt(s);if(!am)return null;
 const inst=(s.match(/(일시불|\d+\s*개월)/)||[])[1]||'';
 const tm=s.match(/(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{2})/),tm2=tm?null:s.match(/(?<![\d:])([01]?\d|2[0-3]):([0-5]\d)(?![\d:])/);
 const cd=s.match(new RegExp('('+CNM+')\\s*(?:체크)?\\s*카드\\s*(\\d{4})?'))||s.match(new RegExp('('+CNM+')\\s*(?:체크)?\\s*\\(?(\\d{4})\\)?\\s*(?=승인|취소|결제)'))||s.match(new RegExp('('+CNM+')\\s*\\((\\d{4})\\)'))||s.match(new RegExp('('+CNM+')\\s*체크'));
 const cum=(s.match(/누적\s*([\d,]+)\s*원/)||[])[1];
 const ts=tossOf(t);let shop=ts&&ts.shop||cardShop(s,am);
 shop=shop.replace(/[\s\-(]*(자동납부|정기결제)\)?$/,'').trim()||shop;
 let date='';{const t2=tm||s.match(/(?:^|[\s(])(\d{1,2})\/(\d{1,2})(?![\d\/])/);if(t2)date=mdDt(t2[1],t2[2])}
 shop=shopClean(shop);return{amt:Math.round(+am[1].replace(/,/g,'')),inst,date,time:tm?P(+tm[3])+':'+tm[4]:tm2?P(+tm2[1])+':'+tm2[2]:'',shop,card:cd&&!(ts&&ts.bk)?cd[1]+'카드'+(cd[2]?' '+cd[2]:''):'',...(ts&&ts.bk?{bk:true}:dcOf(t)?{dc:true}:{}),cum:cum?Math.round(+cum.replace(/,/g,'')):0,cancel:/취소/.test(s),part}}
/* 11.59 해외결제(외화) 문자: 원화 금액이 없으면 {frn:'USD 12.99', shop, date, time, card, cancel} — 환율을 모르니 금액은 직접 넣게 함. 원화 금액이 같이 있으면 null(예전처럼 자동 입력) */
const CURN={'US$':'USD','$':'USD','달러':'USD','¥':'JPY','엔':'JPY','€':'EUR','유로':'EUR','£':'GBP','위안':'CNY','RMB':'CNY','HK$':'HKD'};
const C_CUR='US\\$|HK\\$|\\$|¥|€|£|(?<![A-Za-z])(?:USD|JPY|EUR|GBP|CNY|RMB|HKD|TWD|THB|VND|SGD|AUD|CAD|PHP|IDR|MYR|CHF|NZD)';
const C_FA=new RegExp('('+C_CUR+')\\s*(\\d[\\d,]*(?:\\.\\d+)?)'),C_FB=new RegExp('(\\d[\\d,]*(?:\\.\\d+)?)\\s*('+C_CUR+'|달러|엔|유로|위안)(?![가-힣A-Za-z])');
function frnOf(t){const s=unInv(t).replace(/\r/g,'');if(!/승인|결제|사용|이용|취소/.test(s))return null;
 const a=s.match(C_FA),b=a?null:s.match(C_FB),m=a||b;if(!m)return null;
 if(/\d\s*원/.test(s.replace(/(누적|잔액|한도|잔여|수수료|총)[^\n\d]{0,8}[\d,]+\s*원/g,'')))return null;
 const c=(a?m[1]:m[2]).trim(),n=(a?m[2]:m[1]).replace(/,/g,'');if(!(+n>0))return null;
 const r=parseCard((s.slice(0,m.index)+' 777원 '+s.slice(m.index+m[0].length).replace(/^\s*\([A-Z]{2,3}\)/,'')).replace(/해외\s*(?=승인|결제|사용|이용|취소)/g,''));if(!r)return null;
 return{frn:(CURN[c]||c)+' '+n,shop:r.shop&&!CARDNM.test(r.shop)?r.shop:'(사용처 미확인)',date:r.date,time:r.time,card:r.card,cancel:r.cancel}}
function frnFill(q){setLt('out');$('#cdk').checked=true;$('#a').value='';$('#sp').value=q.shop;if(q.date)$('#s').value=q.date;const c=guessCat(q.shop);if(c)setC(c);$('#m').value='해외결제 '+q.frn;setHb(1);{const k=coKey(q.card);if(k)tcnFill(k)}
 toast(q.cancel?'해외결제 취소 문자예요. 원래 내역을 찾아 지워 주세요.':'해외결제 '+q.frn+'이에요. 카드 앱에 나온 원화 금액을 넣고 저장하세요.');$('#a').focus()}
/* v10.8 카드 할부: 총액을 n개월로 나눠 매달 같은 날짜로 1건씩(첫 달에 남는 원 단위). hb={g:묶음id,i,n,t:총액,d:원래 날짜} */
const hbN=inst=>{const m=String(inst||'').match(/(\d+)\s*개월/),n=m?+m[1]:1;return n>=2&&n<=36?n:1};
function hbSplit(doc,n,base){const t=doc.amt,each=Math.floor(t/n),L=[];for(let i=0;i<n;i++)L.push([base+'h'+(i+1),{...doc,amt:each+(i===0?t-each*n:0),date:step(doc.date,i,'month',1),hb:{g:base,i:i+1,n,t,d:doc.date},memo:[doc.memo,(i+1)+'/'+n+'회 할부'].filter(Boolean).join(' · ')}]);return L}
const hbOf=id=>{const h=D[id]&&D[id].hb;return h?by('t').filter(k=>D[k].hb&&D[k].hb.g===h.g):[]};
function hbVis(){const w=$('#hbw');if(!w)return;w.classList.toggle('hide',!!edId||lt!=='out'||!$('#cdk').checked||$('#dck').checked);{const c=$('#tcw');if(c)c.classList.toggle('hide',lt!=='out'||!$('#cdk').checked);const o=$('#tcn').options[0];if(o)o.textContent='카드사 모름'+($('#dck').checked?'':' (첫 카드 항목에 합산)')}hbInfo();pkDraw()}
/* 카드 거래의 카드사(t.cn, v10.12~): 가계부에 있는 카드 항목의 카드사만 보여 줌 */
function tcnFill(v){const S=$('#tcn');S.innerHTML='';const o=mk('option','','카드사 모름 (첫 카드 항목에 합산)');o.value='';S.appendChild(o);const ks=[...new Set(by('f').filter(i=>D[i].g==='card').map(i=>itCo(D[i])).filter(Boolean))];if(v&&!ks.includes(v))ks.push(v);ks.forEach(k=>{const x=mk('option','',coNm(k));x.value=k;S.appendChild(x)});S.value=v||''}
function hbInfo(){const n=+$('#hbn').value||1,a=Math.round(+$('#a').value)||0;$('#hbi').textContent=n>1?'총액을 '+n+'개월로 나눠 이 날짜부터 매달 1건씩 넣어요'+(a?' (월 약 '+won(Math.floor(a/n))+')':'')+'. 카드 결제금액도 달마다 나뉘어 잡혀요.':''}
function setHb(n){const S=$('#hbn');if(![...S.options].some(o=>+o.value===n)){const o=mk('option','',n+'개월');o.value=n;S.appendChild(o)}S.value=String(n);hbVis()}
const splitMsgs=t=>t.split(new RegExp('(?=\\[Web발신\\])|(?=\\[국외발신\\])|(?=(?:'+CNM+')\\s*(?:체크)?\\s*카드\\s*\\d{4})|(?=(?:^|\\n)[ \\t]*\\[[^\\]\\n]{1,14}(?:카드|페이)\\s*\\])')).map(x=>x.trim()).filter(x=>/\d\s*원/.test(x));
/* 매번 분류를 확인할 사용처(종합 쇼핑몰·간편결제·대형마트): 고른 분류를 학습하지 않음 (v10.0) */
const ASK_DEF=['쿠팡','네이버','NAVER','카카오페이','토스','11번가','G마켓','지마켓','옥션','SSG','신세계몰','위메프','티몬','인터파크','롯데ON','롯데온','알리익스프레스','AliExpress','테무','TEMU','컬리','이니시스','KCP','이마트','홈플러스','롯데마트','코스트코','트레이더스','다이소'];
const askList=()=>{const a=(D['zCfg']||{}).ask;return Array.isArray(a)?a:ASK_DEF};
/* 결제대행사(PG) 이름으로 오는 문자(11.39): 목록에 '토스'가 있으면 '비바리퍼블리카'·'토스페이먼츠'도 같은 곳으로 봄 */
const ASK_ALIAS={'토스':['비바리퍼블리카','토스페이먼츠'],'네이버':['네이버파이낸셜','네이버페이'],'카카오페이':['카카오페이먼츠'],'이니시스':['KG이니시스','케이지이니시스']};
/* 11.49 '이삭토스트' 속 '토스'처럼 다른 이름에 우연히 들어간 글자는 매번 확인으로 보지 않음 */
const ASK_NOT=/토스[트터]|하이마트|이마트24|쿠팡이츠|쿠팡플레이|굿네이버스|브로컬리/g;
const askHit=shop=>{const u=String(shop||'').toUpperCase();if(!u)return null;const s=u.replace(ASK_NOT,'#');for(const w of askList()){if(!w)continue;const own=!ASK_DEF.includes(w);/* 직접 추가한 이름은 늘 확인 */
 if([w,...(ASK_ALIAS[w]||[])].some(x=>(own?u:s).includes(String(x).toUpperCase())))return{own}}return null};
/* 이름만으로 업종이 뻔하면 그 분류, 아니면 ''. 쇼핑몰·마트 이름이 섞여 있어도 '스타벅스 이마트점'(가게가 앞), '홈플러스 주유소'(끝), '네이버페이 이삭토스트'(결제대행+가게)는 뻔한 것으로 봄 */
const PGNM=/^\s*(?:네이버페이|네이버파이낸셜|카카오페이|카카오페이먼츠|토스페이|토스페이먼츠|비바리퍼블리카|(?:KG|케이지)?이니시스|(?:NHN\s*)?KCP)[\s_\-*()/:·]+(?=\S)/i;
function clearCat(shop){const n=String(shop||'').replace(PGNM,'');let r=null;for(const[re,c]of CAT_RULES){const m=n.match(re);if(m){r={c,i:m.index};break}}
 const h=askHit(n);if(h&&h.own)return'';const am=n.match(AMB);if(!h&&!am)return r?r.c:'';
 if(/주유소$/.test(n))return'교통·차량';if(/약국$/.test(n))return'의료';if(/(푸드코트|스타벅스)$/.test(n))return'식비';
 return am&&r&&r.i<am.index&&['식비','가전·가구','여가·여행'].includes(r.c)?r.c:''}
const askShop=shop=>{const h=askHit(shop);return!!h&&(h.own||!clearCat(shop))};
cfgVar('CARDNM',()=>new RegExp('^\\s*(?:KB\\s*)?(?:'+CNM+')?\\s*(?:KB|BC|비씨)?\\s*(?:체크\\s*)?카드(?:\\s*\\d+)?\\s*$|^\\s*(?:'+CNM+')\\s*(?:체크|뱅크)(?:\\s*\\d+)?\\s*$|^\\s*(?:'+CNM1+')(?:\\s*\\d+)?\\s*$'));// 카드사 이름만 있는 사용처(문자 앞부분만 들어온 경우)
/* raw=숨긴 분류도 그대로(고정비와 업종 비교할 때) */
const guessCat=(shop,raw)=>{shop=unInv(shop).trim();if(!shop||CARDNM.test(shop)||CLBL.test(shop))return'';const r=shopRule(shop);if(r)return r;if(askShop(shop))return'';let c='';const mp=shopMap()[shop];if(mp&&mp.type==='out'&&mp.cat!=='미분류')c=mp.cat;c=c||clearCat(shop);return raw?c:catOn(c)};
/* 여러 건 붙여넣기. 11.76부터 자동 입력(handleInbox)과 같은 규칙: 카드사·할부·청주페이·원문을 남기고, 고정비 결제는 새 지출 대신 결제 확인, 취소 문자는 짝이 되는 결제에 반영
   줄: {amt,shop,date,cat,raw,r:읽은 결과,lp,n:할부 개월,k:'in' 새 지출 | 'fx' 고정비 확인 | 'cx' 취소} */
let pbRows=[];
const pbShop=s=>s&&!CARDNM.test(s)?s:'(사용처 미확인)';
function pbFx(h,r,date,text){const o=D[h.o.id],lp=LOCALPAY.test(text||''),c=lp||noCr(r)||h.o.pc?'':txItem({cn:coKey(r.card),raw:text},cardsIn(h.ym));
 persist(h.o.id,{...o,cf:{...(o.cf||{}),[h.ym]:{...ptKeep(h.o.id,h.ym),d:date,a:r.amt,s:pbShop(r.shop),...(c?{c}:{}),...cfTm(r)}}});return'✓ '+fxNm(h.o.id)+' '+won(r.amt)+' 결제 확인 · 새 지출로는 안 넣었어요.'}
const pbDup=x=>{const cx=(D['zCfg']||{}).cx||[];if(x.r.time&&cx.includes(okKey(x.date,x.amt,pbShop(x.shop),x.r.time)))return'이미 취소된 결제';
 return by('t').some(k=>{const t=D[k];return t.type==='out'&&oAmt(t)===x.amt&&(t.hb?t.hb.d:t.date)===x.date&&((t.shop||'')===x.shop||twShop(t.shop,x.shop))&&(!!t.hb||twSame(t,x.raw))})?'이미 있는 내역':''};
/* 취소 문자의 짝 찾기: {ids 지울 거래 | part 부분취소할 거래 | cf 지울 결제 확인, tx 보여 줄 글} */
function cxFind(x){const{r,raw,date,amt}=x,shop=pbShop(x.shop),near=d=>Math.abs(dd(d,date))<=10;if(((D['zCfg']||{}).cx||[]).includes(cxKey({...r,date},shop)))return{done:1,tx:'이미 반영한 취소'};
 if(r.part){const c=cxCand({...r,date},raw).same;return c.length===1?{part:c[0],tx:D[c[0]].shop+' 결제에서 '+won(amt)+' 빼기'}:null}
 const O=by('t').filter(k=>D[k].type==='out'&&(D[k].shop||'')===shop),h=cxOne(O.filter(k=>D[k].hb&&hbT0(D[k])===amt&&near(D[k].hb.d)),k=>D[k].hb.d,date,raw),g=h||cxOne(O.filter(k=>!D[k].hb&&D[k].amt===amt&&near(D[k].date)),k=>D[k].date,date,raw);
 if(g==='?')return null;if(g){const K=h?hbOf(g):[g];return{ids:K,tx:(D[g].hb?D[g].hb.d:D[g].date).slice(5).replace('-','/')+' 결제'+(K.length>1?' '+K.length+'건':'')+' 지우기'}}
 const c=cfUndo(amt,shop,date);return c?{cf:c,tx:fxNm(c[0])+' 결제 확인 지우기'}:null}
function cxDo(x){const f=x.pick&&D[x.pick]?{part:x.pick}:cxFind(x);if(!f)return false;if(f.done)return true;const mark=[cxKey({...x.r,date:x.date},pbShop(x.shop))];
 if(f.part){const ks=hbOf(f.part).length?hbOf(f.part).sort((a,b)=>D[a].hb.i-D[b].hb.i):[f.part],x0=D[f.part],left=(x0.hb?x0.hb.t:x0.amt)-x.amt,n=ks.length,e=Math.floor(left/n);if(left<0)return false;if(!left)mark.push(...okOf(x0));
  ks.forEach((k,i)=>persist(k,left?{...D[k],amt:e+(i?0:left-e*n),...(D[k].hb?{hb:{...D[k].hb,t:left}}:{}),rf:[...(D[k].rf||[]),{a:x.amt,d:x.date,r:x.raw.slice(0,300)}]}:null))}
 else if(f.ids){mark.push(...okOf(D[f.ids[0]]));f.ids.forEach(k=>persist(k,null))}
 else{const o={...D[f.cf[0]],cf:{...D[f.cf[0]].cf}};delete o.cf[f.cf[1]];persist(f.cf[0],o)}
 cxMark({set:(q,v,o)=>q.set(v,o).catch(()=>{})},...mark);return true}
/* 11.90 여러 건을 한꺼번에 붙여넣은 글 나누기. KB 통장 알림('출금 N원' 제목 줄 + '… 잔액-N' 줄)과 토스 알림('N원 결제 완료' + '은행 ・ 가게')은 카드 문자처럼 머리말이 없어 먼저 따로 떼어 냄 */
function pbSplit(t){const Q=[],R=[];let bk=null;const end=()=>{if(bk)Q.push(bk.join('\n'));bk=null},card=()=>{if(R.length)Q.push(...splitMsgs(R.join('\n')));R.length=0},A=unInv(t).replace(/\r/g,'').split('\n');
 A.forEach((l,i)=>{const mk0=/발신\]|^\s*\[[^\]]{1,14}(?:카드|페이)\s*\]/.test(l),ti=/^\s*(?:입금|출금)\s*[\d,]+\s*원/.test(l),bd=/입금|출금|이체/.test(l)&&/잔액/.test(l)&&!/승인|취소|충전|\[[^\]]*페이\s*\]/.test(l),ts=/^\s*[\d,]+\s*원\s*결제\s*(?:완료|취소)/.test(l)&&/[・·•ㆍ･]/.test(A[i+1]||'');
  if(ts){end();card();R.push(l);return}if(mk0)end();if(ti||bd&&!bk){end();card();bk=[]}
  if(!bk){R.push(l);return}bk.push(l);if(/잔액/.test(l))end()});end();card();return Q}
/* 11.90 붙여넣은 통장 알림 한 건 → 확인 줄. 판단은 자동 수신과 같은 wdPlan·incPick */
const isBkMsg=t=>!/승인|취소|체크/.test(t)&&!LOCALPAY.test(t)&&(!parseBill(t)||WELF.test(t)&&!isWdr(t))&&(isWdr(t)||!!parseDep(t));
const pbWd=p=>p.k==='ins'?insUpd(p.w,p.date,p.h):p.k==='bk'?[[p.h.o.id,p.h.ym,bkCf(p.h,p.h.o,p.date)]]:[];
const pbPut=U=>U.forEach(([id,ym,v])=>persist(id,{...D[id],cf:{...(D[id].cf||{}),[ym]:v}}));
const wdTx=p=>p.k==='card'?coNm(p.cw.co)+' 카드값 출금':p.k==='ins'?insWMsg(p.w,p.h):bkMsg(p.h,p.h.o);
function readBatch(segs,day){day=day||TD();const L=[],no={np:0,fr:0,bad:0,ts:0,wn:0,wd:0},why=[],S0=new Map();
 segs.forEach(t=>{if(wdrNo(t)){no.wn++;return}
  if(isBkMsg(t)){if(isWdr(t)){const p=wdPlan(t,day);if(p.k==='drop'){no.wd++;return}if(p.k==='why'){why.push(p.why);return}
    // 같은 금액 출금 2건이 서로 다른 고정비로 보이게, 미리 볼 때만 앞 줄을 확인한 것으로 두었다가 되돌림
    pbWd(p).forEach(([id,ym,v])=>{if(!S0.has(id))S0.set(id,D[id]);cfPut(id,ym,v)});L.push({k:p.k==='ask'?'wq':'wd',p,raw:t,date:p.date||(p.cw&&p.cw.date)||day,on:p.k!=='dup'});return}
   const dp=parseDep(t);dp.date=dp.date||day;const r=incPick(dp,t);L.push({k:'dep',dp,r,raw:t,amt:dp.amt,date:dp.date,cat:r?r.c:'',dup:depDup(dp,dp.date)||D[txId(dp.date,dp.amt,'in|'+(dp.from||''))]?'이미 있는 입금':''});return}
  if(noPay(t)||adHard(t)||adSoft(t)){no.np++;return}{const q=tossOf(t);if(q&&!q.bk){no.ts++;return}}if(frnOf(t)){no.fr++;return}
  const bl=parseBill(t);if(bl){L.push({k:'bill',bl,raw:t,on:true});return}const r=parseCard(t);if(!r){no.bad++;return}
  r.date=r.date||day;L.push({r,raw:t,amt:r.amt,shop:r.shop,date:r.date,lp:LOCALPAY.test(t),n:hbN(r.inst),cat:guessCat(r.shop),k:r.cancel?'cx':'in'})});
 S0.forEach((o,id)=>{D[id]=o});
 const T=L.filter(x=>x.k==='in'||x.k==='cx');
 // 11.89 같은 알림이 한 번에 두 번 붙으면 뒤엣것은 체크를 풀어 둠(시각·누적이 다르면 다른 결제 — 자동 수신과 같은 기준)
 T.forEach((x,i)=>{if(T.slice(0,i).some(y=>!y.dup&&(y.k==='cx')===(x.k==='cx')&&y.amt===x.amt&&y.date===x.date&&(y.shop===x.shop||twShop(y.shop,x.shop))&&twSame(y,x.raw)))x.dup='위와 같은 알림'});
 {const I=L.filter(x=>x.k==='dep');I.forEach((x,i)=>{if(!x.dup&&I.slice(0,i).some(y=>y.amt===x.amt&&y.date===x.date&&y.dp.from===x.dp.from))x.dup='위와 같은 입금'})}
 // 붙여넣은 글 안에서 결제하고 취소까지 한 것은 둘 다 뺌(가계부에 이미 있는 결제는 아래에서 지움)
 let net=0;T.filter(x=>x.k==='cx'&&!x.r.part&&!x.dup).forEach(c=>{const p=L.find(x=>x.k==='in'&&!x.dup&&x.amt===c.amt&&x.shop===c.shop&&x.date<=c.date&&!pbDup(x));if(p){L.splice(L.indexOf(p),1);L.splice(L.indexOf(c),1);net++}});
 const nt=[net?'결제하고 취소한 '+net+'건은 뺐어요':'',no.np?'결제가 아닌 문자 '+no.np+'건은 뺐어요':'',no.wd?'고정비가 아닌 통장 출금 '+no.wd+'건은 뺐어요':'',no.wn?'출금이 안 된 알림 '+no.wn+'건은 뺐어요':'',no.ts?'토스로 낸 카드 결제 '+no.ts+'건은 뺐어요(카드사 알림으로 넣어요)':'',no.fr?'해외결제 '+no.fr+'건은 한 건씩 붙여넣어 주세요':'',no.bad?'읽지 못한 문자 '+no.bad+'건':'',...why].filter(Boolean).join(' · ');
 if(!L.length){toast(nt||'금액을 찾지 못했어요.');return}
 // 11.90 같이 붙여넣은 결제의 부분취소: 결제를 먼저 저장한 뒤 그 결제에서 뺌(saveBatch가 취소를 맨 뒤에 함)
 const inPart=x=>{const M=x.r.part?L.filter(y=>y.k==='in'&&!y.dup&&y.date<=x.date&&y.amt>=x.amt&&cxSame(y.shop,x.shop)):[];return M.length===1?{wait:1,tx:'같이 붙여넣은 '+won(M[0].amt)+' 결제에서 '+won(x.amt)+' 빼기'}:null};
 L.forEach(x=>{if(x.k==='cx')x.f=cxFind(x)||inPart(x);else if(x.k==='in'){x.dup=x.dup||pbDup(x);const h=!x.dup&&fxHit(x.r,pbShop(x.shop),x.date,x.lp);if(h&&h.dup)x.dup='이미 결제 확인된 고정비';else if(h&&!h.ask){x.k='fx';x.fx=fxNm(h.o.id)}}
  if(x.on==null)x.on=x.k==='cx'?!!(x.f&&!x.f.done&&!x.dup):x.k==='dep'?!!x.r&&!x.dup:!x.dup});
 renderBatch(L,nt);toast(L.length+'건을 인식했어요. 확인하고 저장하세요.')}
function pbEnd(){pbRows=[];$('#pbl').innerHTML='';inbDone();closeSheet()}
function renderBatch(rows,note){const B=$('#pbl');B.innerHTML='';pbRows=rows;if(note)B.appendChild(mk('div','sinf',note));
 rows.forEach(r=>{if(r.k==='wq'){const w=wdRow(r.raw,r.date,()=>{pbRows=pbRows.filter(x=>x!==r);if(pbRows.length)w.remove();else pbEnd()});B.appendChild(w);return}
  const el=mk('div','tx2'),ck=mk('input'),in0=r.k==='in',inc=r.k==='dep',sh=mk(in0?'input':'span'),sc=mk('select');
  ck.type='checkbox';ck.checked=r.on;ck.onchange=()=>{r.on=ck.checked};
  if(in0||inc){if(in0){sh.value=r.shop;sh.oninput=()=>{r.shop=sh.value}}else sh.textContent='입금 · '+(r.dp.from||'보낸 사람 모름');{const o=mk('option','','분류 선택');o.value='';fillC(sc,inc?'in':'out');sc.prepend(o)}setC(r.cat,sc,inc?'in':'out');sc.onchange=()=>{r.cat=sc.value;r.tc=1}}
  else if(r.k==='wd')sh.textContent=r.p.k==='dup'?'이미 확인된 출금':wdTx(r.p);
  else if(r.k==='bill')sh.textContent=(coNm(r.bl.co)||'카드')+' '+mmOf(r.bl.ym)+'월 결제예정 금액';
  else{sh.textContent=(r.k==='cx'?'↩️ 취소 · ':'')+pbShop(r.shop);if(r.k==='cx'&&!r.f&&!r.pick)ck.disabled=true}
  el.append(ck,sh);if(in0||inc)el.appendChild(sc);
  /* 11.90 짝을 하나로 못 정한 취소는 어느 결제인지 고르게 함(위쪽 '카드 취소 문자' 알림과 같음) */
  if(r.k==='cx'&&!r.f&&!r.dup){const C=cxCand({...r.r,date:r.date},r.raw).all.slice(0,15);if(C.length){const o0=mk('option','','결제 고르기');o0.value='';sc.appendChild(o0);C.forEach(k=>{const x=D[k],o=mk('option','',(x.hb?x.hb.d:x.date).slice(5).replace('-','/')+' '+(x.shop||catX(x))+' '+won(x.hb?x.hb.t:x.amt));o.value=k;sc.appendChild(o)});sc.value=r.pick||'';sc.onchange=()=>{r.pick=sc.value;ck.disabled=!r.pick;ck.checked=r.on=!!r.pick};el.appendChild(sc);r.can=1}}
  const d=r.date?r.date.slice(5).replace('-','/'):'';
  el.appendChild(mk('small','',(r.k==='wd'?[d,won((r.p.w||r.p.cw||(r.p.h&&r.p.h.w)||parseWdr(r.raw)||{}).amt||0),'통장 출금',r.p.k==='dup'?'체크 해제됨':'']:r.k==='bill'?[won(r.bl.amt)]:inc?[d,won(r.amt),'수입',r.dup?r.dup+'이라 체크 해제됨':r.r?'':'정한 보낸 사람이 아니에요. 넣으려면 분류를 고르고 체크하세요']:
   [d,(r.k==='cx'?'−':'')+won(r.amt),r.lp?LPN:r.r.bk?'통장 결제':r.r.dc?dcNm(coKey(r.r.card)):coNm(coKey(r.r.card)),r.n>1?r.n+'개월 할부':'',r.k==='fx'?'📌 '+r.fx+' 결제 확인으로':'',r.k==='cx'?(r.f?r.f.tx:r.can?'어느 결제를 취소했는지 골라 주세요':'짝이 되는 결제를 못 찾았어요. 가계부에서 직접 고쳐 주세요'):'',r.dup?r.dup+'이라 체크 해제됨':'']).filter(Boolean).join(' · ')));B.appendChild(el)});
 if(rows.some(r=>r.k!=='wq')){const sv=mk('button','pri','선택한 내역 모두 저장');sv.style.marginTop='10px';sv.onclick=saveBatch;B.appendChild(sv)}}
function saveBatch(){const need=r=>r.k==='in'||r.k==='dep',W=pbRows.filter(r=>r.k==='wq'),on=pbRows.filter(r=>r.on&&r.k!=='wq'),ok=on.filter(r=>!need(r)||r.cat),miss=on.length-ok.length;if(!ok.length){toast(miss?'분류를 고른 내역이 없어요.':'고른 내역이 없어요.');return}
 const C=ok.filter(r=>r.k==='cx');if(C.length)delBackup();let n=0,fx=0,cx=0,had=0,inc=0,t=Date.now().toString(36);const left=[...pbRows.filter(r=>r.on&&r.k!=='wq'&&!ok.includes(r)),...W],er=[];
 ok.forEach((r,i)=>{if(r.k==='cx')return;
  if(r.k==='bill'){const o=applyBill(r.bl);if(o.why){er.push('결제예정 문자: '+o.why);left.push(r)}else fx++;return}
  if(r.k==='wd'){const p=wdPlan(r.raw,r.date);if(p.k==='card'){const o=applyWd(p.cw);if(o.why){er.push(o.why);left.push(r)}else if(o.dup)had++;else fx++}else if(p.k==='dup')had++;else if(p.k==='ask'){left.push({...r,k:'wq'})}else{const U=pbWd(p);pbPut(U);fx+=U.length}return}
  if(r.k==='dep'){const o=depDoc(r.dp,r.cat,r.r&&r.r.ask&&!r.tc,r.r&&r.r.to);if(r.tc||!r.r)delete o.ic;let id=txId(r.date,r.amt,'in|'+(r.dp.from||''));if(D[id])id+='_'+t+i;persist(id,o);inc++;return}
  if(r.k==='fx'){const h=fxHit(r.r,pbShop(r.shop),r.date,r.lp);if(h&&!h.ask&&!h.dup){pbFx(h,r.r,r.date,r.raw);fx++;return}if(h&&h.dup){had++;return}}
  const cn=coKey(r.r.card),doc={type:'out',amt:r.amt,cat:r.cat||'미분류',date:r.date,memo:'',shop:r.shop.trim(),card:!r.lp&&!noCr(r.r),...(r.lp?{lp:true}:{...(r.r.dc?{dc:true}:{}),...(cn?{cn}:{})}),pv:APP_VERSION,raw:r.raw.slice(0,400)},id='t'+t+i;
  if(r.n>1&&!doc.dc)hbSplit(doc,r.n,id).forEach(([k,v])=>persist(k,v));else persist(id,doc);n++});
 C.forEach(r=>{if(cxDo(r))cx++;else{if(!(r.f&&r.f.wait&&left.some(y=>y.k==='in'))){r.f=null;r.pick='';r.on=false}left.push(r)}});
 toast([n?n+'건을 저장했어요.':'',inc?'수입 '+inc+'건을 저장했어요.':'',fx?'고정비·카드값 확인 '+fx+'건.':'',had?'이미 확인된 '+had+'건은 그대로 뒀어요.':'',cx?'취소 '+cx+'건 반영.':'',miss?'분류가 비어 있는 '+miss+'건은 남겨 뒀어요.':'',W.length?'어느 고정비인지 고를 것이 남았어요.':'',...er].filter(Boolean).join(' '));
 if(left.length)renderBatch(left);else pbEnd()}
// 11.89 붙여넣은 통장 출금이 어느 고정비인지 분명하지 않으면 위쪽 알림(rWdrAl)과 같은 줄로 고르게 함
function pbAsk(t,date){$('#pbl').replaceChildren(wdRow(t,date,pbEnd));toast('어느 고정비인지 골라 주세요.')}
/* 붙여넣은 글이 카드값 출금·결제예정이면 반영하고 그 카드 항목을 보여 줌 */
function pbCard(o,ym){if(o.why)return;inbDone();closeSheet();lvw='s';lmo=prs(ym+'-01');setView('led');setTimeout(()=>openSheet('fx',o.id),60)}
/* 통장 알림 한 건 */
function pbBank(t,day){if(!isWdr(t)){const dp=parseDep(t),r=incPick(dp,t);setPk('in');$('#a').value=dp.amt;$('#sp').value=dp.from;if(dp.date)$('#s').value=dp.date;setC(r?r.c:'기타');if(r&&(r.to||r.c==='아동수당')){ttoDraw(r.to||toDef(r.c));if(!hhT)hhSet(hhDef());hhVis()}if(r&&r.c==='기타'&&isWelf(dp)&&!hhT){hhT=true;hhSet('1');hhVis()}toast(r?'입금 알림이에요. 수입으로 채웠어요 · 확인 후 저장하세요.':'정한 보낸 사람이 아니에요. 수입이면 분류를 골라 저장하세요.');return}
 const p=wdPlan(t,day);if(p.k==='card'){const o=applyWd(p.cw);toast(wdMsg(o));pbCard(o,p.cw.date.slice(0,7));return}
 if(p.k==='ask'){pbAsk(t,p.date);return}if(p.k==='why'){toast(p.why);return}if(p.k==='dup'){toast('이미 확인된 출금이에요.');inbDone();return}
 if(p.k!=='drop'){pbPut(pbWd(p));toast(wdTx(p));pbEnd();return}
 /* 고정비가 아닌 출금(개인 이체 등): 자동 수신은 넣지 않음 → 직접 붙여넣은 것이니 '현금' 칸만 채워 두고 저장은 사용자가 */
 const w=parseWdr(t);if(!w){toast('통장 출금 알림인데 금액을 읽지 못했어요.');return}setPk('cash');$('#a').value=w.amt;$('#sp').value=wdNm(t,w.amt);$('#s').value=w.date||day;$('#m').value='';toast('고정비가 아닌 통장 출금이에요. 쓴 돈이면 확인하고 저장하세요 (카드 지출로는 안 넣어요).')}
$('#prs').onclick=()=>{const t=$('#pt').value,day=$('#s').value||TD();$('#pbl').innerHTML='';
 {const S=pbSplit(t);if(S.length>1){readBatch(S,inbPend?day:'');return}}
 if(wdrNo(t)){toast(WDRNO);return}if(isBkMsg(t)){pbBank(t,day);return}
 {const q=noPay(t);if(q){toast(q==='x'?NPMSG:q.replace(/^광고·안내 문자 같아요 \((.+)\)$/,'$1 · 지출로 넣지 않았어요'));return}}
 {const q=tossOf(t);if(q&&!q.bk){toast('토스로 낸 카드 결제는 카드사 알림으로 넣어요. 토스 알림은 넣지 않았어요.');return}}
 {const bl=parseBill(t);if(bl){const o=applyBill(bl);toast(billMsg(o,bl));pbCard(o,bl.ym);return}}{const q=frnOf(t);if(q){frnFill(q);return}}
 const r=parseCard(t),lp=LOCALPAY.test(t);if(!r){toast('금액을 찾지 못했어요. 문자 내용을 다시 확인해 주세요.');return}
 /* 11.76 고정비의 결제 알림이면 자동 입력처럼 새 지출 대신 그 고정비에 결제 확인 */
 if(!r.cancel){const d=r.date||day,h=fxHit(r,pbShop(r.shop),d,lp);if(h&&(h.dup||!h.ask)){toast(h.dup?'이미 결제 확인된 고정비예요. 새로 넣지 않았어요.':pbFx(h,r,d,t));pbEnd();return}}
 if(r.part){const c=cxCand({...r,date:r.date||day},t).same;if(c.length===1){const ms=cxMsg(D[c[0]],r.amt);cxApply(c[0],{...r,date:r.date||day},pbShop(r.shop),t,[]).then(o=>{toast(o==='ok'?ms:o==='dup'?'이미 반영한 취소예요.':'그 결제가 바뀌었어요. 다시 해 주세요.');if(o!=='no')pbEnd()}).catch(e=>toast('저장 실패: '+(e.code||e.message)));return}}
 /* 11.90 취소 문자는 지출 칸에 채우지 않고 원래 결제를 찾아 지움. 토스 통장 결제는 카드도 현금도 아니라서 확인 줄로 저장 */
 if(r.cancel||r.bk){readBatch([t],day);return}
 setPk('card');$('#cdk').checked=!lp;$('#lpk').checked=lp;$('#a').value=r.amt;$('#sp').value=r.shop;if(r.date)$('#s').value=r.date;const cat=guessCat(r.shop);if(cat)setC(cat);$('#m').value='';$('#dck').checked=!lp&&!!r.dc;setHb(hbN(r.inst));{const k=coKey(r.card);if(k)tcnFill(k)}
 toast(cat?'인식했어요. 분류: '+catNm(cat)+' · 확인 후 저장하세요.':askShop(r.shop)?'쇼핑몰 결제예요. 분류를 직접 골라 주세요.':'인식했어요. 분류를 직접 골라 주세요.')};
/* fixed items */
const vxList=ym=>memo('vx'+ym,()=>by('m').filter(i=>D[i].ym===ym&&!(D[i].mv&&D[D[i].mv])).map(i=>({id:i,...D[i],nm:fxNm(i)})).sort((a,b)=>a.d-b.d)).slice();// 11.50 고정비로 옮긴 관리비(mv=고정비 id)는 숨김(기록은 그대로, 그 고정비를 지우면 다시 보임)
const curV=(it,ym)=>{let v=null;(it.h||[]).forEach(x=>{if(x.f<=ym)v=x});return v};
/* v10.30 보험 고정비에 피보험자 표시 → 10.94 사람 이름을 앞으로(사용자 2026-12-18: '아빠 · 실비보험'). 고정비·별도 항목 who(입력창 '누구 것') 우선, 없으면 연결된 보험의 피보험자 — 화면만 */
function fxWho(i){const f=D[i]||{};if(f.who)return f.who;const g=D[f.gs||f.gs0];return g&&g.cat==='보험'?whoOf(g):''}
/* 13.3 가계부에서는 '선택약정'을 '통신비'로만(사용자 2027-01-02: 선택약정이란 말은 만기 일정에만 필요). 보이는 이름만 바꾸고 저장된 이름은 그대로 */
const AGR=/[(\[]?\s*선택\s*약정\s*(?:할인)?\s*(?:만료|만기)?\s*[)\]]?/g;
const agNm=n=>{if(!/선택\s*약정/.test(n))return n;const r=n.replace(AGR,' ').replace(/\s+/g,' ').replace(/^[\s·,\-/]+|[\s·,\-/]+$/g,'');return/통신(?:비|요금)|요금/.test(r)?r:r.startsWith('(')?'통신비 '+r:(r+' 통신비').trim()};
function fxNm(i){const f=D[i]||{},n=agNm(f.nm||''),w=fxWho(i);const m=whoNm(w);return w&&!n.startsWith(w)&&!n.startsWith(m)?m+' · '+n:n}
let fwv='';/* 입력창 '누구 것' 고른 값 */
function fwDraw(){const P=$('#fwp');P.innerHTML='';WHO.filter(n=>WHOV.includes(n)||n===fwv).forEach(n=>{const b=mk('button',fwv===n?'on':'',whoNm(n));b.type='button';b.onclick=()=>{fwv=fwv===n?'':n;fwDraw()};P.appendChild(b)})}
/* v10.31 '확정 고정비'와 '기타 고정 항목'을 '고정비' 하나로 — 카드 아닌 건 모두 같은 묶음(저장값 g는 그대로) */
/* 10.92 '카드로 내는 고정비'(pcd): 납부 방법이 카드이거나 이번 달 카드 결제 알림으로 확인된 고정비 → 따로 묶어 보여 줌(금액 계산은 그대로) */
/* 11.24 청주페이로 내는 고정비(학원비 등)도 같은 묶음(사용자 2026-12-20). 12.9 묶음 이름은 '고정비 (카드·청주페이)' · '고정비 (계좌이체)' */
const fxGk=(it,ym)=>it.g==='card'?'card':ym&&(pcAt(it,ym)||lpOf(it,ym))?'pcd':'ins';
// 결제 확인(10.65): 청주페이 학원비처럼 고정비·별도 항목과 금액이 같은 결제 알림은 새 지출로 안 넣고 그 항목에 cf[YYYY-MM]=결제일만 남김
const cfOf=(id,ym)=>!!(D[id]&&D[id].cf&&D[id].cf[ym]);
// 10.92 결제 확인 값: 옛날은 날짜 글자, 지금은 {d:날짜,a:실제 금액,s:사용처,c:카드 항목 id(신용카드로 냈으면 → 그 카드 청구에 포함)}
const cfV=(id,ym)=>{const v=D[id]&&D[id].cf&&D[id].cf[ym];return !v?null:typeof v==='string'?{d:v}:v};
const pcAt=(it,m)=>{const v=cfV(it.id,m);if(v&&v.dc)return'';/* 12.7 체크카드로 낸 달은 다음 달 카드값이 아님 */const p=pcOf(it,m);if(p)return p;return v&&v.c&&D[v.c]&&D[v.c].g==='card'?v.c:''};
/* 11.24 직접 결제 확인(사용자 2026-12-20: 무통장입금처럼 알림으로 못 알아보는 것도 내가 확인했으면 ✓) — cf[ym]={d,a,s:'직접 확인',m:1} */
function cfMan(id,ym){const o=D[id];if(!o)return;const v=o.ym?{a:o.a}:curV(o,ym),a=v?v.a:0;persist(id,{...o,cf:{...(o.cf||{}),[ym]:{d:TD(),a,s:'직접 확인',m:1}}});cfFill(id,ym);toast('✓ '+mmOf(ym)+'월 결제 확인을 넣었어요.')}
/* 11.63 포인트로 낸 달(사용자 2026-12-24: 네이버멤버십은 네이버포인트가 있으면 포인트부터 빠져 카드에 안 잡힘) — 납부 방법은 카드 그대로, 그 달만 cf[ym]={a:카드로 나간 나머지(전부면 0),pt:포인트,s:PTS,m:1,ok:1}.
   11.65(사용자: 포인트는 현금성 자산) 포인트 몫(ptAmt)은 현금처럼 그 달 사용·결제 둘 다에 넣고, 카드 몫(cfAmt=a)만 다음 달 카드 결제로. 일부만 포인트면 나중에 온 카드 알림(금액이 a와 같을 때)이 여기에 합쳐짐(ptWait, fxHit) → s가 사용처로 바뀜 */
const PTS='포인트 사용';
const ptWait=c=>!!(c&&c.pt>0&&c.a>0&&c.s===PTS);
const ptKeep=(id,ym)=>{const c=cfV(id,ym);return ptWait(c)?{pt:c.pt,ok:1}:{}};
const ptAmt=(id,ym)=>(cfV(id,ym)||{}).pt||0;
const ptAll=c=>!!(c&&c.pt>0&&!c.a);
const ptTx=c=>'포인트로 '+(c.a?won(c.pt)+' + 카드 '+won(c.a):'냄 · '+won(c.pt));
// 카드로 내는 고정비만. 그 달에 없는 항목(연간 결제를 다음 달 가계부에서 연 것)은 지난달 것으로
function ptYm(id,ym){if(!id||id[0]!=='f'||!D[id]||D[id].g==='card'||D[id].va)return'';return[ym,prevYm(ym)].find((m,i)=>{const x=fxList(m).find(o=>o.it.id===id);return x&&(!i||!fxList(ym).some(o=>o.it.id===id))&&x.v.a>0&&pcAt(x.it,m)})||''}
// 카드 알림으로 이미 확인된 달은 카드 금액은 그대로 두고 모자란 만큼을 포인트로
const ptCard=c=>!!(c&&!c.m&&c.a>0);
function ptSet(id,ym,p){const o=D[id],v=o&&curV(o,ym);if(!v)return;const c=cfV(id,ym);persist(id,{...o,cf:{...(o.cf||{}),[ym]:ptCard(c)?{...c,pt:v.a-c.a,ok:1}:{d:c&&c.d||TD(),a:v.a-p,pt:p,s:PTS,m:1,ok:1}}});toast('✓ '+mmOf(ym)+'월 '+fxNm(id)+' · '+ptTx(cfV(id,ym)))}
function ptClear(id,ym){const o={...D[id],cf:{...D[id].cf}},c=cfV(id,ym);if(ptCard(c)){const n={...c};delete n.pt;delete n.ok;o.cf[ym]=n}else delete o.cf[ym];persist(id,o);toast('포인트 표시를 지웠어요.')}
function ptFill(W,id,ym0,ym){const c=cfV(id,ym),v=curV(D[id],ym),btn=(t,fn,E)=>{const b=mk('button','slnk',t);b.type='button';b.onclick=fn;(E||W).appendChild(b)},re=()=>cfFill(id,ym0);
 if(!(c&&c.pt)){if(!ptCard(c)||c.a<v.a)btn('Ⓟ '+mmOf(ym)+'월 포인트로 냄',()=>{ptSet(id,ym,v.a);re()});return}
 W.append(mk('span','','✓ '+mmOf(ym)+'월 '+ptTx(c)+' '));
 if(!ptCard(c))btn(c.a?'포인트 금액 고치기':'일부만 포인트',()=>{if(W.querySelector('.ptin'))return;const F=mk('div','sinp ptin'),I=mk('input');I.type='text';I.inputMode='numeric';I.placeholder='쓴 포인트';I.setAttribute('aria-label','쓴 포인트');if(c.a)I.value=fm(c.pt);I.oninput=()=>{const n=I.value.replace(/\D/g,'');I.value=n?fm(+n):''};F.appendChild(I);
  btn('저장',()=>{const p=+I.value.replace(/\D/g,'');if(!(p>0&&p<=v.a)){I.focus();toast('1원부터 '+won(v.a)+'까지 넣어 주세요.');return}ptSet(id,ym,p);re()},F);F.lastChild.className='';W.appendChild(F);I.focus()});
 btn('표시 지우기',()=>{ptClear(id,ym);re()})}
function cfFill(id,ym){const W=$('#cfi');W.innerHTML='';{const m=ptYm(id,ym);if(m&&(m!==ym||(cfV(id,m)||{}).pt)){ptFill(W,id,ym,m);return}}if(id&&id[0]==='m'&&D[id]&&!D[id].au&&VARX.test(D[id].nm||'')&&!vaHas(D[id].nm)){const b=mk('button','slnk','🏠 고정비로 옮기기 (말일 예상 → 낸 뒤 확정)');b.type='button';b.onclick=()=>vaMove(D[id].nm);W.appendChild(b)}const c=id&&ym&&cfV(id,ym);if(!c){if(id&&ym&&id[0]==='f'&&D[id]&&D[id].g!=='card'){/* 11.25 고정비만(사용자: 별도 항목은 변동이라 필요 없음) */const b=mk('button','slnk','✓ '+mmOf(ym)+'월 낸 것으로 표시');b.type='button';b.onclick=()=>cfMan(id,ym);W.appendChild(b);if(ptYm(id,ym))ptFill(W,id,ym,ym)}return}
 if(c.m){W.append(mk('span','','✓ '+mmOf(ym)+'월 직접 확인 · '+String(c.d||'').slice(5).replace('-','/')+' '));const b=mk('button','slnk','확인 지우기');b.type='button';b.onclick=()=>{const o={...D[id],cf:{...D[id].cf}};delete o.cf[ym];persist(id,o);cfFill(id,ym);toast('결제 확인을 지웠어요.')};W.appendChild(b);if(ptYm(id,ym))ptFill(W,id,ym,ym);return}
 W.append(mk('span','','✓ '+mmOf(ym)+'월 결제 확인 · '+String(c.d||'').slice(5).replace('-','/')+(c.a!=null?' '+won(c.a):'')+(c.c&&D[c.c]?' · '+D[c.c].nm+' 결제에 포함':'')+' — 이 알림은 새 지출로 안 넣었어요. '));
 const b=mk('button','slnk','확인 지우기');b.onclick=()=>{const o={...D[id],cf:{...D[id].cf}};delete o.cf[ym];persist(id,o);cfFill(id,ym);toast('결제 확인을 지웠어요.')};W.appendChild(b);if(ptYm(id,ym))ptFill(W,id,ym,ym)}
/* 11.50 금액이 매달 다른 고정비(관리비 등, 사용자 2026-12-22): f.va=true. 말일에 예상 금액으로 잡아 총액·달력에 넣고, 낸 뒤 입력창 '확정'으로 cf[ym]={d:낸 날,a:낸 금액,m:1} → '(예상)'이 없어지고 낸 날로 옮겨짐.
   예상 = f.ve[ym](그 달만 직접 고친 예상) > 작년 같은 달 실제 금액 + f.vp%(없으면 10), 만원 단위 올림 > 가까운 달 기준 > 기준 금액(h).
   작년 금액은 확정 cf → f.vh[ym](입력창 '지난 금액 넣기', 가계부 합계엔 안 들어감) → 옛 별도 항목(m, 같은 이름) 순 */
const VARX=/관리비/,vaPc=f=>f.vp!=null?f.vp:10;
function vaPast(f,ym){const c=(f.cf||{})[ym];if(c&&c.a!=null)return c.a;if((f.vh||{})[ym]!=null)return f.vh[ym];const M=by('m').filter(i=>D[i].ym===ym&&!D[i].au&&D[i].nm===f.nm);return M.length?M.reduce((s,i)=>s+(D[i].a||0),0):null}
// {a:예상 금액, b:기준이 된 달, o:그 달 실제 금액}
function vaEst(f,ym){if((f.ve||{})[ym]!=null)return{a:f.ve[ym],me:true};const up=(o,y)=>{let x=o;for(let i=0;i<y;i++)x=Math.round(x*(100+vaPc(f)))/100;return Math.ceil(Math.round(x)/1e4)*1e4};
 for(const k of [0,1,-1,2,-2])for(let y=1;y<=3;y++){const b=ymAdd(ym,k-12*y),o=vaPast(f,b);if(o>0)return{a:up(o,y),b,o,k,y}}
 for(let k=1;k<=12;k++){const b=ymAdd(ym,-k),o=vaPast(f,b);if(o>0)return{a:up(o,1),b,o,k:-k,y:0}}
 return{a:(curV(f,ym)||f.h[0]||{}).a||0}}
function vaRow(it,ym){const v=curV(it,ym),f=D[it.id];if(!it.va||!f)return{it,v};const c=cfV(it.id,ym);if(c&&c.a!=null)return{it,v:{...v,a:c.a,d:String(c.d||'').startsWith(ym)?+c.d.slice(8,10):v.d}};
 return{it:{...it,nm:it.nm+' (예상)'},v:{...v,a:vaEst(f,ym).a,es:true}}}
/* 입력창 칸(#vaw) */
const vaOn=()=>mod==='fx'&&$('#fg').value!=='card'&&$('#fva').checked;
function vaVis(){const on=vaOn();$('#vaw').classList.toggle('hide',!on);$('#cfi').classList.toggle('hide',on);if(mod==='fx')$('#aw').classList.toggle('hide',on||$('#fg').value==='card')}
function vaFill(e,ym){const f=e&&e.va?e:null,c=f&&f.cf&&f.cf[ym],m=mmOf(ym),E=f?vaEst(f,ym):null,ok=!!(c&&c.a!=null);
 $('#vai').textContent=!f?'저장하면 '+m+'월부터 말일에 예상 금액으로 잡혀요. 낸 뒤 눌러서 확정하세요.':ok?'✓ '+m+'월 확정 '+won(c.a):m+'월 예상 '+won(E.a);$('#vaj').textContent=!f||ok?'':E.me?'직접 정한 금액이에요.':E.b?E.b.replace('-','년 ').replace(/ 0/,' ')+'월 '+won(E.o)+' + '+vaPc(f)+'%'+(E.k?' (같은 달 기록이 없어 가까운 달로)':''):'지난 금액을 넣으면 자동으로 계산해요.';
 $('#vapl').textContent=m+'월 낸 금액(원)';$('#vaa').value=ok?c.a:'';$('#vad').value=ok&&c.d?c.d:TD().startsWith(ym)?TD():fxDay(ym,31);
 $('#vapr').classList.toggle('hide',!f);$('#vaok').classList.toggle('hide',!f||ok);$('#vaok').textContent='✓ '+m+'월 확정';$('#vano').classList.toggle('hide',!ok);
 $('#vap').value=f?vaPc(f):10;$('#vael').textContent=m+'월 예상 직접 정하기 (선택)';$('#vae').value=f&&(f.ve||{})[ym]!=null?f.ve[ym]:'';
 $('#vahd').classList.toggle('hide',!f);$('#vahd').open=false;$('#vah').value=f?Object.keys(f.vh||{}).sort().map(k=>k+' '+fm(f.vh[k])).join('\n'):''}
$('#fva').onchange=()=>{const e=edId&&D[edId],ym=ymd(lmo).slice(0,7);if(!$('#fva').checked&&e&&e.va)$('#a').value=vaEst(e,ym).a;if($('#fva').checked&&!edId&&!$('#fd').value)$('#fd').value=31;vaVis()};
$('#vaok').onclick=()=>{if(!(+$('#vaa').value>0)){$('#vaa').focus();toast('실제로 낸 금액을 넣어 주세요.');return}$('#sv').click()};
$('#vano').onclick=()=>{const ym=ymd(lmo).slice(0,7),o={...D[edId],cf:{...D[edId].cf}};delete o.cf[ym];persist(edId,o);vaFill(o,ym);toast('확정을 취소했어요. 다시 예상 금액으로 보여요.')};
// 지난 금액: 한 줄에 '연-월 금액'(낸 달 기준). 칸에 보이는 대로 저장. 못 읽는 줄이 있으면 저장하지 않음
function vaHist(t){const R={},bad=[];String(t||'').split('\n').map(s=>s.trim()).filter(Boolean).forEach(s=>{const m=s.match(/^(\d{4}|\d{2})\s*[-.\/년]\s*(\d{1,2})\s*월?[\s|:,]+([\d,]+)\s*원?$/),mo=m&&+m[2],a=m&&+m[3].replace(/,/g,'');if(!m||mo<1||mo>12||!(a>0))bad.push(s);else R[(m[1].length===2?'20':'')+m[1]+'-'+P(mo)]=a});return{R,bad}}
$('#vahb').onclick=()=>{const{R,bad}=vaHist($('#vah').value);if(bad.length){toast('못 읽은 줄: '+bad[0]+' (예: 2026-01 300,000)');return}const o={...D[edId],vh:R};if(!Object.keys(R).length)delete o.vh;persist(edId,o);vaFill(o,ymd(lmo).slice(0,7));toast('지난 금액 '+Object.keys(R).length+'달을 저장했어요. 예상 금액을 다시 계산했어요.')};
/* 별도 항목 관리비 → 고정비로 옮기기: 이번 달부터 말일. 지난 기록은 그대로, 이번 달부터 적어 둔 것은 숨기고(mv) 금액만 가져옴(날짜가 지났으면 확정, 아니면 그 달 예상) */
const vaHas=nm=>by('f').find(i=>D[i].nm===nm&&D[i].g!=='card'&&(!D[i].en||D[i].en>=TD().slice(0,7)));
function vaMove(nm){const t=TD().slice(0,7),id='f'+Date.now().toString(36)+'v',M=by('m').filter(i=>D[i].nm===nm&&!D[i].au).sort((a,b)=>D[a].ym<D[b].ym?-1:1),l=M.length?D[M[M.length-1]]:{},f={nm,st:t,en:'',h:[{f:t,d:31,a:l.a||0}],g:'ins',nm0:false,nt:'',va:true,vp:10};['kw','who','cat'].forEach(k=>{if(l[k])f[k]=l[k]});
 const N=M.filter(i=>D[i].ym>=t),S={};N.forEach(i=>{const x=D[i],s=S[x.ym]||(S[x.ym]={a:0,d:''}),d=fxDay(x.ym,x.d);s.a+=x.a||0;if(d>s.d)s.d=d});
 Object.entries(S).forEach(([ym,s])=>{if(!(s.a>0))return;if(s.d<=TD())f.cf={...(f.cf||{}),[ym]:{d:s.d,a:s.a,s:'직접 확인',m:1}};else f.ve={...(f.ve||{}),[ym]:s.a}});
 persist(id,f);N.forEach(i=>persist(i,{...D[i],mv:id}));closeSheet();lvw='s';lmo=prs(t+'-01');setView('led');openSheet('fx',id);$('#vahd').open=true;toast(nm+'를 고정비로 옮겼어요. 아래 \'지난 금액 넣기\'에 작년 금액을 넣어 주세요.')}
function rVaAl(){if(!loaded)return;const t=TD().slice(0,7),box=(ti,L)=>{const w=mk('div','alert');w.appendChild(mk('b','',ti));L.forEach(([tx,B])=>{const r=mk('div','arow');r.appendChild(mk('span','',tx));B.forEach(([n,fn])=>{const b=mk('button','',n);b.onclick=fn;r.appendChild(b)});w.appendChild(r)});$('#alerts').appendChild(w)};
 // 말일이 지나도 확정 안 한 달(지난달)
 const pm=prevYm(t),L=fxList(pm).filter(({it,v})=>v.es&&!pcRaw(it,pm));
 if(L.length)box('🏠 '+mmOf(pm)+'월에 낸 금액을 확정해 주세요',L.map(({it,v})=>[it.nm+' '+won(v.a),[['금액 넣기',()=>{lmo=prs(pm+'-01');openSheet('fx',it.id);setTimeout(()=>$('#vaa').focus(),80)}]]]));
 let no='';try{no=localStorage.getItem('vaNo')||''}catch(e){}if(no||view!=='led'||lvw!=='s'||by('f').some(i=>VARX.test(D[i].nm||'')))return;
 const x=by('m').filter(i=>VARX.test(D[i].nm||'')&&!D[i].au).sort((a,b)=>D[a].ym<D[b].ym?1:-1)[0],nm=x?D[x].nm:'관리비';
 box('🏠 관리비를 고정비로 옮길까요?',[['말일에 예상 금액으로 미리 잡고, 낸 뒤 확정해요.',[['옮기기',()=>vaMove(nm)],['닫기',()=>{try{localStorage.setItem('vaNo','1')}catch(e){}render()}]]]])}
/* 11.69 통장에서 저절로 빠지는 고정비(보험·대출·적금·통신·구독)는 납부일이 쉬는 날이면 다음 영업일로(사용자 2026-12-25). 카드·청주페이로 내는 것과 직접 보내는 것(관리비·학원비·용돈 등)은 납부일 그대로.
   저장된 납부일은 안 바꾸고 화면·계산용 v.d만 옮김(v.d0=원래 날, v.why·v.nx는 bday 참고). 통장 출금 알림으로 확인된 달(cf.b)은 실제로 빠진 날 */
const isBank=(k,f)=>['ins','ln','sv','tel','sub'].includes(k)||(k==='etc'&&fxCoK(f).length>0);
function bizDay(id,ym,d){const b=bday(ym,d),c=b.why&&cfV(id,ym);if(c&&c.b&&c.d){const r=+c.d.slice(8);if(!c.d.startsWith(ym))b.nx=c.d;else if(r===b.d0)return{d:r};else{b.d=r;delete b.nx}}return b}
function bizRow(o,ym){const{it,v}=o,b=bizDay(it.id,ym,v.d),f=b.why&&D[it.id];if(!f||f.g==='card'||pcRaw(it,ym)||lpOf(it,ym)||(f.va&&!v.es)||!isBank(fkOf(f),f))return o;return{it,v:{...v,...b,d:b.nx?v.d:b.d}}}
/* 입력창 납부일 칸 아래 한 줄: 보고 있는 달에 쉬는 날이라 옮겨지면 언제 빠지는지 */
function fdHint(){const k=mod==='fx'?$('#fkd').value:'',d=+$('#fd').value,ym=ymd(lmo).slice(0,7),e=edId&&D[edId]||{};let t='';
 if(k&&d>0&&(e.cy!=='y'||+ym.slice(5)===(e.pm||1)))t=k==='card'?bdTx(cDay(e,ym,d)):isBank(k,{...e,nm:$('#fn').value})&&!$('#fpc').value?bdTx(bizDay(edId,ym,d)):'';
 $('#fdh').textContent=t&&mmOf(ym)+'월은 '+t}
function fxList(ym){return memo('fx'+ym,()=>by('f').map(i=>({id:i,...D[i],nm:fxNm(i)})).filter(it=>ym>=it.st&&(!it.en||ym<=it.en||(it.g==='card'&&cTail(it,ym)))&&curV(it,ym)&&(it.cy!=='y'||+ym.slice(5)===(it.pm||1))).map(it=>bizRow(vaRow(it,ym),ym)).sort((a,b)=>a.v.d-b.v.d||(a.it.o||0)-(b.it.o||0)||(a.it.nm<b.it.nm?-1:1))).slice()}
const cardTx=ym=>by('t').filter(i=>{const x=D[i];return x.type==='out'&&x.card&&x.date&&x.date.startsWith(ym)});
/* v10.12~: 카드 사용 내역은 카드사별 카드 항목에 나눠 담음(cardsIn/txItem, js/cards.js). 결제는 미매입 이월(bm) 반영, 실제 청구액(직접 입력 p / 결제예정 문자 bl)이 있으면 그 금액에서 이 카드 자동납부 고정비를 뺀 만큼 */
// 10.93 결제 알림으로 확인된 달은 실제 금액(통신비처럼 매달 다른 것)으로 셈
const cfAmt=(it,v,ym)=>{const c=cfV(it.id,ym);return c&&c.a!=null?c.a:v.a};
// 11.40 카드로 내는 고정비는 사용월에 사용, 결제는 다음 달 카드 출금 때(달력과 같은 기준, 사용자 2026-12-20). 카드 줄엔 안 합치고 고정비 줄에 따로(명세서 비교 때만 합산 — expOf·cardPays)
const pcNow=(it,ym)=>{const c=pcAt(it,ym);return !!(c&&D[c]&&cAct(D[c],ymAdd(ym,1)))};
const pcPrev=(it,ym)=>{const pm=prevYm(ym),c=pcAt(it,pm);if(!c||!D[c]||!cAct(D[c],ym))return 0;const x=fxList(pm).find(o=>o.it.id===it.id);return x?cfAmt(x.it,x.v,pm):0};
const payOf=(it,v,ym)=>{/* 11.67 앞달 내역이 없는 달(2026-12)은 '내역 합계로' 마감을 무시하고 실제 청구액 */if(it.g!=='card')return(pcNow(it,ym)?0:cfAmt(it,v,ym))+ptAmt(it.id,ym)+pcPrev(it,ym);const b=billCmp(ym)&&((it.cl||{})[ym]||{}).k==='t'?null:billOf(it,ym),pm=prevYm(ym);return b?Math.max(0,b.a-pcSum(it.id,pm)):((it.u||{})[pm]||0)+cSum(it,pm,true)};
const useOf=(it,v,ym)=>it.g==='card'?(((it.u||{})[ym]||0)+cSum(it,ym,false)+clAdj(it,ym)):cfAmt(it,v,ym)+ptAmt(it.id,ym);
// 11.10 카드 줄을 누르면 그 카드 내역이 펼쳐짐(카드사 모름 포함). 줄마다 카드를 골라 옮김(t.cn, 할부는 묶음 전체). 카드 입력창은 펼친 안쪽 '카드 설정'
const unkO=new Set();
function unkList(r,ls,it,ym){const m=lbasis==='use'?ym:prevYm(ym),ids=cTx(it,m,lbasis!=='use').sort((a,b)=>D[a].date<D[b].date?-1:1),op=unkO.has(it.id),me=itCo(it);
 r.firstChild.textContent+=' '+(op?'▴':'▾');r.onclick=()=>{op?unkO.delete(it.id):unkO.add(it.id);render()};if(!op)return;
 const ks=[...new Set(cardsIn(m).map(i=>itCo(D[i])).filter(k=>k&&k!==me))];const W=mk('div','unk');
 if(!ids.length)W.appendChild(mk('div','unr','내역이 없어요.'));
 ids.forEach(i=>{const x=D[i],row=mk('div','unr');row.append(mk('span','',x.date.slice(5).replace('-','/')+' '+(x.shop||'')),mk('span','',won(x.amt||0)));row.onclick=()=>openSheet('led',i);
  if(ks.length){const S=mk('select','');const o=mk('option','',me?'옮기기':'카드 고르기');o.value='';S.appendChild(o);ks.forEach(k=>{const y=mk('option','',coNm(k));y.value=k;S.appendChild(y)});S.onclick=e=>e.stopPropagation();
   S.onchange=()=>{const k=S.value;if(!k)return;const g=x.hb&&x.hb.g;(g?by('t').filter(j=>D[j].hb&&D[j].hb.g===g):[i]).forEach(j=>persist(j,{...D[j],cn:k}));toast(coNm(k)+'로 옮겼어요.')};row.appendChild(S)}
  W.appendChild(row)});
 const e=mk('button','slnk','카드 설정');e.onclick=()=>openSheet('fx',it.id);W.appendChild(e);ls.appendChild(W)}
/* 11.24 청주페이(고정비 아닌 결제): 세부내역엔 사용처별 거래(t, card:false, lp:true, 분류 있음), 가계부 별도 관리 칸엔 그 달 합계 한 줄만(사용자 2026-12-20 — 카드처럼).
   11.23에 별도 항목(m, au:'lp')으로 들어간 것도 합계에 넣고 칸에선 숨김(세부내역엔 한 건씩). 청주페이로 낸 고정비(학원비)는 고정비 쪽이라 여기 안 들어감 */
const isLp=x=>!!x&&x.type==='out'&&!x.card&&(!!x.lp||LOCALPAY.test(x.raw||''));
const lpTx=ym=>by('t').filter(i=>{const x=D[i];return isLp(x)&&x.date&&x.date.startsWith(ym)});
const lpSum=ym=>lpTx(ym).reduce((s,i)=>s+(D[i].amt||0),0)+vxList(ym).filter(x=>x.au==='lp').reduce((s,x)=>s+(x.a||0),0);
// 11.28 가계부 '사용'에 안 잡히던 세부내역 지출을 보라색 칸 '그 밖의 지출' 한 줄로(그 전엔 세부내역에만 있어 두 화면 사용금액이 달랐음):
//  ① 카드 체크가 꺼진 지출(청주페이 아님) ② 카드 지출인데 이 달 가계부 카드 항목 어디에도 안 잡힌 것(카드 항목이 다음 달부터 시작하는 경우 등)
const cashTx=ym=>{const got=new Set();fxList(ym).forEach(({it})=>{if(it.g==='card')cTx(it,ym,false).forEach(i=>got.add(i))});
 return by('t').filter(i=>{const x=D[i];if(x.type==='in'||!x.date||!x.date.startsWith(ym))return false;return x.card?(x.type==='out'&&!got.has(i))||(x.type!=='out'):!isLp(x)})};
// 11.67 그중 카드 항목이 다음 달부터 시작하는 카드 지출은 다음 달 카드 결제에 들어가므로 이 달 '결제'에선 뺌(그 전엔 두 달에 두 번 셈)
const cLater=(i,ym)=>{const x=D[i];if(!x.card||x.type!=='out')return false;const c=txItem(x,cardsIn(ym));return !!c&&cPayS(D[c],ymAdd(ym,1))};
const dcNm=k=>coNm(k)?coNm(k).replace(/카드$/,'')+' 체크':'체크카드';
const cashNm=ym=>{const L=cashTx(ym),n=L.filter(i=>D[i].dc).length;return!n?'그 밖의 지출':n===L.length?'체크카드':'체크카드·그 밖의 지출'};
const cashSum=ym=>cashTx(ym).reduce((s,i)=>s+(D[i].amt||0),0);
function vxView(ym){const L=vxList(ym).filter(x=>x.au!=='lp'),a=lpSum(ym),ca=cashSum(ym),[y,m]=ym.split('-').map(Number);if(a)L.push({id:'lp:'+ym,lp:true,nm:LPN,a,d:dim(y,m-1)});if(ca)L.push({id:'cash:'+ym,cash:true,nm:cashNm(ym),a:ca,pl:cashTx(ym).filter(i=>cLater(i,ym)).reduce((s,i)=>s+(D[i].amt||0),0),d:dim(y,m-1)});return L}
const cashO=new Set();
function cashRow(ls,ym,x){const ids=cashTx(ym).sort((a,b)=>D[a].date<D[b].date?-1:1),op=cashO.has(ym),r=mk('div','tli');
 r.append(mk('span','',cashNm(ym)+' · '+ids.length+'건 '+(op?'▴':'▾')),mk('span','',lbasis!=='use'&&x.pl===x.a?mmOf(ymAdd(ym,1))+'월 결제':won(x.a-(lbasis!=='use'?x.pl:0))));r.onclick=()=>{op?cashO.delete(ym):cashO.add(ym);render()};ls.appendChild(r);if(!op)return;
 const W=mk('div','unk');ids.forEach(i=>{const t=D[i],q=mk('div','unr');q.append(mk('span','',t.date.slice(5).replace('-','/')+' '+(t.shop||'')+' · '+(t.card?(coNm(txCo(t))||'카드')+(cLater(i,ym)?' ('+mmOf(ymAdd(ym,1))+'월 결제)':' (이 달 카드 항목 없음)'):t.dc?dcNm(txCo(t)):isBk(t)?'통장 결제':'카드 체크 꺼짐')),mk('span','',won(t.amt||0)));q.onclick=()=>openSheet('led',i);W.appendChild(q)});ls.appendChild(W)}
const lpO=new Set();
function lpRow(ls,ym,x){const ids=lpTx(ym).sort((a,b)=>D[a].date<D[b].date?-1:1),au=vxList(ym).filter(o=>o.au==='lp'),n=ids.length+au.length,op=lpO.has(ym),r=mk('div','tli');
 r.append(mk('span','',LPN+' 합계 · '+n+'건 '+(op?'▴':'▾')),mk('span','',won(x.a)));r.onclick=()=>{op?lpO.delete(ym):lpO.add(ym);render()};ls.appendChild(r);if(!op)return;
 const W=mk('div','unk');ids.forEach(i=>{const t=D[i],q=mk('div','unr');q.append(mk('span','',t.date.slice(5).replace('-','/')+' '+(t.shop||'')+' · '+catNm(t.cat||'미분류')),mk('span','',won(t.amt||0)));q.onclick=()=>openSheet('led',i);W.appendChild(q)});
 au.forEach(o=>{const q=mk('div','unr');q.append(mk('span','',mmOf(ym)+'/'+o.d+' '+(o.shop||o.nm)),mk('span','',won(o.a)));q.onclick=()=>openSheet('vx',o.id);W.appendChild(q)});ls.appendChild(W)}
/* 11.36 2026-12까지는 오늘 전 날짜면 확인된 것처럼 진하게(사용자: 지난 건 시험 못 함, 화면만 — 저장 안 함) */
const tstPast=(ym,d)=>ym<'2027-01'&&fxDay(ym,d)<TD();
/* 11.84 → 11.96 보고 있는 기준(사용·결제)으로 그 달 금액이 없는 카드는 한 줄로 접음(사용자 2026-12-30: 0원이면 굳이 보이지 말 것). 내역·명세서·출금이 있으면 보임 */
let czOn=false;
const cardIdle=({it,v},ym)=>{const f=D[it.id]||it,use=lbasis==='use';return !amtOf(it,v,ym)&&!cTx(it,use?ym:prevYm(ym),!use).length&&(use||!((billOf(f,ym)||{}).a>0))};
/* 13.3 결제 보기에서 지난달에 쓴 카드 고정비 줄의 'N월분' 이름표(사용자 2027-01-01 시안 B). 이번 달 몫(청주페이·포인트)도 섞인 줄은 'N월분 포함'. 누르면 지난달 '사용' 보기로 옮겨 가 그 줄이 반짝임(가입현황 연동 표시와 같게, 사용자 2027-01-01) */
const pmTag=(id,ym,mix)=>{const pm=prevYm(ym),e=mk('i','pmt',mmOf(pm)+'월분'+(mix?' 포함':'')+' ›'),go=ev=>{ev.stopPropagation();ev.preventDefault();lbasis='use';lmo=prs(pm+'-01');goTo('fx',id)};e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label',mmOf(pm)+'월 사용 내역에서 보기');e.onclick=go;e.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' ')go(ev)};return e},cShort=s=>String(s||'카드').replace(/(.)카드$/,'$1');/* 이름표까지 한 줄에 들어가게 카드 이름 끝 '카드'는 뺌 */
function rFxTiles(c,ym){const T=$('#ft');T.innerHTML='';const grid=mk('div','gt');
 [['card',lbasis==='use'?'카드 · '+mmOf(ym)+'월 사용분 ('+mmOf(ymAdd(ym,1))+'월 결제)':'카드 · '+mmOf(prevYm(ym))+'월 사용 → '+mmOf(ym)+'월 결제','#2563EB'],['pcd','고정비 (카드·'+LPN+')','#0891B2'],['ins','고정비 (계좌이체)','#D97706']].forEach(([g,nm,col])=>{const L0=c.L.filter(x=>fxGk(x.it,ym)===g&&!(g==='card'&&lbasis==='use'&&!cActS(x.it,ym))),Z=g==='card'?L0.filter(x=>cardIdle(x,ym)):[],L=Z.length?L0.filter(x=>!Z.includes(x)):L0,EX=g==='pcd'&&lbasis!=='use'?(c.EX||[]):[];if(!L0.length&&!EX.length)return;
  const t=tile(col);t.classList.add('big');t.appendChild(mk('div','tl',nm));t.appendChild(mk('div','tbig',won(L.reduce((s,x)=>s+amtOf(x.it,x.v,ym),0)+EX.reduce((s,x)=>s+x.a,0))));
  // 11.9 카드 칸 설명 줄은 빼고 간단히(사용자: 지저분함). 고정비 칸만 건수
  if(g!=='card')t.appendChild(mk('small','',(L.length+EX.length)+'건'));
  const ls=mk('div','tls'),row=({it,v})=>{const r=mk('div','tli');r.dataset.fid=it.id;const pa=g!=='card'&&lbasis!=='use'?pcPrev(it,ym):0,nmS=mk('span','',(v.d>=31?'말일':v.d+'일')+' '+(g==='card'&&!itCo(it)?'카드사 모름':it.nm)+(g==='pcd'&&!ptAll(cfV(it.id,ym))?' · '+(pcAt(it,ym)?(pa?cShort(D[pcAt(it,ym)].nm):D[pcAt(it,ym)].nm||'카드'):LPN):'')+(it.cy==='y'?' · 연간':'')+(ptAmt(it.id,ym)?' · '+(ptAll(cfV(it.id,ym))?'포인트':'포인트 '+won(ptAmt(it.id,ym))+' + 카드 '+won(cfV(it.id,ym).a)):''));if(pa>0)nmS.append(' ',pmTag(it.id,ym,payOf(it,v,ym)!==pa));r.append(nmS,mk('span','',g==='pcd'&&lbasis!=='use'&&!amtOf(it,v,ym)&&pcNow(it,ym)?mmOf(ymAdd(ym,1))+'월 결제':won(amtOf(it,v,ym))));/* 11.35 ✓ 대신 글씨 색(사용자: 체크 표시가 지저분) — 확인 전 연한 글씨, 확인되면 진하게 */if(!(g==='card'&&lbasis==='use')&&(v.es||!(cfOf(it.id,ym)||(g==='card'&&(D[it.id].wd||{})[ym])||tstPast(ym,v.d))))r.classList.add('wait');r.onclick=()=>openSheet('fx',it.id);ls.appendChild(r);if(g==='card')unkList(r,ls,it,ym)};L.forEach(row);EX.forEach(({it,a})=>{const r=mk('div','tli');const n=mk('span','',it.nm+' · '+cShort((D[pcAt(it,prevYm(ym))]||{}).nm));n.append(' ',pmTag(it.id,ym));r.append(n,mk('span','',won(a)));r.onclick=()=>openSheet('fx',it.id);ls.appendChild(r)});
  if(Z.length){const r=mk('div','tli wait');r.append(mk('span','',(lbasis==='use'?'사용 안 한 카드 ':'결제 없는 카드 ')+Z.length+'장 '+(czOn?'▴':'▾')),mk('span','',czOn?'접기':'보기'));r.setAttribute('aria-expanded',czOn);r.onclick=()=>{czOn=!czOn;render()};ls.appendChild(r);/* 11.97 누른 줄은 제자리, 카드는 그 아래로(사용자 2026-12-30) */if(czOn)Z.forEach(row)}
  t.appendChild(ls);grid.appendChild(t)});
 const t2=tile('#7C3AED');t2.classList.add('big');t2.appendChild(mk('div','tl','현금 · '+LPN+' (별도 관리)'));t2.appendChild(mk('div','tbig',won(c.vt-(lbasis==='use'?0:c.pl))));
 const ls2=mk('div','tls');c.VL.forEach(x=>{if(x.lp){lpRow(ls2,ym,x);return}if(x.cash){cashRow(ls2,ym,x);return}const r=mk('div','tli');r.append(mk('span','',(x.d>=31?'말일':x.d+'일')+' '+x.nm),mk('span','',won(x.a)));/* 별도 관리(관리비·현금·청주페이)는 이미 나간 돈 → 늘 진하게(사용자) */r.onclick=()=>openSheet('vx',x.id);ls2.appendChild(r)});
 const ab=mk('button','','+ 추가');ab.onclick=()=>openSheet('vx');t2.append(ls2,ab);grid.appendChild(t2);
 {const L=inList(ym),t3=tile('#16A34A');t3.classList.add('big');t3.appendChild(mk('div','tl','들어온 돈 (수입)'));{const o=inSum(ym);t3.appendChild(mk('div','tbig','+'+won(o.tot)));t3.appendChild(mk('small','',inBrk(o)+(o.own?' · 별도 '+won(o.own):'')))}
  const ls3=mk('div','tls');L.forEach(x=>{const r=mk('div','tli');r.append(mk('span','',inLbl(x)+(inKind(x)==='own'?' · 별도':'')),mk('span','','+'+won(x.amt)));if(inKind(x)==='own')r.classList.add('own');r.onclick=()=>detOpen(x);ls3.appendChild(r)});if(!L.length)ls3.appendChild(mk('div','tli','이번 달 들어온 돈이 없어요.'));
  const ab3=mk('button','','+ 수입 추가');ab3.onclick=inAdd;t3.append(ls3,ab3);grid.appendChild(t3)}
 T.appendChild(grid)}
const mmOf=ym=>+ym.split('-')[1];
/* v10.69 가계부 맨 위 '이번 달 수입' 줄: 수입(임금만/임금+기타) 크게, 임금·기타 따로, 별도수입은 합계 밖 */
/* v10.77 가계부 위 금액은 결제·사용·수입 세 칸 한 줄, 자세한 내용(전월 대비·임금/기타·설명)은 '전월 대비 ▾' 줄을 눌러 펼침(이 기기에 기억 lhd) */
let lhdo=(()=>{try{return localStorage.getItem('lhd')==='1'}catch(e){return false}})();
/* v10.82 세부내역·자녀통장 위 파란 카드도 가계부·자금 흐름처럼 세 칸 + 한 줄(높이·모양 통일) */
function hbGen(T,note){$('#lhb').classList.add('hide');const G=$('#lhg3');G.innerHTML='';
 T.forEach(t=>{const b=mk('button','hb'+(t.on?' on':'')+(t.cls?' '+t.cls:'')),v=mk('b');v.append((t.v<0?'−':'')+won(Math.abs(t.v)).replace(/원$/,''),mk('i','','원'));b.append(t.l&&t.l.nodeType?t.l:mk('small','',t.l),v);if(t.go)b.onclick=t.go;else b.style.cursor='default';G.appendChild(b)});
 $('#lhgn').textContent=note||'';$('#lhg').classList.remove('hide')}
/* 11.54 수입 칸 '임금 ● +기타' 동그라미 스위치(사용자: 글자만으론 버튼인 줄 모름) — 칸을 누를 때마다 좌우로 바뀜. incMv = 방금 눌러서 바뀐 때만 미끄러지게 */
let incMv=false;
function incTg(el){const a=incv!=='w';el.classList.add('inct');el.replaceChildren(mk('span',a?'':'on','임금'),mk('i','k'+(a?' r':'')+(incMv?' mv':'')),mk('span',a?'on':'','+기타'));return el}
const hbW=(q,v)=>$(q).replaceChildren(won(v).replace(/원$/,''),mk('i','','원'));
function lhdT(){if(lvw==='y')return;lhdo=!lhdo;try{localStorage.setItem('lhd',lhdo?'1':'0')}catch(e){}render()}
function rHin(ym){const o=inSum(ym),E=$('#lin');E.innerHTML='';incTg($('#hbil'));hbW('#hbim',incT(o));$('#lhd').classList.toggle('hide',!lhdo);
 E.appendChild(mk('small','',mmOf(ym)+'월 수입 · '+inBrk(o)+(o.own?' · 별도수입 '+won(o.own):'')))}
/* v10.79 수입 칸은 누를 때마다 임금 ↔ 임금+기타 (사용자 요청: 펼치지 말고 바로 바꾸기) */
const hbInc=()=>setIncv(incv==='w'?'a':'w');
/* 고정비 납부 방법(v10.11~): f.pc = 카드 고정 항목 id → 결제금액 달력에서 다음 달 그 카드 납입일에 합산 */
const cardFx=()=>by('f').filter(i=>D[i].g==='card').sort((a,b)=>(D[a].en&&D[a].en<TD().slice(0,7))-(D[b].en&&D[b].en<TD().slice(0,7))||(a<b?-1:1));
const cAct=(c,m)=>cPayS(c,m)&&curV(c,m);
/* 11.24 납부 방법도 달마다(사용자 2026-12-20: 학원비를 나중에 카드로 낼 수도) — f.ph=[{f:'YYYY-MM',pc}] 바꾼 달부터, 없으면 f.pc. f.pc는 늘 가장 새 값 */
const pcRaw=(it,ym)=>{if(!it)return'';if(ym&&Array.isArray(it.ph)&&it.ph.length){let p=null;it.ph.forEach(x=>{if(x.f<=ym)p=x});return p?p.pc||'':it.ph[0].pc||''}return it.pc||''};
const pcOf=(it,ym)=>{const p=pcRaw(it,ym);return it.g!=='card'&&p&&D[p]&&D[p].g==='card'?p:''};
/* 11.23 납부 방법 '청주페이'(f.pc='lp', 사용자 2026-12-20: 계좌이체·카드·청주페이만 정하면 알아서 결제 확인). 카드가 아니라서 pcOf는 ''. 예전 항목은 비고에 '청주페이'가 있으면 청주페이로 봄(저장 안 함) */
const lpOf=(it,ym)=>{if(!it||pcOf(it,ym))return false;const p=pcRaw(it,ym);return p==='lp'||(!p&&!(it.ph||[]).length&&(/지역사랑/.test(it.nt||'')||LOCALPAY.test(it.nt||'')))};
function pcFill(e,ym){const S=$('#fpc');S.innerHTML='';const o=mk('option','','계좌이체·통장 (그 달에 바로 나감)');o.value='';S.appendChild(o);{const l=mk('option','',LPN+' (지역화폐, 결제 알림으로 확인)');l.value='lp';S.appendChild(l)}
 cardFx().forEach(i=>{const c=D[i],v=curV(c,ym)||(c.h||[])[0],x=mk('option','','카드 · '+c.nm+(v?' ('+(v.d>=31?'말일':v.d+'일')+' 결제)':''));x.value=i;S.appendChild(x)});
 {const p=pcRaw(e,ym);S.value=p&&D[p]?p:lpOf(e,ym)?'lp':''}}
const amtOf=(it,v,ym)=>lbasis==='use'?useOf(it,v,ym):payOf(it,v,ym);
function fgc(){const c=$('#fg').value==='card';$('#kww').classList.toggle('hide',c);$('#pcw').classList.toggle('hide',c||$('#fpc').options.length<2);$('#cdw').classList.toggle('hide',!c);$('#aw').classList.toggle('hide',c);$('#fol').textContent=c?'이번 달 사용 카드사 (비고)':'비고 (선택)';$('#fvaw').style.setProperty('display',c?'none':'flex','important');vaVis();insVis()}
function ledCalc(m){const L=fxList(m),VL=vxView(m);let p=0,u=0;L.forEach(({it,v})=>{p+=payOf(it,v,m);u+=useOf(it,v,m)});const EX=[];{const ids=new Set(L.map(x=>x.it.id));fxList(prevYm(m)).forEach(({it,v})=>{if(it.g==='card'||ids.has(it.id))return;const a=pcPrev(it,m);if(a){p+=a;EX.push({it,v,a})}})}/* 11.40 지난달에만 있던 카드 고정비(연간·끝난 것)도 이번 달 출금에 */const vt=VL.reduce((a,x)=>a+x.a,0),pl=VL.reduce((a,x)=>a+(x.pl||0),0);return{L,VL,vt,pl,EX,pay:p+vt-pl,use:u+vt}}
function rFx(){const s=lvw==='s',ym=ymd(lmo).slice(0,7);$('#lhb').classList.toggle('hide',!s);$('#add').textContent='+ 사용내역 추가';if(!s)return;
 $$('#lhb .hb[data-b]').forEach(b=>b.classList.toggle('on',b.dataset.b===lbasis));$('#lbn').textContent=lbasis==='use'?mmOf(ym)+'월에 실제로 쓴 돈이에요. 카드는 '+mmOf(ymAdd(ym,1))+'월에 결제돼요.':mmOf(ym)+'월에 통장에서 실제로 빠져나가는 돈이에요. 카드는 '+mmOf(prevYm(ym))+'월 사용분이에요.';
 const c=ledCalc(ym),pc=ledCalc(prevYm(ym)),dfp=c.pay-pc.pay,dfu=c.use-pc.use,nc=isTest(prevYm(ym));lmSet('가계부');hbW('#hbp',c.pay);hbW('#hbu',c.use);
 $('#lbd').textContent=(isTest(ym)?'⚠ '+TEST_MSG:nc?'전월 비교 없음 · 12월부터 기록':'전월 대비 · 결제 '+(dfp>=0?'+':'-')+won(Math.abs(dfp))+' · 사용 '+(dfu>=0?'+':'-')+won(Math.abs(dfu)))+(lhdo?' ▴':' ▾');rHin(ym);
 /* v10.95 '표 보기'는 사용자 요청으로 뺌 → 항상 타일 보기 */
 $('#ft').classList.add('tv');rFxTiles(c,ym)}
/* v10.45 들어온 돈(수입): 가계부 타일 맨 아래에 받은 사람·준 사람과 함께 표시. 지출 합계에는 안 들어감 */
const whoTo=x=>x.to||(x.src==='bank'?'아빠':'');
// v10.67 집 살림 수입: 아이들(큰딸·작은딸)이 받은 돈은 자녀통장 몫이라 수입·지출 비교(달력·연간 보고서)에서 뺌
// v10.69 수입 세 가지: 임금(월급통장 · 급여·수당 등) / 기타수입(생활비로 들어온 돈) / 개인수입(자녀·배우자가 받은 용돈·선물 — 수입 합계에서 뺌)
// t.hh = true(생활비로 씀 → 기타수입) / false(개인) / 없음 → 받은 사람이 엄마·큰딸·작은딸이면 개인, 아니면 기타수입
const inKind=x=>{const w=whoTo(x);if(KIDS.includes(w))return x.hh===true?'etc':'own';if(WAGE.includes(x.cat))return 'wage';return x.hh===true?'etc':x.hh===false?'own':OWN_TO.includes(w)?'own':'etc'};
const INK={wage:'임금',etc:'기타수입',own:'별도수입'};
const hhIn=x=>!!x&&x.type==='in'&&inKind(x)!=='own';
function inSum(p){const o={wage:0,etc:0,own:0};by('t').forEach(i=>{const x=D[i];if(x&&x.type==='in'&&x.date&&x.date.startsWith(p))o[inKind(x)]+=x.amt||0});o.tot=o.wage+o.etc;return o}
const inBrk=o=>'임금 '+won(o.wage)+' · 기타 '+won(o.etc);
/* v10.70 수입 보기: 임금만(incv='w') / 임금+기타(incv='a', 기본). 달력·가계부 위·월별 비교에 같이 적용, 이 기기에 기억 */
let incv=(()=>{try{return localStorage.getItem('incv')==='w'?'w':'a'}catch(e){return 'a'}})();
const incT=o=>incv==='w'?o.wage:o.tot,incN=()=>incv==='w'?'임금':'수입';
function setIncv(v){incv=v;try{localStorage.setItem('incv',v)}catch(e){}incMv=true;render();incMv=false}
const relEtc=r=>/ 기타$/.test(r||''),fromOf=x=>relEtc(x.rel)?(x.shop?x.rel.replace(/ 기타$/,'')+' '+x.shop:x.rel):[x.rel,x.shop].filter(Boolean).join(' ');
/* 12.3 '아빠 친척'과 '친가 기타'는 이름이 같으면 같은 사람(엄마 친척·외가 기타도). 준 사람별 합계에서 둘로 나뉘지 않게 */
const gvSide=r=>r==='아빠 친척'||r==='친가 기타'?'친가':r==='엄마 친척'||r==='외가 기타'?'외가':r||'',gvKey=x=>x.rel&&x.shop?gvSide(x.rel)+' '+x.shop.replace(/\s/g,''):fromOf(x).replace(/\s/g,'');
const inLbl=x=>{const w=whoTo(x),f=fromOf(x);return +x.date.slice(8)+'일 '+(w?whoNm(w)+' ← ':'')+(f||catX(x))};
const inAdd=()=>{openSheet('led');setLt('in');setC('용돈')};
const inList=ym=>by('t').map(i=>({id:i,...D[i]})).filter(x=>x.type==='in'&&x.date&&x.date.startsWith(ym)).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
/* 11.74 '가족통장'(옛 '자녀통장', 이름·사람 순서는 사용자 2026-12-25): 임금을 뺀 기타·별도수입을 사람마다. 큰딸·작은딸을 고르면 예전 자녀통장 그대로(누적·붙여넣기), 나머지는 '구분' 칸에 기타/별도.
   위 세 칸(전체·기타·별도)을 누르면 그것만 봄(kdf). 어른은 준 사람별 합계가 맨 위, 줄을 누르면 그 사람이 준 내역이 펼쳐짐 */
/* v10.54 자녀통장: 수입 중 받은 사람이 큰딸·작은딸인 내역을 모아 연월·준 사람·준 이유·금액·누적으로 보여 줌(따로 저장 안 함 → 쓰기 0건, 가계부와 항상 같음) */
const WHY_DEF=['세뱃돈','생일','어린이날','명절','용돈','입학','졸업','크리스마스','상·칭찬'];
let kdc=(()=>{try{return localStorage.getItem('kdc')||'전체'}catch(e){return'전체'}})(),kdf='a';
const kidList=k=>by('t').map(i=>({id:i,...D[i]})).filter(x=>x.type==='in'&&x.date&&whoTo(x)===k).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
const gotList=k=>k==='전체'?by('t').map(i=>({id:i,...D[i]})).filter(x=>x.type==='in'&&x.date&&inKind(x)!=='wage').sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0):kidList(k).filter(x=>inKind(x)!=='wage');
function whyFill(){const S=new Set(WHY_DEF);by('t').forEach(i=>{const w=D[i].why;if(w)S.add(w)});$('#whyl').replaceChildren(...[...S].map(w=>{const o=document.createElement('option');o.value=w;return o}))}
function kidAdd(){openSheet('led');setLt('in');ttoDraw(kdc==='전체'?'가족':kdc);if(kdf!=='a')hhT=true;hhSet(kdf==='etc'?'1':kdf==='own'?'0':hhDef());/* 11.68 분류를 경조사 등으로 바꿔도 우리 집 수입에 안 더해지게 */setC('용돈');hhVis();$('#s').value=TD()}
function setKdc(k){kdc=k;try{localStorage.setItem('kdc',k)}catch(e){}render()}
function rKid(){if(!['전체','가족',...WHO].includes(kdc))kdc='전체';const kid=KIDS.includes(kdc),all=kdc==='전체',sm=A=>A.reduce((a,x)=>a+(x.amt||0),0),y=TD().slice(0,4);
 {const K=['전체','가족',...WHO.filter(k=>WHOV.includes(k)||k===kdc)];const B=$('#kdc');B.classList.toggle('many',K.length>6);B.replaceChildren(...K.map(k=>{const b=mk('button',k===kdc?'on':'',whoNm(k));b.dataset.k=k;b.onclick=()=>setKdc(k);return b}))}const kn=whoNm(kdc);$('#add').textContent=all?'+ 받은 돈 추가':'+ '+kn+' 입금 추가';$('#lp').classList.add('hide');$('#ln').classList.add('hide');
 const L0=gotList(kdc),of=k=>k==='a'?L0:L0.filter(x=>inKind(x)===k),L=of(kdf);
 $('#lm').replaceChildren(mk('small','','가족통장'),mk('b','',all?'기타 · 별도수입':kn+' 누적'));
 hbGen([['a','전체'],['etc','기타수입'],['own','별도수입']].map(([k,l])=>({l,v:sm(of(k)),on:kdf===k,go:()=>{kdf=k;render()}})),y+'년 받은 돈 '+won(sm(L.filter(x=>x.date.startsWith(y))))+' · 모두 '+L.length+'건');
 if(sm(L0)>=1e7)$$('#lhg3 b').forEach(b=>b.style.fontSize='13px');/* 천만 원이 넘어도 칸 안에 */
 /* 11.93 제목·설명 글 대신 총합계 숫자 한 줄(사용자 2026-12-30: 언제든지 보이게 → 아래로 내려도 위에 붙어 있음). 붙여넣기는 그 줄 끝 작은 단추 */
 $('#kdtl').textContent='총합계'+(kdf==='a'?'':' · '+INK[kdf]);$('#kdta').textContent=won(sm(L));$('#kdtn').textContent=L.length+'건';
 $('#kpo').classList.toggle('hide',!kid);kpShow(kid&&kpOn);
 /* 11.94 연도 넘기기(사용자 2026-12-30: 펼치고 접기 대신 한 해씩) + '전체' + '내역 | 준 사람별'. 고르기 전엔 올해(올해 받은 게 없으면 가장 최근 해) */
 const Yr=L0.map(x=>x.date.slice(0,4)),yall=kdY==='all',yl=yall?yl0||y:kdY||(Yr.length&&!Yr.includes(y)?Yr[Yr.length-1]:y),Ys=[...Yr,yl,y].sort();
 $('#kyt').textContent=yl+'년';$('#kyt').parentNode.classList.toggle('off',yall);$('#kya').classList.toggle('on',yall);$('#kya').setAttribute('aria-pressed',yall);
 [['#kyp',-1,yl<=Ys[0]],['#kyn',1,yl>=Ys[Ys.length-1]]].forEach(([q,d,no])=>{const b=$(q);b.disabled=no;b.onclick=()=>{kdY=String(+yl+d);render()}});
 $('#kyt').onclick=()=>{kdY=yl;render()};$('#kya').onclick=()=>{if(yall)kdY=yl;else{yl0=yl;kdY='all'}render()};
 $$('#kdv button').forEach(b=>{b.classList.toggle('on',b.dataset.k===kdV);if(b.dataset.k==='w')b.textContent=all?'사람별':'준 사람별';b.onclick=()=>{kdV=b.dataset.k;render()}});$('#kdnv').classList.toggle('hide',!L.length);
 const LY=yall?L:L.filter(x=>x.date.startsWith(yl)),yT=yall?'':yl+'년 ';
 if(kid)kpDraw();const T=$('#kdl');T.innerHTML='';
 if(!L.length){T.appendChild(mk('div','empty',(all?'':kn+jsI(kn)+' ')+'받은 '+(kdf==='a'?'돈이':INK[kdf]+'이')+' 아직 없어요. 아래 ‘'+$('#add').textContent+'’로 넣을 수 있어요.'));return}
 /* 접히는 상자 하나: 제목·건수·합계 줄을 누르면 접기/펴기 */
 const box=(key,ti,n,a,fold,cls,fix)=>{const op=fix||KDO.has(key)===fold,g=mk('div','kdg'+(cls||'')+(op?'':' fold')),hd=mk('div','kdy'),b=mk('div','kdb');hd.append(mk('b','',ti),mk('span','kdn',n),mk('span','amt in',won(a)));if(fix)hd.style.cursor='default';else{hd.append(mk('span','kdv','▾'));hd.onclick=()=>{KDO.has(key)?KDO.delete(key):KDO.add(key);g.classList.toggle('fold')}}g.append(hd,b);T.appendChild(g);return b};
 if(!LY.length){T.appendChild(mk('div','empty',yT.trim()+'에는 받은 '+(kdf==='a'?'돈이':INK[kdf]+'이')+' 없어요.'));return}
 if(kdV==='w'){
  /* 전체: 받은 사람별 합계(누르면 그 사람 화면으로) */
  if(all){const W=new Map();LY.forEach(x=>{const k=whoTo(x)||'(안 적음)',o=W.get(k)||{n:0,a:0};o.n++;o.a+=x.amt||0;W.set(k,o)});const b=box('to','🎁 '+yT+'받은 사람별',LY.length+'건',sm(LY),false,' kdw',true);
   [...W].sort((p,q)=>q[1].a-p[1].a).forEach(([k,o])=>{const r=mk('button','kdwr go'),av=mk('i','av',k.startsWith('(')?'?':whoNm(k).slice(0,1));if(WHOC[k])av.style.setProperty('--c',WHOC[k]);r.append(av,mk('span','',whoNm(k)),mk('span','kdn',o.n+'건'),mk('span','amt in',won(o.a)));if(k==='가족'||WHO.includes(k))r.onclick=()=>setKdc(k);else r.disabled=true;b.appendChild(r)})}
  /* v10.85 준 사람별 합계(처음부터 전체): 누가 모두 얼마 줬는지 큰 금액 순. 11.74 줄을 누르면 그 사람이 준 내역 */
  const W=new Map(),GN={};LY.forEach(x=>{const k=GN[gvKey(x)]=GN[gvKey(x)]||fromOf(x)||'(준 사람 안 적음)';if(!W.has(k))W.set(k,[]);W.get(k).push(x)});const b=box('who','👪 '+yT+'준 사람별',LY.length+'건',sm(LY),false,' kdw',true);
  [...W].sort((p,q)=>sm(q[1])-sm(p[1])).forEach(([k,A])=>{const r=mk('button','kdwr go'),u=mk('div','kdwl'+(KDP.has(k)?'':' hide'));r.setAttribute('aria-expanded',KDP.has(k));r.append(mk('i','av',k.startsWith('(')?'?':k.slice(0,1)),mk('span','',k),mk('span','kdn',A.length+'건'),mk('span','amt in',won(sm(A))));
   r.onclick=()=>{KDP.has(k)?KDP.delete(k):KDP.add(k);r.setAttribute('aria-expanded',KDP.has(k));u.classList.toggle('hide')};
   [...A].reverse().forEach(x=>{const l=mk('button','kdwi');l.append(mk('span','',x.date.slice(2).replace(/-/g,'.')),mk('span','',[all?whoNm(whoTo(x)):'',x.why||catX(x)].filter(Boolean).join(' · ')),mk('span','amt in',won(x.amt)));l.onclick=()=>detOpen(x);u.appendChild(l)});b.append(r,u)});return}
 /* 11.95 시안 B(사용자 2026-12-30): 월은 왼쪽에 한 번만, 한 건은 한 줄. 한 해 안은 1월 → 12월 차례, '전체'의 연도 상자는 새 해가 위. 줄마다 누적·제목 줄은 뺌 */
 const Y=new Map();LY.forEach(x=>{const yy=x.date.slice(0,4),mm=x.date.slice(5,7);if(!Y.has(yy))Y.set(yy,new Map());const M=Y.get(yy);if(!M.has(mm))M.set(mm,[]);M.get(mm).push(x)});
 const y0=Y.has(y)?y:[...Y.keys()].pop();
 const rows=R=>{const rs=mk('div','kdrs');R.forEach(x=>{const r=mk('div','kdr'),k=inKind(x),n=mk('span','kdt2');n.append(mk('b','',(all?(whoNm(whoTo(x))||'?')+' ← ':'')+(fromOf(x)||'–')),mk('small','',(x.why||catX(x)||'–')+(kid?(k==='etc'?' · 기타수입':''):kdf==='a'?(k==='own'?' · 별도':(x.why||catX(x))==='기타'?'':' · 기타'):'')));
  r.append(mk('span','kdm',+x.date.slice(8,10)+'일'),n,mk('span','amt in',won(x.amt)));if(x.memo)r.title=x.memo;r.onclick=()=>detOpen(x);rs.appendChild(r)});return rs};
 /* 12.2 이번 달을 맨 위에 한 칸 더(사용자 2026-12-30: 12월이면 끝까지 내려야 함). 아래 1월 → 12월 목록에도 그대로 나옴. 이번 달에 받은 게 없으면 올해 가장 최근 달, 올해 받은 달이 하나뿐이면 바로 아래와 똑같아서 안 보임 */
 {const N=Y.get(y),m=TD().slice(5,7),k=N&&N.size>1&&[...N.keys()].filter(q=>q<=m).pop();if(k){const R=N.get(k);box('now',(k===m?'이번 달 · ':'최근 받은 달 · ')+ +k+'월',R.length+'건',sm(R),false,' kdl2 kdnow',true).appendChild(rows(R))}}
 [...Y].reverse().forEach(([yy,M])=>{const A=[...M.values()].flat(),b=box(yy,yy+'년',A.length+'건',sm(A),yy!==y0,' kdl2',!yall);
  M.forEach((R,mm)=>{const g=mk('div','kdmg');g.append(mk('b','',+mm+'월'),rows(R));b.appendChild(g)})})}
/* 11.94 보는 해(null=저절로, 'all'=전체, '2026')·보기('l' 내역 / 'w' 준 사람별) — 앱을 다시 열면 올해 내역부터 */
let kdY=null,yl0=null,kdV='l';
const KDP=new Set();
const KDO=new Set();
/* v11.42 자녀통장 여러 건 붙여넣기: 한 줄에 '날짜 | 준 사람 | 금액 | 이유 | 메모'(탭도 됨), '[큰딸]'·'[작은딸]' 줄로 통장 바꿈(없으면 지금 보는 통장).
   아이·날짜·금액·준 사람이 같은 내역이 이미 있으면 뺌(붙여넣은 글 안의 같은 줄은 두 번 받은 것으로 봄 → 있는 수만큼만 뺌) */
let kpLast=[];
function kpRel(t){t=t.replace(/\s+/g,' ').trim();if(!t||t==='-')return{};const R=[...$('#trel').querySelectorAll('option:not(.old)')].map(o=>o.value).filter(Boolean);if(R.includes(t))return{rel:t};
 const e=t.match(/^(친가|외가) (.+)$/);if(e)return{rel:e[1]+' 기타',shop:e[2].slice(0,40)};
 const r=R.find(r=>t.startsWith(r+' '));return r?{rel:r,shop:t.slice(r.length+1,r.length+41)}:{shop:t.slice(0,40)}}
function kpParse(txt){let to=kdc;const ok=[],bad=[],C={},key=x=>[x.to,x.date,x.amt,gvKey(x)].join('|')/* 12.6 준 사람을 '친가 이모' → '아빠 친척 이모'로 고친 것도 같은 내역 */;KIDS.forEach(k=>kidList(k).forEach(x=>{const q=key({...x,to:k});C[q]=(C[q]||0)+1}));
 txt.split('\n').forEach(l=>{l=l.trim();if(!l||/^`+/.test(l))return;const h=KIDS.find(k=>[k,whoNm(k)].includes(l.replace(/^\[\s*|\s*\]$/g,'')));if(h){to=h;return}
  const c=l.split(/\||\t/).map(x=>x.trim()),no=w=>bad.push({l,w});if(c.length<3)return no('칸이 모자라요');
  const d=c[0].match(/^(\d{4}|\d{2})\s*[-.\/년]\s*(\d{1,2})\s*[-.\/월]\s*(\d{1,2})\s*[.일]?$/);if(!d)return no('날짜를 못 읽었어요');
  const date=(d[1].length===2?'20':'')+d[1]+'-'+d[2].padStart(2,'0')+'-'+d[3].padStart(2,'0');if(ymd(prs(date))!==date)return no('없는 날짜예요');if(date>TD())return no('아직 안 온 날짜예요');
  const a=c[2].replace(/[,\s원]/g,'');if(!/^\d+$/.test(a)||!+a)return no('금액을 못 읽었어요');
  const x={type:'in',amt:+a,cat:'용돈',date,memo:c[4]||'',shop:'',card:false,to,hh:false,...kpRel(c[1])};if(c[3]&&c[3]!=='-')x.why=c[3].slice(0,20);
  const q=key(x);if(C[q]>0){C[q]--;x.dup=true}ok.push(x)});return{ok,bad}}
function kpDraw(){const B=$('#kpl');B.replaceChildren();const{ok,bad}=kpParse($('#kpt').value),N=ok.filter(x=>!x.dup),b=$('#kpb');b.disabled=!N.length;b.textContent=N.length?N.length+'건 넣기':'넣기';$('#kpu').classList.toggle('hide',!kpLast.length);$('#kpu').textContent='방금 넣은 '+kpLast.length+'건 되돌리기';
 bad.forEach(x=>B.appendChild(mk('div','tag kpe','⚠ '+x.w+' — '+x.l)));
 KIDS.forEach(k=>{const A=ok.filter(x=>x.to===k),n=A.filter(x=>!x.dup);if(!A.length)return;B.appendChild(mk('div','kph',whoNm(k)+' '+n.length+'건 · '+won(n.reduce((a,x)=>a+x.amt,0))+(A.length>n.length?' (이미 있는 '+(A.length-n.length)+'건은 뺌)':'')));
  A.forEach(x=>{const r=mk('div','kpr'+(x.dup?' dup':''));r.append(mk('span','',x.date.slice(2).replace(/-/g,'.')),mk('span','',[fromOf(x)||'–',x.why].filter(Boolean).join(' · ')),mk('span','amt',won(x.amt)));B.appendChild(r)})})}
function kpSave(sets,dels){sets.forEach(([k,v])=>D[k]=v);dels.forEach(k=>delete D[k]);if(col)bulk(sets,dels).catch(()=>toast('저장하지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.'));render()}
let kpOn=false;
function kpShow(on){$('#kpd').classList.toggle('hide',!on);$('#kpo').classList.toggle('on',on);$('#kpo').setAttribute('aria-expanded',on)}
$('#kpo').onclick=()=>{kpOn=!kpOn;kpShow(kpOn);if(kpOn)$('#lkid').scrollIntoView({block:'start'})};
$('#kpt').oninput=kpDraw;
$('#kpb').onclick=()=>{const N=kpParse($('#kpt').value).ok.filter(x=>!x.dup);if(!N.length)return;const t='t'+Date.now().toString(36)+'p',S=N.map((x,i)=>[t+i,x]);kpLast=S.map(s=>s[0]);$('#kpt').value='';kpSave(S,[]);toast(N.length+'건을 넣었어요.')};
$('#kpu').onclick=()=>{const L=kpLast.filter(i=>D[i]);kpLast=[];kpSave([],L);toast(L.length+'건을 되돌렸어요.')};
/* ledger detail */
const shN=x=>x.shop||'(사용처 미입력)';
/* v10.97 세부내역에 고정비·별도 항목도 넣음(사용자 2026-12-18: 현금·청주페이·학원비 등 그 달 나간 돈 모두). 저장하지 않는 화면용 줄(fx:'fx'|'vx'), 카드 항목(g:'card')은 빼고(그 내용은 카드 내역 t), 금액은 확인된 실제 금액(cfAmt). 카드 합계·결제예정 비교(payOf)는 그대로 */
const FXCAT=[[/보험|실비|암|종신/,'보험'],[/대출|적금|상환|이자/,'대출'],[/학원|교육|과외|학습|학교|유치원|어린이집|방과후|급식|교재/,'교육'],[/통신|휴대폰|핸드폰|인터넷|SK|KT|LG|U\+|관리비|월세|전기|가스|수도|난방|아파트/i,'주거·통신'],[/병원|약|치과|의료/,'의료'],[/주유|자동차|차량|주차|하이패스|교통/,'교통·차량'],[/구독|넷플|유튜브|멜론|티빙|웨이브|쿠팡플레이|디즈니|헬스|운동|레슨/,'여가·여행'],[/용돈|회비|경조/,'경조사']];
/* 숨긴 분류로 짐작되면 '기타'(직접 고른 것은 그대로) */
function fxCat(it,raw){if(it.cat&&LC.out.includes(it.cat))return it.cat;const c=fxCatA(it);return raw||catOn(c)?c:'기타'}
/* 13.1 적금은 '저축'(사용자 2026-12-31, 전엔 '대출'에 섞임). 분류를 직접 고른 것은 그대로. 고정비에만 씀 */
const fxCatS=it=>!(it.cat&&LC.out.includes(it.cat))&&(it.kd==='sv'||/적금/.test(it.nm||''))?'저축':fxCat(it);
function fxCatA(it){if(it.gs&&D[it.gs]&&D[it.gs].cat==='보험')return '보험';if(it.ls)return '대출';if(FKCAT[it.kd])return FKCAT[it.kd];const n=String(it.nm||'')+' '+String(it.kw||'');const r=FXCAT.find(([re])=>re.test(n));return r?r[1]:'기타'}
/* v10.98 고정비·별도 입력창 '분류'(#fcat): 빈 값=자동(이름으로 추측, 괄호에 추측값) */
function fcatFill(e){const S=$('#fcat'),g=fxCat({...(e||{}),nm:$('#fn').value,cat:''});S.innerHTML='';[['','자동 ('+catNm(g)+')'],...LC.out.filter(c=>c!=='미분류'&&(LCV.out.includes(c)||e&&c===e.cat)).map(c=>[c,catNm(c)])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;S.appendChild(o)});S.value=e&&e.cat&&LC.out.includes(e.cat)?e.cat:''}
const fxDay=(ym,d)=>{const L=new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();return ym+'-'+String(Math.min(L,Math.max(1,d||1))).padStart(2,'0')};
function fxTx(ym){const R=[];
 fxList(ym).forEach(({it,v})=>{if(it.g==='card'){const j=clAdj(it,ym);if(j)R.push({id:'cl:'+it.id+':'+ym,fx:'cl',fid:it.id,type:'out',amt:j,cat:clNm(it,ym,j),shop:it.nm+' '+clNm(it,ym,j),date:fxDay(ym,dim(+ym.slice(0,4),+ym.slice(5,7)-1)),memo:'🏷️ 결제 마감 · '+mmOf(ymAdd(ym,1))+'월 실제 결제금액과 차이'});return}const a=useOf(it,v,ym);if(!a)return;const c=cfV(it.id,ym);R.push({id:'fx:'+it.id+':'+ym,fx:'fx',fid:it.id,type:'out',amt:a,cat:fxCatS(D[it.id]||it),shop:it.nm,date:fxDay(ym,v.d),od:v.d0||v.d,memo:'📌 고정비'+(c?' ✓':v.es?' · 예상 금액':'')+(c&&c.pt?' · '+(c.a?'포인트 '+won(c.pt)+' + 카드 '+won(c.a):'포인트 결제'):'')+(it.nt||it.memo?' · '+(it.nt||it.memo):'')})});
 vxList(ym).forEach(x=>{if(!x.a)return;const c=cfV(x.id,ym);R.push({id:'vx:'+x.id,fx:'vx',fid:x.id,type:'out',amt:x.a,cat:fxCat(D[x.id]||x),shop:x.nm,date:fxDay(ym,x.d),memo:'💵 별도'+(c?' ✓':'')+(x.memo?' · '+x.memo:'')})});
 return R}
const fxTxSum=(ym,nf)=>fxTx(ym).filter(x=>!(nf&&x.fx==='fx')).reduce((s,x)=>s+x.amt,0);
/* v10.98 '고정비 빼기'(10.99부터 보기 버튼 옆, 일정 탭 calnf와 같은 설정): 켜면 고정비 줄만 뺌(11.0부터 별도는 남김) */
const detFx=ym=>detMonths(ym).map(m=>fxTx(m).filter(x=>!(calnf&&x.fx==='fx')));// 11.0 고정비 빼기는 고정비만 — 별도(현금·청주페이·관리비 등)는 남김(사용자)
const detOpen=x=>{if(x.fx==='fx'&&D[x.fid]&&D[x.fid].va)lmo=prs(x.date.slice(0,7)+'-01');/* 11.50 확정할 달을 맞춤 */return x.fx?openSheet(x.fx==='cl'?'fx':x.fx,x.fid):openSheet('led',x.id)};
function detMonths(ym){const S=new Set([ym,prevYm(ym)]);for(let i=1;i<6;i++)S.add(ymAdd(ym,-i));if(dper==='r'){let a=$('#dr1').value,b=$('#dr2').value,n=0;while(a&&b&&a<=b&&n++<240){S.add(a);a=ymAdd(a,1)}}return [...S]}
const shopMap=()=>memo('shop',shopMk);
function shopMk(){const M={};by('t').map(i=>D[i]).filter(x=>x.shop&&!CARDNM.test(unInv(x.shop))).sort((a,b)=>a.date<b.date?-1:1).forEach(x=>{const k=unInv(x.shop).trim();const o=M[k]&&M[k].type==='out';if(x.type==='in'?o:(x.cat==='미분류'||x.sp)&&o)return;/* 12.6 같은 이름의 입금(환불 등) 때문에 그 가게 분류를 잊지 않게 */M[k]={cat:x.cat,type:x.type}});return M}
/* 12.6 그 이름으로 들어온 가장 최근 수입의 분류 */
const inCatOf=v=>{const L=by('t').map(i=>D[i]).filter(x=>x.type==='in'&&(x.shop||'').trim()===v&&x.date).sort((a,b)=>a.date<b.date?-1:1);return L.length?L[L.length-1].cat:''};
/* v10.84 기간: m=위 파란 화면에서 고른 달, r=🔍 안 '기간' 칸에서 고른 시작~끝 달 (v10.96 '선택한 달·올해' 버튼은 뺌 — y는 옛 값) */
const perOk=(x,ym)=>dper==='m'?x.date.startsWith(ym):(m=>m>=$('#dr1').value&&m<=$('#dr2').value)(x.date.slice(0,7));
const perNm=ym=>{if(dper==='m')return mmOf(ym)+'월';const f=v=>v.slice(0,4)+'.'+(+v.slice(5)),a=$('#dr1').value,b=$('#dr2').value;return a===b?f(a):f(a)+'~'+f(b)};
function dqClear(){['#dq','#dr1','#dr2'].forEach(k=>$(k).value='');$('#dqw').classList.add('hide');$('#dqpw').classList.add('hide');$('#dqb').classList.remove('on');if(dper==='r')dper='m';rDet()}
function dqRng(){const a=$('#dr1'),b=$('#dr2');if(!a.value)a.value=b.value;if(!b.value)b.value=a.value;if(a.value>b.value){const t=a.value;a.value=b.value;b.value=t}dper='r';rDet()}
function rDet(){{const b=$('#dnf');b.classList.toggle('on',calnf);b.textContent=(calnf?'✓ ':'')+'고정비 빼기'}{const p=$('#dpb');p.textContent=dper==='r'?'기간 ✓':($('#dqpw').classList.contains('hide')?'기간 ▾':'기간 ▴');p.classList.toggle('on',dper==='r')}
 const ym=ymd(lmo).slice(0,7),q=$('#dq').value.trim().toLowerCase();
 const A=by('t').map(i=>({id:i,...D[i]})).filter(x=>x.type!=='in').concat(...detFx(ym));
 const qn=q.replace(/[,원\s]/g,''),qd=/^\d+$/.test(qn),match=x=>!q||(shN(x)+' '+(x.memo||'')+' '+(x.sp&&!x.spx?x.sp.c.map(catNm).join(' '):catX(x))+' '+(x.type==='in'?fromOf(x)+' '+whoNm(whoTo(x))+' '+(x.why||''):'')).toLowerCase().includes(q)||(qd&&String(x.amt||0).includes(qn));
 const P0=A.filter(x=>perOk(x,ym)&&match(x)),P1=spRows(P0);/* 11.81 나눈 결제는 분류별에선 두 줄, 일자별·금액순은 한 건(P0) */
 const pym=prevYm(ym),PL=dper==='m'&&pym>=DCMP0?spRows(A.filter(x=>x.date.startsWith(pym)&&match(x))):[],PS=catSum(PL),dn=ym===TD().slice(0,7)?+TD().slice(8):0;
 /* 11.71 이번 달은 '지난달 이맘때'와도 비교: 오늘까지 나간 돈 ↔ 지난달 같은 날까지. 말일엔 지난달 전체와 같으니 안 나눔 */const CM=PL.length&&dn&&dn<dim(+ym.slice(0,4),+ym.slice(5)-1)?{n:catSum(P1,dn),p:catSum(PL,dn)}:null;
 const S={};P1.forEach(x=>{(S[x.cat]||(S[x.cat]=[])).push(x)});
 const sm=L=>L.reduce((s,x)=>s+x.amt,0),tot=sm(P1),rows=Object.entries(S).map(([k,v])=>[k,v,sm(v)]).sort((a,b)=>b[2]-a[2]);
 $$('#dsv button').forEach(b=>b.classList.toggle('on',b.dataset.v===dsv));const srt=!$('#dqw').classList.contains('hide')&&$('#dqs').value!=='n';$('#dsv').classList.toggle('hide',!!q||srt);$('#dt').classList.toggle('hide',!(q||srt));// v10.99 평소엔 제목 숨김(달은 위 파란 카드에)
 if(q||srt)rDetFind(ym,match);// v10.96 🔍을 펼치고 정렬을 바꾸면 검색어 없이도 그 기간 내역을 정렬해 보여 줌
else if(dsv==='d')rDetDays(ym,P0);else if(dsv==='a')rDetAmt(P0);else rDetTiles(rows,tot,PS,sm,perNm(ym),CM);
 $('#dh2').textContent=(dsel?catNm(dsel)+' ':'')+'월별 지출 추이 (최근 6개월)';{const h=$('#dh2');const bx=h&&(h.closest('.card')||h.parentElement);if(bx)bx.style.display=(dsel==='미분류'||dper==='m')?'none':''}
 if(dper==='m')return;
 const ms=[];for(let i=5;i>=0;i--)ms.push(ymd(new Date(lmo.getFullYear(),lmo.getMonth()-i,1)).slice(0,7));
 const mt=x=>(!dsel||x.cat===dsel)&&match(x),mv=ms.map(m=>sm(spRows(A.filter(x=>x.date.startsWith(m))).filter(mt))),mm=Math.max(1,...mv),Dm=$('#dm');Dm.innerHTML='';
 ms.forEach((m,i)=>{const b=mk('div','bar'),t=mk('div','tr'),e=mk('i');e.style.width=(mv[i]/mm*100)+'%';t.appendChild(e);b.append(mk('span','',+m.slice(5)+'월'),t,mk('span','',won(mv[i])));Dm.appendChild(b)})}
const catIc=k=>CATI[k]||(k==='저축'?'🐷':'📦'),txIc=x=>x.type==='in'?'💰':catIc(x.cat);
const catC=k=>CATC[k]||(k==='저축'?'#0A9168':'#78716C');
/* v11.29 세부내역 '분류별': 월간 보고서 '분야별 지출'처럼 한 목록(색 점 + 이름 · 금액 · 비중 막대), 누르면 그 줄 아래에 사용처별 내역 */
/* 11.32 세부내역 분류별 지난달 비교: 2026-12 사용내역은 제대로 입력돼 있어 여기서만 비교 대상(사용자 2026-12-20). 11.67부터 다른 비교도 2026-12부터 */
const DCMP0='2026-12',manW=n=>n>=10000?(Math.round(n/1000)/10)+'만원':fm(n)+'원';
/* 11.56 분류별 = 작은 도넛(많이 쓴 4개 + 그 외, 파랑 진하기로만) + 아이콘 목록(사용자 2026-12-22) */
function catDonut(rows,tot){const V=rows.filter(r=>r[2]>0),all=V.reduce((a,r)=>a+r[2],0);if(!all)return null;
 const S=(V.length>5?V.slice(0,4):V).map(r=>[catNm(r[0]),r[2]]);if(V.length>5)S.push(['그 외 '+(V.length-4)+'개',V.slice(4).reduce((a,r)=>a+r[2],0)]);
 const C=2*Math.PI*52,gap=S.length>1?2.5:0;let o=0;
 const arc=S.map(([,v],i)=>{const l=v/all*C,h='<circle r="52" cx="70" cy="70" style="stroke:var(--d'+(i+1)+')" stroke-dasharray="'+Math.max(1,l-gap)+' '+C+'" stroke-dashoffset="'+(-o)+'" transform="rotate(-90 70 70)"/>';o+=l;return h}).join('');
 const w=mk('div','cdn'),p=mk('div','cdp'),t=mk('div','cdt'),lg=mk('div','cdl');p.innerHTML='<svg viewBox="0 0 140 140" aria-hidden="true">'+arc+'</svg>';t.append(mk('small','','사용'),mk('b','',swon(tot)));p.appendChild(t);
 S.forEach(([k,v],i)=>{const r=mk('div'),d=mk('i');d.style.background='var(--d'+(i+1)+')';r.append(d,mk('span','',k),mk('b','',Math.round(v/all*100)+'%'));lg.appendChild(r)});w.append(p,lg);return w}
/* 11.81 한 결제를 두 분류로 나눔(사용자 2026-12-27: 마트 장보기 = 식비+생활용품). t.sp={r:1~9(앞 분류 몫, 10분의 r),c:[앞 분류,뒤 분류]}, t.cat=큰 쪽 분류.
   나눈 금액은 저장하지 않고 그때 금액(부분취소로 줄어도)으로 10원 단위로 나눔(spOf). 카드 합계·결제 비교는 한 건 그대로, 분류 합계만 나눔(spRows·catEach) */
const spOf=x=>{const s=x&&x.type!=='in'&&x.sp;if(!s||!Array.isArray(s.c)||s.c.length!==2||!(s.r>=1&&s.r<=9))return null;const t=x.amt||0,a=Math.round(t*s.r/100)*10;return[{c:s.c[0],a,r:s.r},{c:s.c[1],a:t-a,r:10-s.r}]};
const catEach=(x,f)=>{const P=spOf(x);if(P)P.forEach(p=>f(p.c,p.a));else f(x.cat||'미분류',x.amt||0)};
const spRows=L=>L.flatMap(x=>{const P=spOf(x);return P?P.map(p=>({...x,cat:p.c,amt:p.a,spx:p.r+'/10'})):[x]});
const spTx=x=>{const P=spOf(x);return P?P.map(p=>catNm(p.c)+' '+fm(p.a)).join(' · '):''};
const hbTx=x=>x.hb&&!/회 할부/.test(x.memo||'')?x.hb.i+'/'+x.hb.n+'개월':'';// 11.91 메모에 '2/6회 할부'가 있으면 같은 말을 또 적지 않음
const spCat=s=>s.r>=5?s.c[0]:s.c[1];
/* 나누는 칸(입력창·분류 확인 창 같이 씀): 비율 9:1~5:5 + 앞뒤 바꾸기 ⇄ + 두 분류·금액. st={r,c}를 바로 고치고 onCh()로 다시 그림 */
function spBox(st,amt,onCh){const W=mk('div','spb'),C=LC.out.filter(c=>c!=='미분류'&&(LCV.out.includes(c)||st.c.includes(c))),pr=mk('div','spr');
 [1,2,3,4,5].forEach(k=>{const on=Math.min(st.r,10-st.r)===k,b=mk('button',on?'on':'',st.r>=5?(10-k)+':'+k:k+':'+(10-k));b.type='button';b.onclick=()=>{st.r=st.r>=5?10-k:k;onCh()};pr.appendChild(b)});
 const sw=mk('button','spx','⇄');sw.type='button';sw.setAttribute('aria-label','앞뒤 바꾸기');sw.onclick=()=>{st.r=10-st.r;onCh()};pr.appendChild(sw);
 const bar=mk('div','spbar'),bi=mk('i');bi.style.width=st.r*10+'%';bar.appendChild(bi);W.append(pr,bar);const P=spOf({type:'out',amt,sp:st});
 [0,1].forEach(j=>{const r=mk('div','spl'),sl=document.createElement('select');sl.setAttribute('aria-label',(j?'뒤':'앞')+' 분류');C.forEach(c=>sl.appendChild(optC(c,'out')));sl.value=st.c[j];sl.onchange=()=>{st.c[j]=sl.value;onCh()};
  r.append(mk('i','spd'+j),sl,mk('small','',(j?10-st.r:st.r)+'/10'),mk('b','',won(P?P[j].a:0)));W.appendChild(r)});
 if(st.c[0]===st.c[1])W.appendChild(mk('div','tag','두 분류가 같아요. 다른 분류를 골라 주세요.'));return W}
const spNew=c0=>{const V=['식비','생활·쇼핑',...LCV.out].filter(c=>c!=='미분류'&&catOn(c)),a=LC.out.includes(c0)&&c0!=='미분류'?c0:V[0];return{r:7,c:[a,a==='생활·쇼핑'?V.find(c=>c!==a)||a:V.includes('생활·쇼핑')?'생활·쇼핑':V.find(c=>c!==a)||a]}};
/* 분류별 합계. n이 있으면 그 달 n일까지 나간 것만(고정비는 쉬는 날로 밀리기 전 납부일 기준이라 두 달을 똑같이 셈) */
const catSum=(L,n)=>L.reduce((R,x)=>{if(!n||(x.od||+x.date.slice(8,10))<=n)R[x.cat]=(R[x.cat]||0)+x.amt;return R},{});
/* 11.71 두 줄을 영화 끝 자막처럼 아래에서 위로 올리며 번갈아 보여 줌(사용자 2026-12-25, 움직임은 css의 .rol). 다시 그려도 처음으로 튀지 않게 시작 시각을 기억 */
let rolT=0;
function rollUp(a,b){const w=mk('span','rol'),u=mk('span'),c=a.cloneNode(true);c.setAttribute('aria-hidden','true');u.append(a,b,c);rolT=rolT||Date.now();u.style.animationDelay=-((Date.now()-rolT)%8000)+'ms';w.appendChild(u);return w}
function rDetTiles(rows,tot,PS,sm,nm,CM){const Dl=$('#dl');Dl.innerHTML='';
 if(!rows.length){Dl.appendChild(mk('div','empty','이 기간에 지출 내역이 없어요.'));return}
 const ttl=o=>Object.values(o).reduce((a,b)=>a+b,0),pt=ttl(PS),dn=catDonut(rows,tot),hd=mk('div','cth'),hl=mk('div');if(dn)Dl.appendChild(dn);
 hl.append(mk('b','',won(tot)),mk('span','',(dper==='m'?'':nm+' · ')+rows.reduce((a,r)=>a+r[1].length,0)+'건'));hd.appendChild(hl);
 if(pt){const cmp=(lb,df)=>mk('span','ctd '+(df>0?'up':df<0?'dn':''),lb+'보다 '+(df?(df>0?'▲ ':'▼ ')+won(Math.abs(df)):'같음'));hd.appendChild(CM?rollUp(cmp('지난달 이맘때',ttl(CM.n)-ttl(CM.p)),cmp('지난달 전체',tot-pt)):cmp('지난달',tot-pt))}Dl.appendChild(hd);
 const L=mk('div','dcl');
 rows.forEach(([k,v,sum])=>{const on=dsel===k,r=mk('button','dcr'+(on?' on':''));r.type='button';
  const m=mk('div','dcm'),e=mk('div','dce');m.append(mk('b','dcn',catNm(k)),mk('small','',v.length+'건'+(tot>0?' · '+Math.round(sum/tot*100)+'%':'')));e.appendChild(mk('b','dca',won(sum)));
  if(pt){const df=CM?(CM.n[k]||0)-(CM.p[k]||0):sum-(PS[k]||0),no=PS[k]==null;e.appendChild(mk('span','ctd '+(no?'':df>0?'up':df<0?'dn':''),no?'지난달 없음':(CM?'이맘때 ':'지난달 ')+(df?(df>0?'+':'-')+manW(Math.abs(df)):'같음')))}
  r.append(mk('i','ici',catIc(k)),m,e);r.onclick=()=>{dsel=on?'':k;rDet()};L.appendChild(r);
  if(on){const box=mk('div','dcx'),u=mk('div','u3'),SH={};/* 11.57 한 건이면 한 줄(가게·날짜·금액), 여러 건이면 가게 합계 아래 날짜 줄 */v.forEach(x=>{(SH[shN(x)]||(SH[shN(x)]=[])).push(x)});
   Object.entries(SH).sort((a,b)=>sm(b[1])-sm(a[1])).forEach(([sn,G])=>{const many=G.length>1;if(many){const hh=mk('div','u3r');hh.append(mk('b','',sn),mk('span','u3m',G.length+'건'),mk('span','amt',won(sm(G))));u.appendChild(hh)}
    G.sort((a,b)=>a.date<b.date?1:-1).forEach(x=>{const d=mk('div','u3r'+(many?' sb':'')),dt=x.date.slice(5).replace('-','/');if(!many)d.appendChild(mk('b','',sn));d.append(mk('span','u3m',dt+(x.spx?' · 나눔 '+x.spx:'')+(x.memo?' · '+x.memo:'')),mk('span','amt',won(x.amt)));d.onclick=()=>detOpen(x);u.appendChild(d)})});
   box.appendChild(u);L.appendChild(box)}});
 Dl.appendChild(L);
 const gone=Object.entries(CM?CM.p:PS).filter(([k,v])=>v&&!rows.some(r=>r[0]===k)).sort((a,b)=>b[1]-a[1]);
 if(pt&&gone.length)Dl.appendChild(mk('div','dcg','지난달'+(CM?' 이맘때':'')+'에만 있던 분류: '+gone.map(([k,v])=>catNm(k)+' '+manW(v)).join(', ')))}
/* v10.51 세부내역 '일자별': 고른 기간의 지출+수입을 날짜별로 묶어 최신 날짜부터 (자동 입력 확인용) */
let dsv=(()=>{try{return localStorage.getItem('dsv')||'c'}catch(e){return 'c'}})();
const setDsv=v=>{dsv=v;try{localStorage.setItem('dsv',v)}catch(e){}rDet()};
/* 12.6 세부내역의 수입 글: 별도수입(딸 용돈 등)은 위 파란 카드처럼 수입 합계에서 빼고 따로 적음 */
const inTx2=L=>{const s=k=>L.reduce((a,x)=>a+(x.type==='in'&&(inKind(x)==='own')===k?x.amt||0:0),0),h=s(false),o=s(true);return(h?' · 수입 +'+won(h):'')+(o?' · 별도수입 +'+won(o):'')};
let dfuO=false;/* 11.71 '앞으로 나갈 돈'을 펼쳤는지 */
function rDetDays(ym,P1){const pf=x=>perOk(x,ym);
 const I=by('t').map(i=>({id:i,...D[i]})).filter(x=>x.type==='in'&&x.date&&pf(x));
 const R=P1.concat(I).filter(x=>x.date).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:a.id>b.id?-1:0));
 const so=P1.reduce((s,x)=>s+x.amt,0),si=inTx2(I);
 const Dl=$('#dl');Dl.innerHTML='';
 const hd=mk('div','cth'),hl=mk('div');hl.append(mk('b','',won(so)),mk('span','','지출'+si));hd.appendChild(hl);Dl.appendChild(hd);
 if(!R.length){Dl.appendChild(mk('div','empty','이 기간에 내역이 없어요.'));return}
 const WK='일월화수목금토',G=[];R.slice(0,400).forEach(x=>{const g=G[G.length-1];if(g&&g.d===x.date)g.L.push(x);else G.push({d:x.date,L:[x]})});
 /* v11.29 날짜마다 타일 하나(날짜 · 요일 · 그날 합계, 안에 내역 줄) */
 const day=({d,L},to)=>{const dt=new Date(d+'T00:00:00'),out=L.filter(x=>x.type!=='in').reduce((s,x)=>s+x.amt,0),inc=L.filter(hhIn).reduce((s,x)=>s+x.amt,0),own=L.filter(x=>x.type==='in'&&!hhIn(x)).reduce((s,x)=>s+x.amt,0),box=mk('div','dday'+(d===TD()?' today':'')),hh=mk('div','ddh'),hl=mk('div','ddd');
  hl.append(mk('b','',(+d.slice(5,7))+'월 '+(+d.slice(8))+'일'),mk('span','ddw'+(dt.getDay()===0?' sun':dt.getDay()===6?' sat':''),WK[dt.getDay()]+'요일'));if(d===TD())hl.appendChild(mk('span','ddt','오늘'));
  const hr=mk('div','dds');if(out)hr.appendChild(mk('span','','−'+won(out)));if(inc)hr.appendChild(mk('span','in','+'+won(inc)));if(own)hr.appendChild(mk('span','in','별도 +'+won(own)));hh.append(hl,hr);box.appendChild(hh);
  L.forEach(x=>{const r=mk('div','ddi uic'),w=mk('div','it'),inn=x.type==='in';w.appendChild(mk('b','',(inn?(fromOf(x)||catX(x)):(x.shop||catX(x)))));
   const tg=mk('div','tag'),sp=spTx(x);if(inn)tg.appendChild(mk('span','ddc in',hhIn(x)?'수입':'별도수입'));else if(!sp)tg.appendChild(mk('span','ddc',catX(x)));/* 11.91 나눈 결제는 두 분류를 뒤에 금액과 같이 적으니 앞 분류를 또 안 적음 */
   const nt=[inn?[whoNm(whoTo(x)),x.why||catX(x)].filter(Boolean).join(' · '):'',sp,x.memo,hbTx(x),rfTx(x)].filter(Boolean).join(' · ');if(nt)tg.appendChild(mk('span','ddm',nt));w.appendChild(tg);
   r.onclick=()=>detOpen(x);r.append(icS(txIc(x)),w,mk('div','amt'+(inn?' in':''),(inn?'+':'')+won(x.amt)));box.appendChild(r)});
  to.appendChild(box)};
 /* 11.71 이번 달은 오늘부터 아래로. 아직 안 나간 돈(고정비 등)은 맨 위 한 줄로 접고, 누르면 가까운 날부터 펼침 */
 const t=TD(),FU=dper==='m'&&ym===t.slice(0,7)?G.filter(g=>g.d>t).reverse():[],PA=G.filter(g=>!FU.includes(g));
 if(FU.length){const F=FU.flatMap(g=>g.L),o=F.filter(x=>x.type!=='in'),s=L=>L.reduce((a,x)=>a+x.amt,0),fi=s(F)-s(o),w=mk('div','dfw'+(dfuO?' on':'')),b=mk('button','dfu'),am=mk('b');b.type='button';b.setAttribute('aria-expanded',dfuO);
  if(o.length)am.appendChild(mk('span','',won(s(o))));if(fi)am.appendChild(mk('span','in','+'+won(fi)));b.append(mk('span','',o.length?'📌 앞으로 나갈 돈 '+o.length+'건':'💰 앞으로 들어올 돈'),am,mk('i','',dfuO?'▴':'▾'));b.onclick=()=>{dfuO=!dfuO;rDet()};w.appendChild(b);if(dfuO)FU.forEach(g=>day(g,w));Dl.appendChild(w);if(!PA.length)Dl.appendChild(mk('div','empty','오늘까지는 내역이 없어요.'))}
 PA.forEach(g=>day(g,Dl));
 if(R.length>400)Dl.appendChild(mk('div','empty','최근 400건만 보여요. 위에서 기간을 좁혀 보세요.'))}
/* v10.8 세부내역 검색: 검색어·금액이 있으면 분류별 묶음 대신 찾은 내역을 날짜순으로 바로 보여줌 (수입 포함) */
function rDetFind(ym,match){const pf=x=>perOk(x,ym);
 const R=by('t').map(i=>({id:i,...D[i]})).concat(...detFx(ym)).filter(x=>x.date&&pf(x)&&match(x)).sort((a,b)=>{const so=$('#dqs').value,dd=a.date<b.date?1:a.date>b.date?-1:0;return so==='h'?(b.amt||0)-(a.amt||0)||dd:so==='l'?(a.amt||0)-(b.amt||0)||dd:so==='o'?-dd:dd});
 const so=R.filter(x=>x.type!=='in').reduce((s,x)=>s+x.amt,0),si=inTx2(R);
 const hasQ=!!$('#dq').value.trim();$('#dt').textContent=(hasQ?'검색 결과 ':perNm(ym)+' ')+R.length+'건';/* 12.6 합계는 아래 줄에(버튼에 밀려 잘려 안 보였음) */
 const Dl=$('#dl');Dl.innerHTML='';const hd=mk('div','dqh'),cl=mk('button','',hasQ?'검색 지우기':'닫기');
 hd.appendChild(mk('span','','지출 '+won(so)+si+' · '+perNm(ym)+(hasQ?'에서 찾았어요':' 내역 · '+$('#dqs').selectedOptions[0].text)+(dper!=='r'?' · 옛날 내역은 "기간"을 고르세요':'')));
 cl.onclick=dqClear;hd.appendChild(cl);Dl.appendChild(hd);
 if(!R.length)Dl.appendChild(mk('div','empty','찾는 내역이 없어요.'));
 R.slice(0,300).forEach(x=>{const r=mk('div','item uic'),w=mk('div','it');const inn=x.type==='in';w.appendChild(mk('b','',(inn?fromOf(x):x.shop)||catX(x)));/* 12.6 수입은 준 사람(할머니 등)·받은 사람·준 이유까지 보이고 찾아짐 */
  w.appendChild(mk('div','tag',[x.date.replace(/-/g,'.'),inn?whoNm(whoTo(x)):'',(inn?fromOf(x):x.shop)?catX(x):'',inn?x.why:'',x.memo].filter(Boolean).join(' · ')));w.onclick=()=>detOpen(x);
  r.append(icS(txIc(x)),w,mk('div','amt'+(x.type==='in'?' in':''),(x.type==='in'?'+':'')+won(x.amt)));Dl.appendChild(r)});
 if(R.length>300)Dl.appendChild(mk('div','empty','최근 300건만 보여요. 검색어나 기간을 더 좁혀 보세요.'))}
/* v10.69 세부내역 '금액순': 고른 기간 지출을 큰 금액부터 (할부는 매달 나눈 금액 기준) */
function rDetAmt(P1){const R=P1.slice().sort((a,b)=>(b.amt||0)-(a.amt||0)||(a.date<b.date?1:-1)),so=R.reduce((s,x)=>s+(x.amt||0),0);
 const Dl=$('#dl');Dl.innerHTML='';const hd=mk('div','cth'),hl=mk('div');hl.append(mk('b','',won(so)),mk('span','','지출 · 큰 금액부터'));hd.appendChild(hl);Dl.appendChild(hd);
 if(!R.length){Dl.appendChild(mk('div','empty','이 기간에 지출 내역이 없어요.'));return}
 R.slice(0,300).forEach((x,i)=>{const r=mk('div','item ddi uic'),w=mk('div','it');w.appendChild(mk('b','',(i+1)+'. '+(x.shop||catX(x))));
  const tg=mk('div','tag');tg.append(...(spTx(x)?[]:[mk('span','ddc',catX(x))]),mk('span','ddm',[x.date.slice(2).replace(/-/g,'.'),spTx(x),x.memo,hbTx(x),rfTx(x)].filter(Boolean).join(' · ')));w.appendChild(tg);
  w.onclick=()=>detOpen(x);r.append(icS(txIc(x)),w,mk('div','amt',won(x.amt)));Dl.appendChild(r)});
 if(R.length>300)Dl.appendChild(mk('div','empty','큰 금액 300건만 보여요.'))}
/* v10.69 '월별 비교' 보기(10.70 이름 바꿈, 10.81 '자금 흐름' — 보고서 버튼도 여기로): 한 해의 달마다 결제·사용·수입(임금·기타)과 수입 − 결제. 지난 달까지만 합계 */
function rYr(){const Y=lmo.getFullYear(),now=TD().slice(0,7);$('#lp').classList.remove('hide');$('#ln').classList.remove('hide');$('#add').textContent='+ 사용내역 추가';
 const ms=[];for(let i=1;i<=12;i++){const ym=Y+'-'+P(i),c=ledCalc(ym),o=inSum(ym);ms.push({ym,fut:ym>now,tst:isTest(ym),pay:c.pay,use:c.use,o,it:incT(o),df:incT(o)-c.pay})}
 const A=ms.filter(x=>!x.fut&&!x.tst),sm=k=>A.reduce((s,x)=>s+k(x),0),pay=sm(x=>x.pay),use=sm(x=>x.use),wg=sm(x=>x.o.wage),et=sm(x=>x.o.etc),ow=sm(x=>x.o.own),inc=incv==='w'?wg:wg+et,df=inc-pay;
 /* v10.81 위쪽도 가계부처럼 결제·사용·수입 세 칸(수입 칸은 누를 때마다 임금 ↔ 임금+기타) + 수입 − 결제 */
 $('#lm').replaceChildren(mk('small','',Y+'년'),mk('b','','자금 흐름'));$('#lhb').classList.remove('hide');$('#lhd').classList.add('hide');
 $$('#lhb .hb[data-b]').forEach(b=>b.classList.remove('on'));hbW('#hbp',pay);hbW('#hbu',use);incTg($('#hbil'));hbW('#hbim',inc);
 $('#lbd').textContent=A.length?(A.length<12?(A.length>1?+A[0].ym.slice(5)+'~':'')+ +A[A.length-1].ym.slice(5)+'월':'1년')+' 합계 · '+incN()+' − 결제 '+(df<0?'−':'+')+won(Math.abs(df)):(ms.some(x=>x.tst)?'2026년 12월부터 기록했어요':'아직 지난 달이 없어요');
 $('#yrt').textContent=Y+'년 달마다 보기';const T=$('#yrl');T.innerHTML='';
 /* 11.71 기록을 시작하기 전 달은 줄을 만들지 않음 */if(ms.some(x=>x.tst))T.appendChild(mk('div','bnote','2026년 12월부터 기록했어요.'));if(ms.every(x=>x.tst))return;
 const h=mk('div','yrr yrh');['월','결제','사용',incN(),incN()+'−결제'].forEach(t=>h.appendChild(mk('span','',t)));T.appendChild(h);
 ms.filter(x=>!x.tst).forEach(x=>{const r=mk('div','yrr'+(x.fut?' fut':'')+(x.ym===now?' now':''));
  const ic=mk('span','in',x.it?swon(x.it):'–');if(incv==='a'&&x.it&&x.o.etc)ic.appendChild(mk('small','','기타 '+swon(x.o.etc)));
  const ymS=mk('span','ym',+x.ym.slice(5)+'월');
  r.append(ymS,mk('span','',swon(x.pay)),mk('span','',swon(x.use)),ic,mk('span','df'+(x.fut||!x.it?'':x.df<0?' neg':' pos'),x.fut||!x.it?'–':(x.df<0?'−':'+')+swon(Math.abs(x.df))));
  r.onclick=()=>{lvw='s';lmo=prs(x.ym+'-01');render()};T.appendChild(r)});
 /* 11.72 맨 아래 합계(이번 달까지)와 월평균(끝난 달만 — 이번 달은 아직 바뀌니까 다음 달부터 들어감) */
 const E=A.filter(x=>x.ym<now),rng=L=>(L.length>1?+L[0].ym.slice(5)+'~':'')+ +L[L.length-1].ym.slice(5)+'월',ft=(c,nm,L,n)=>{const f=mk('div','yrr '+c),y=mk('span','ym',nm),s=k=>Math.round(L.reduce((t,x)=>t+k(x),0)/n),p=s(x=>x.pay),i=s(x=>x.it);if(L.length)y.appendChild(mk('small','',rng(L)));
  f.append(y,...(L.length?[mk('span','',swon(p)),mk('span','',swon(s(x=>x.use))),mk('span','in',swon(i)),mk('span','df'+(i<p?' neg':' pos'),(i<p?'−':'+')+swon(Math.abs(i-p)))]:[0,0,0,0].map(()=>mk('span','','–'))));T.appendChild(f)};
 if(A.length){ft('yrt','합계',A,1);ft('yrt yra','월평균',E,E.length||1)}
 T.appendChild(mk('div','bnote',(ms.some(x=>x.fut&&!x.tst)?'흐린 글씨는 아직 오지 않은 달이에요. ':'')+(A.length?'월평균은 끝난 달만 넣어 계산해요'+(E.length?'. ':'(이번 달이 끝나면 나와요). '):'')+'달을 누르면 그 달 가계부로 가요. 결제 = 통장에서 빠져나간 돈(카드는 전달 사용분), 별도수입'+(ow?' '+won(ow):'')+'(딸 용돈 등)은 빼고 계산해요.'))}
/* 11.49 이미 '미분류'로 들어온 자동 입력 중 업종이 뻔한 가게는 스스로 분류(서버의 지금 내용이 아직 미분류일 때만, 한 번씩) */
const CATFIX=new Set();
function fixUncat(){if(!loaded||verOld())return;by('t').forEach(i=>{const x=D[i];if(x.cat!=='미분류'||!x.auto||x.type!=='out'||!x.shop||CATFIX.has(i)||badShop(x.shop))return;CATFIX.add(i);if(!guessCat(x.shop))return;
 fdb.runTransaction(async tx=>{const ref=ITEMS().doc(i),sn=await tx.get(ref);if(!sn.exists)return;const y=sn.data(),c=guessCat(y.shop);if(y.cat!=='미분류'||!c)return;tx.update(ref,{cat:c})}).catch(()=>{})})}
function rUncatAl(){fixUncat();const n=by('t').filter(k=>D[k].cat==='미분류').length;if(!n)return;const w=mk('div','alert'),r=mk('div','arow'),b=mk('button','','확인');
 w.appendChild(mk('b','','📩 분류 확인이 필요한 내역 '+n+'건'));r.appendChild(mk('span','','문자로 자동 입력된 내역의 분류를 골라 주세요.'));b.onclick=openUncat;r.appendChild(b);w.appendChild(r);$('#alerts').appendChild(w)}
/* quick classify modal for auto-entered (미분류) transactions */
let ucSp={};
function openUncat(){ucSp={};let ov=$('#ucw');if(!ov){ov=mk('div');ov.id='ucw';document.body.appendChild(ov)}ov.className='on';drawUncat()}
function closeUncat(){const ov=$('#ucw');if(ov)ov.className=''}
function drawUncat(){const ov=$('#ucw');if(!ov)return;ov.innerHTML='';
 const L=by('t').filter(k=>D[k].cat==='미분류').map(k=>({id:k,...D[k]})).sort((a,b)=>a.date<b.date?1:-1).filter((x,_,A)=>!(x.hb&&A.some(y=>y.hb&&y.hb.g===x.hb.g&&y.hb.i<x.hb.i)));
 const bx=mk('div','ucb');bx.appendChild(mk('h3','','📩 분류를 골라 주세요'));
 if(!L.length){bx.appendChild(mk('div','tag','모두 분류했어요. 👍'))}
 else{bx.appendChild(mk('div','tag','고르면 바로 저장돼요. 같은 사용처는 다음부터 자동으로 이 분류가 돼요. (여러 가지 파는 쇼핑몰·마트는 매번 물어봐요)'));
  L.forEach(x=>{const row=mk('div','ucr'),inf=mk('div','uci');inf.appendChild(mk('b','',(x.shop||x.memo||'사용처 없음')));
   inf.appendChild(mk('small','',x.date.slice(5).replace('-','/')+' · '+won(x.amt)+(askShop(x.shop)?' · 매번 확인':'')+(x.hb?' · '+x.hb.n+'개월 할부 (총 '+won(x.hb.t)+')':'')));
   const sl=mk('select');sl.appendChild(mk('option','','분류 선택'));sl.firstChild.value='';
   LCV.out.filter(c=>c!=='미분류').forEach(c=>sl.appendChild(optC(c,'out')));
   sl.onchange=()=>{const c=sl.value;if(!c)return;const sh=askShop(x.shop)?'':(x.shop||'');
    by('t').forEach(k=>{const d=D[k];if(d.cat==='미분류'&&(k===x.id||(sh&&d.shop===sh)||(x.hb&&d.hb&&d.hb.g===x.hb.g)))persist(k,{...d,cat:c})});
    toast((x.shop||'내역')+' → '+catNm(c)+' 저장했어요.');drawUncat()};
   row.append(inf,sl);bx.appendChild(row);
   /* 11.81 섞인 결제: '✂ 두 가지로 나누기' → 그 줄만 펼침, '나눠서 저장'을 눌러야 저장(그 결제·할부 묶음만, 같은 가게 다른 결제는 안 바꿈) */
   const st=ucSp[x.id];if(!st){const b=mk('button','slnk ucs','✂ 두 가지로 나누기');b.type='button';b.onclick=()=>{ucSp[x.id]=spNew('');drawUncat()};bx.appendChild(b)}
   else{const w=mk('div','ucsp');w.appendChild(spBox(st,x.amt,drawUncat));const sb=mk('div','sbt'),no=mk('button','','하나로 고르기'),ok=mk('button','pri','나눠서 저장');
    no.onclick=()=>{delete ucSp[x.id];drawUncat()};ok.onclick=()=>{if(st.c[0]===st.c[1]){toast('두 분류를 다르게 골라 주세요.');return}const sp={r:st.r,c:[...st.c]};
     by('t').forEach(k=>{const d=D[k];if(k===x.id||(x.hb&&d.hb&&d.hb.g===x.hb.g))persist(k,{...d,cat:spCat(sp),sp})});delete ucSp[x.id];toast((x.shop||'내역')+' → '+spTx({...x,sp})+'로 나눴어요.');drawUncat()};
    sb.append(no,ok);w.appendChild(sb);bx.appendChild(w)}})}
 const cl=mk('button','pri','닫기');cl.onclick=closeUncat;bx.appendChild(cl);
 ov.onclick=e=>{if(e.target===ov)closeUncat()};ov.appendChild(bx)}
/* 11.8 고정비 겹침 정리: 이미 들어온 결제 내역이 고정비·별도 항목과 같은 돈이면 위쪽 알림 → '같은 결제'면 그 항목 '결제 확인'으로 합치고 내역은 지움(삭제 전 백업)
   11.68 이름은 다르고 금액만 같은 것(fxHit의 ask)도 여기서 하나씩 물어봄. '같은 결제'로 고른 가게는 그 고정비의 '결제 알림 사용처'(kw)에 넣어 다음부터 알아서 확인 */
const fxAsk=(x,shop)=>isBk(x)?fxHit({amt:x.amt,card:'',cancel:false,bk:true},shopClean(tossOf(x.raw).shop),x.date,false):fxHit({amt:x.amt,card:x.card||x.dc?coNm(txCo(x)):'',...(x.dc?{dc:true}:{}),cancel:false},shop,x.date,!x.card&&!x.dc);
function fxOvList(){const L=[],used=new Set(),lim=ymAdd(TD().slice(0,7),-1);by('t').forEach(i=>{const x=D[i];if(x.type!=='out'||!(x.card||x.dc||isLp(x)||isBk(x))||!x.date||x.date.slice(0,7)<lim||x.hb||x.ovNo)return;
 const h=fxAsk(x,x.shop||'');/* 11.83 이미 확정한 관리비(hand)·토스 통장 결제는 이미 확인된 달이어도 물어봄 */if(!h||h.dup&&!h.hand&&!isBk(x)||!h.dup&&!h.ask&&x.card&&!isBk(x)&&!h.o.pc&&!(D[h.o.id]&&D[h.o.id].kw))return;const k=h.o.id+'|'+h.ym;if(used.has(k))return;used.add(k);L.push({i,x,h})});return L}
function kwAdd(o,shop){const s=String(shop||'').trim();if(o.ym||kwN(s).length<2||s==='(사용처 미확인)'||badShop(s)||askShop(s)||nmHit(o,s,false))return false;o.kw=[o.kw,s.replace(/[,，]/g,' ')].filter(Boolean).join(', ');return true}
function rFxOvAl(){if(!loaded||view!=='led'||verOld())return;const L=fxOvList();if(!L.length)return;const w=mk('div','alert twa');
 w.appendChild(mk('b','','📌 고정비와 같은 결제인지 봐 주세요 '+L.length+'건'));
 L.forEach(({i,x,h})=>{const r=mk('div','arow'),s=mk('span','',x.date.slice(5).replace('-','/')+' '+(x.shop||catX(x))+' '+won(x.amt)),a=mk('button','','같은 결제'),n=mk('button','','다른 결제');
  s.appendChild(mk('small','',fxNm(h.o.id)+' '+won(h.o.a)+(h.dup?'으로 이미 확정했어요':h.o.a===x.amt?'과 금액이 같아요':' 결제일 수 있어요')+' · 같은 결제면 한 번만 더해요'));
  a.onclick=()=>{delBackup();trash(i,()=>{if(h.dup){persist(i,null);toast('겹친 내역을 지웠어요. '+fxNm(h.o.id)+' 확정은 그대로예요.');return}const o=JSON.parse(JSON.stringify(D[h.o.id])),c=h.o.pc||!x.card||isBk(x)?'':txItem(x,cardsIn(h.ym));o.cf={...(o.cf||{}),[h.ym]:{...ptKeep(h.o.id,h.ym),d:x.date,a:x.amt,s:x.shop||'',ck:1,...(c?{c}:{}),...(x.dc?{dc:1}:{})}};const k=kwAdd(o,x.shop);persist(h.o.id,o);persist(i,null);toast(fxNm(h.o.id)+' 결제 확인으로 합쳤어요.'+(k?' 다음부터 '+x.shop+' 결제는 알아서 확인해요.':''))})};
  n.onclick=()=>{persist(i,{...x,ovNo:true});toast('다른 결제로 따로 더할게요.')};r.append(s,a,n);w.appendChild(r)});$('#alerts').appendChild(w)}
/* 11.68 예전에 금액만 같아서 다른 결제가 고정비·현금 항목 '결제 확인'으로 들어간 것 찾기(그만큼 지출에서 빠져 있음) + 결제가 아닌 문자(승인 거절·충전 등)로 들어간 내역.
   확인한 것은 cf[ym].ck / t.npk 로 표시해 다시 묻지 않음 */
function cfOdd(){const L=[],lim=ymAdd(TD().slice(0,7),-2);[...by('f'),...by('m')].forEach(id=>{const o=D[id];if(o.g==='card')return;Object.keys(o.cf||{}).forEach(ym=>{const c=cfV(id,ym);if(ym<lim||!c||!c.s||!(c.a>0)||c.m||c.b||c.ck||c.pt||c.s==='(사용처 미확인)')return;
  const x={id,...o},vx=id[0]==='m',base=vx?o.a:(curV(o,ym)||{}).a;if(c.a!==base||nmHit(x,c.s,vx)||fxKnew(id,c.s,ym)||(pcRaw(x,ym)&&fxKin({id,x},c.s)==='y'))return;L.push({id,ym,c})})});return L}
function rCfAl(){if(!loaded||view!=='led'||verOld())return;const L=cfOdd(),lim=ymAdd(TD().slice(0,7),-2),N=by('t').filter(i=>{const x=D[i];return x.auto&&x.raw&&x.type==='out'&&!x.npk&&!x.hb&&(x.date||'')>=lim&&noPay(x.raw)});
 // 11.83 토스 통장 결제가 카드 지출로 들어간 것(고정비와 같은 결제인지 묻는 중이면 그쪽 먼저)
 let K=by('t').filter(i=>{const x=D[i];return x.type==='out'&&x.card&&!x.hb&&(x.date||'')>=lim&&(!x.bkNo&&isBk(x)||!x.dcNo&&!isBk(x)&&dcOf(x.raw))});if(K.length){const ov=new Set(fxOvList().map(o=>o.i));K=K.filter(i=>!ov.has(i))}
 if(!L.length&&!N.length&&!K.length)return;
 const w=mk('div','alert twa');w.appendChild(mk('b','','🔎 잘못 들어간 결제인지 봐 주세요 '+(L.length+N.length+K.length)+'건'));
 const row=(t,m,b1,f1,b2,f2)=>{const r=mk('div','arow'),s=mk('span','',t),a=mk('button','',b1),b=mk('button','',b2);s.appendChild(mk('small','',m));a.onclick=f1;b.onclick=f2;r.append(s,a,b);w.appendChild(r)};
 L.forEach(({id,ym,c})=>row(c.d.slice(5).replace('-','/')+' '+c.s+' '+won(c.a),fxNm(id)+' '+mmOf(ym)+'월 결제로 들어갔어요','다른 결제',()=>{const o=JSON.parse(JSON.stringify(D[id])),cid=pcAt({id,...o},ym);delete o.cf[ym];persist(id,o);
   const t=txId(c.d,c.a,c.s);if(!D[t])persist(t,{type:'out',amt:c.a,cat:guessCat(c.s)||'미분류',date:c.d,memo:'',shop:c.s,auto:true,card:!!cid,...(cid?{cn:itCo(D[cid])}:c.dc?{dc:true}:c.bk?{}:{lp:true}),ovNo:true,pv:APP_VERSION});toast(c.s+' '+won(c.a)+'을 지출로 옮겼어요. '+fxNm(id)+' 결제 확인은 지웠어요.')},
  '맞아요',()=>{const o=JSON.parse(JSON.stringify(D[id]));o.cf[ym]={...o.cf[ym],ck:1};kwAdd(o,c.s);persist(id,o);toast('그대로 둘게요.')}));
 N.forEach(i=>{const x=D[i];row(x.date.slice(5).replace('-','/')+' '+(x.shop||catX(x))+' '+won(x.amt),unInv(x.raw).replace(/\[Web발신\]/g,'').replace(/\s+/g,' ').trim().slice(0,40),'지우기',()=>{delBackup();trash(i,()=>persist(i,null));toast('지웠어요.')},'맞는 지출',()=>{persist(i,{...x,npk:1});toast('그대로 둘게요.')})});
 K.forEach(i=>{const x=D[i];if(!isBk(x)){row(x.date.slice(5).replace('-','/')+' '+(x.shop||catX(x))+' '+won(x.amt),'체크카드 알림인데 신용카드로 들어가 있어요','체크카드로',()=>{const y={...x,card:false,dc:true};delete y.bm;persist(i,y);toast('체크카드로 바꿨어요. 쓴 달에 바로 결제한 것으로 계산해요.')},'신용카드예요',()=>{persist(i,{...x,dcNo:1});toast('그대로 둘게요.')});return}row(x.date.slice(5).replace('-','/')+' '+(x.shop||catX(x))+' '+won(x.amt),'통장에서 바로 나간 결제인데 카드 지출로 들어갔어요','통장 결제로',()=>{const y={...x,card:false,shop:shopClean(tossOf(x.raw).shop)||x.shop};['cn','bm'].forEach(k=>delete y[k]);if(y.cat==='미분류')y.cat=guessCat(y.shop)||y.cat;persist(i,y);toast('통장에서 나간 지출로 바꿨어요. 카드 결제금액에서는 빠져요.')},'카드가 맞아요',()=>{persist(i,{...x,bkNo:1});toast('그대로 둘게요.')})});
 $('#alerts').appendChild(w)}
/* 11.43 중복 결제(사용자 2026-12-21: 같은 금액·같은 시간·같은 사용처면 확인)
   twSame: 이미 있는 내역 x와 새 알림이 '같은 알림'인지(가족카드로 두 폰에 온 것·문자+카톡) → 같으면 예전처럼 조용히 1건 */
const twP=x=>x.raw?parseCard(x.raw):null;
const twMin=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
/* 11.48 가족카드 문자는 폰마다 글 모양(줄바꿈·띄어쓰기·이름)이나 누적금액이 다를 수 있어 글이 다르다고 따로 넣지 않음(사용자 2026-12-22: 2건이 4건으로 들어감).
   시각이 같으면 같은 결제. 누적금액이 딱 이번 금액만큼 차이 날 때만 정말 두 번 결제된 것으로 봄(→ '중복 결제 의심'에서 확인) */
function twSame(x,text){const a=twP(x),b=parseCard(text||'');if(!a||!b)return true;const c=a.cum&&b.cum;
 if(a.time&&b.time&&a.time!==b.time)return!!c&&a.cum===b.cum&&Math.abs(twMin(a.time)-twMin(b.time))<=5;
 return!(c&&Math.abs(a.cum-b.cum)===b.amt)}
/* 확인할 짝: 같은 날·금액·사용처(잘린 이름 포함)인데 시각이 5분 이내이거나 시각을 모르는 것(직접 입력). 시각이 5분 넘게 다르면 따로 산 것으로 봄. dk=[id] = '둘 다 맞아요'로 확인한 짝 */
const twShop=(a,b)=>{const p=kwN(a),q=kwN(b);return!!p&&!!q&&(p===q||(Math.min(p.length,q.length)>=3&&(p.startsWith(q)||q.startsWith(p))))};
function twList(){const lim=ymd(new Date(Date.now()-60*864e5)),G={},L=[],used=new Set();
 by('t').forEach(i=>{const x=D[i];if(x.type!=='out'||x.hb||!(x.amt>0)||!x.date||x.date<lim)return;const k=x.date+'|'+oAmt(x);(G[k]=G[k]||[]).push(i)});
 Object.values(G).filter(g=>g.length>1).forEach(g=>g.forEach((i,n)=>g.slice(n+1).forEach(j=>{const x=D[i],y=D[j];if(used.has(i)||used.has(j)||!twShop(x.shop,y.shop)||(x.dk||[]).includes(j)||(y.dk||[]).includes(i))return;
  const a=(twP(x)||{}).time,b=(twP(y)||{}).time;if(a&&b&&Math.abs(twMin(a)-twMin(b))>5)return;used.add(i);used.add(j);L.push([i,j])})));
 return L.sort((a,b)=>D[a[0]].date<D[b[0]].date?1:-1)}
// 남길 것: 알림 원문이 있는 쪽 > 분류를 고른 쪽 > 메모가 있는 쪽. 지우는 쪽에만 있는 분류·메모는 옮겨 줌
function twDel(i,j){const sc=x=>(x.rf?8:0)+(x.raw?4:0)+(x.cat&&x.cat!=='미분류'?2:0)+(x.memo?1:0);const[k,r]=sc(D[j])>sc(D[i])?[j,i]:[i,j],o={...D[k]},x=D[r];let ch=false;
 if(o.cat==='미분류'&&x.cat&&x.cat!=='미분류'){o.cat=x.cat;ch=true}if(!o.memo&&x.memo){o.memo=x.memo;ch=true}
 delBackup();trash(r,()=>{if(ch)persist(k,o);persist(r,null)});toast('한 건만 남겼어요. '+(o.shop||'')+' '+won(o.amt))}
function rTwinAl(){if(!loaded||(view!=='led'&&view!=='sch')||verOld())return;const L=twList();if(!L.length)return;const w=mk('div','alert twa');
 w.appendChild(mk('b','','👀 중복 결제 의심 '+L.length+'건'));
 const how=x=>{const p=twP(x);return[p&&p.time||'',x.auto?'자동 입력':'직접 입력',x.card&&txCo(x)?coNm(txCo(x)):''].filter(Boolean).join(' ')};
 L.forEach(([i,j])=>{const x=D[i],y=D[j],r=mk('div','arow'),s=mk('span','',(x.shop||catX(x))+' '+won(x.amt)+' × 2건'),a=mk('button','','한 건 지우기'),b=mk('button','','둘 다 맞아요');
  s.appendChild(mk('small','',x.date.slice(5).replace('-','/')+' · ① '+how(x)+' · ② '+how(y)));
  a.onclick=()=>twDel(i,j);b.onclick=()=>{persist(j,{...D[j],dk:[...new Set([...(D[j].dk||[]),...by('t').filter(k=>k!==j&&D[k].date===y.date&&D[k].amt===y.amt&&twShop(D[k].shop,y.shop))])]});toast('두 건 모두 그대로 둘게요.')};r.append(s,a,b);w.appendChild(r)});$('#alerts').appendChild(w)}
function rAcadAl(){if(view!=='led'||lvw!=='s'||!loaded)return;let no='';try{no=localStorage.getItem('acadNo')||''}catch(e){}if(no)return;if(by('f').some(i=>/학원/.test(D[i].nm||'')))return;
 const w=mk('div','alert'),r=mk('div','arow'),b=mk('button','','학원비 추가'),x=mk('button','','닫기');
 w.appendChild(mk('b','','🎓 고정비에 학원비를 추가할까요?'));r.appendChild(mk('span','','매달 1일 · '+LPN+' · 금액만 입력하면 돼요.'));
 b.onclick=()=>{openSheet('fx');$('#fkd').value='edu';fkPick('edu');$('#fd').value=1;$('#fpc').value='lp';setTimeout(()=>$('#a').focus(),80)};
 x.onclick=()=>{try{localStorage.setItem('acadNo','1')}catch(e){}w.remove()};r.append(b,x);w.appendChild(r);$('#alerts').appendChild(w)}
