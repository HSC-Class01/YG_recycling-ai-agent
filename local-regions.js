(() => {
  const form = document.querySelector('#local-search');
  const province = document.querySelector('#province');
  const district = document.querySelector('#district');
  const results = document.querySelector('#local-results');
  const submit = form.querySelector('button');
  const directory = 'https://wasteguide.or.kr/front/support/bannerCollection.do';
  const sections = {서울특별시:'01',부산광역시:'02',대구광역시:'03',인천광역시:'04',광주광역시:'05',전라남도:'05',대전광역시:'06',울산광역시:'07',세종특별자치시:'08',경기도:'09',강원특별자치도:'10',충청북도:'11',충청남도:'12',전북특별자치도:'13',경상북도:'15',경상남도:'16',제주특별자치도:'17'};
  const seoul = {
    종로구:'https://www.jongno.go.kr/Main.do?menuId=1365&menuNo=1365', 중구:'https://www.junggu.seoul.kr/content.do?cmsid=16513',
    용산구:'https://www.yongsan.go.kr/portal/main/contents.do?menuNo=200680', 성동구:'https://www.sd.go.kr/main/contents.do?key=1674',
    광진구:'https://www.gwangjin.go.kr/portal/main/contents.do?menuNo=200838', 동대문구:'https://www.ddm.go.kr/www/contents.do?key=860',
    중랑구:'https://www.jungnang.go.kr/portal/bbs/list/B0000522.do?menuNo=201471', 성북구:'https://www.sb.go.kr/www/selectBbsNttView.do?key=5927&bbsNo=91&nttNo=9502169',
    강북구:'https://www.gangbuk.go.kr/portal/bbs/B0000089/list.do?menuNo=200294', 도봉구:'https://www.dobong.go.kr/subsite/waste/Contents.asp?code=10007358',
    노원구:'https://www.nowon.kr/www/minwon/minwon4/minwon4_03/minwon4_03_02.jsp', 은평구:'https://www.ep.go.kr/www/contents.do?key=1239',
    서대문구:'https://www.sdm.go.kr/civil/type/household.do', 마포구:'https://www.mapo.go.kr/site/main/content/mapo05060501',
    양천구:'https://www.yangcheon.go.kr/site/yangcheon/ex/bbs/List.do?cbIdx=279', 강서구:'https://www.gangseo.seoul.kr/env/env010401',
    구로구:'https://www.guro.go.kr/www/contents.do?key=2694', 금천구:'https://www.geumcheon.go.kr/portal/contents.do?key=812',
    영등포구:'https://www.ydp.go.kr/www/contents.do?key=2735', 동작구:'https://www.dongjak.go.kr/portal/main/contents.do?menuNo=200589',
    관악구:'https://www.gwanak.go.kr/site/gwanak/07/10703010100002016051206.jsp', 서초구:'https://www.seocho.go.kr/site/seocho/04/10411010600002018030711.jsp',
    강남구:'https://www.gangnam.go.kr/board/waste/6/view.do?mid=ID02_011109', 송파구:'https://www.songpa.go.kr/www/contents.do?key=3153',
    강동구:'https://www.gangdong.go.kr/web/newportal/contents/gdp_005_004_010_001'
  };
  let regions, request = 0, cache, guides;
  function addGuide(p, d) {
    const direct = (p === '서울특별시' ? seoul : guides?.[p])?.[d];
    const region = sections[p];
    const panel = document.createElement('section');
    panel.className = 'local-area-card';
    const title = document.createElement('h3');
    title.textContent = `${p} ${d} 배출 안내`;
    const link = document.createElement('a');
    link.href = direct || (region ? `${directory}#city${region}` : directory);
    link.textContent = direct ? `${d} 공식 배출 안내 바로가기` : '정부 지역별 배출 안내 목록 열기';
    link.style.cssText = 'display:inline-block;padding:.65rem 1rem;background:#176b4b;color:#fff;border-radius:.5rem;font-weight:700';
    const hint = document.createElement('p');
    hint.textContent = direct ? '배출 요일과 장소는 공식 안내에서 확인해 주세요.' : `정부 안내 목록에서 ‘${d}’를 찾아보세요.`;
    panel.append(title, link, hint);
    results.prepend(panel);
  }
  const aliases = {강원도:'강원특별자치도',전라북도:'전북특별자치도',제주도:'제주특별자치도',세종시:'세종특별자치시'};
  const compact = text => String(text ?? '').replace(/\s/g, '');
  function update() {
    ++request;
    const options = regions?.[province.value]?.split(' ') || [];
    district.replaceChildren(new Option('시·군·구 선택', ''), ...options.map(name => new Option(name, name)));
    district.disabled = !options.length;
    if (options.length === 1) district.value = options[0];
    submit.disabled = !district.value;
    results.textContent = '지역을 선택하고 지역 정보 조회를 눌러 주세요.';
  }
  province.addEventListener('change', update);
  district.addEventListener('change', () => { ++request; submit.disabled = !district.value; results.textContent = ''; });
  async function read(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
  const guideData = read('./data/official-guides.json').then(data => { guides = data; }).catch(() => {});
  read('./data/regions.json').then(data => { regions = data; update(); }).catch(() => {
    results.textContent = '전국 지역 목록을 불러오지 못했습니다. 페이지를 새로고침해 주세요.';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const p = province.value, d = district.value;
    if (!p || !d) return;
    const id = ++request;
    const status = text => { results.textContent = text; addGuide(p, d); };
    status('등록된 배출 정보를 확인하고 있습니다…');
    await guideData;
    if (id !== request) return;
    status('등록된 배출 정보를 확인하고 있습니다…');
    try {
      cache ??= read('./data/waste.json').then(payload => {
        if (!payload?.data?.response?.body) throw new Error('잘못된 배출 데이터');
        return getRows(payload);
      }).catch(error => { cache = undefined; throw error; });
      const rows = (await cache).filter(row => {
        const sido = compact(row.CTPV_NM);
        if ((aliases[sido] || sido) !== p) return false;
        const sgg = compact(row.SGG_NM);
        return p === '세종특별자치시' || sgg === d || (d.endsWith('시') && sgg.startsWith(d) && sgg.endsWith('구'));
      });
      if (id !== request) return;
      if (!rows.length) { status('이 지역의 배출 일정은 위 안내 링크에서 확인해 주세요.'); return; }
      const pages = Math.ceil(rows.length / 20);
      const show = page => {
        renderLocalRows(rows.slice(page * 20, (page + 1) * 20), p, d);
        results.querySelector('.result-count').textContent = `전체 ${rows.length}건 · ${page + 1}/${pages}페이지 · 공공데이터 원본 기준`;
        addGuide(p, d);
        if (pages < 2) return;
        const nav = document.createElement('div');
        for (const [label, offset] of [['이전', -1], ['다음', 1]]) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.disabled = page + offset < 0 || page + offset >= pages;
          button.addEventListener('click', () => { show(page + offset); results.scrollIntoView({block:'start'}); });
          nav.append(button);
        }
        results.append(nav);
      };
      show(0);
    } catch {
      if (id === request) status('배출 일정은 위 안내 링크에서 확인해 주세요.');
    }
  }, true);
})();
