(() => {
  const form = document.querySelector('#local-search');
  const province = document.querySelector('#province');
  const district = document.querySelector('#district');
  const results = document.querySelector('#local-results');
  const submit = form.querySelector('button');
  let regions, request = 0, cache;
  const officialGuides = new Map([
    ['서울특별시 마포구', 'https://www.mapo.go.kr/site/main/content/mapo05060501']
  ]);
  function addOfficialGuide(p, d) {
    const url = officialGuides.get(`${p} ${d}`);
    if (!url) return;
    const line = document.createElement('p');
    const link = document.createElement('a');
    link.href = url;
    link.textContent = `${d} 공식 쓰레기 배출 안내`;
    line.append(link);
    results.prepend(line);
  }
  const aliases = {강원도:'강원특별자치도', 전라북도:'전북특별자치도', 제주도:'제주특별자치도', 세종시:'세종특별자치시'};
  const compact = text => String(text ?? '').replace(/\s/g, '');
  function update() {
    ++request;
    const options = regions?.[province.value]?.split(' ') || [];
    district.replaceChildren(new Option('시·군·구 선택', ''), ...options.map(name => new Option(name, name)));
    district.disabled = !options.length;
    if (options.length === 1) district.value = options[0];
    submit.disabled = !district.value;
    results.textContent = '';
  }
  province.addEventListener('change', update);
  district.addEventListener('change', () => { ++request; submit.disabled = !district.value; results.textContent = ''; });
  async function read(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
  read('./data/regions.json').then(data => { regions = data; update(); }).catch(() => {
    results.textContent = '전국 지역 목록을 불러오지 못했습니다. 페이지를 새로고침해 주세요.';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const p = province.value, d = district.value;
    if (!p || !d) return;
    const id = ++request;
    results.textContent = '배출 정보를 찾고 있습니다…';
    addOfficialGuide(p, d);
    try {
      cache ??= read('./data/waste.json').then(payload => {
        if (!payload?.data?.response?.body) throw new Error('잘못된 배출 데이터');
        return getRows(payload);
      }).catch(error => { cache = undefined; throw error; });
      const rows = (await cache).filter(row => {
        const sido = compact(row.CTPV_NM);
        if ((aliases[sido] || sido) !== p) return false;
        const sgg = compact(row.SGG_NM);
        if (p === '세종특별자치시') return true;
        return sgg === d || (d.endsWith('시') && sgg.startsWith(d) && sgg.endsWith('구'));
      });
      if (id !== request) return;
      if (!rows.length) {
        results.textContent = `${p} ${d}: 현재 공공데이터에서 배출 정보를 확인할 수 없습니다. 관할 시청·군청·구청 홈페이지에서 ‘생활폐기물 배출 안내’를 확인해 주세요.`;
        addOfficialGuide(p, d);
        return;
      }
      const pages = Math.ceil(rows.length / 20);
      const show = page => {
        renderLocalRows(rows.slice(page * 20, (page + 1) * 20), p, d);
        results.querySelector('.result-count').textContent = `전체 ${rows.length}건 · ${page + 1}/${pages}페이지 · 공공데이터 원본 기준`;
        addOfficialGuide(p, d);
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
      if (id === request) {
        results.textContent = '배출 정보를 불러오지 못했습니다. 다시 조회해 주세요.';
        addOfficialGuide(p, d);
      }
    }
  }, true);
})();
