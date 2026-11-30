const catalog = [
  { names:["페트병","투명 페트병","생수병"], title:"투명 페트병", category:"플라스틱", steps:["내용물을 비우고 물로 가볍게 헹궈 주세요.","라벨과 뚜껑을 분리해 주세요.","가능하면 찌그러뜨려 전용 수거함에 배출해 주세요."], tip:"유색 페트병은 지자체 배출 기준에 따라 플라스틱류로 분리배출할 수 있습니다." },
  { names:["플라스틱","플라스틱 용기","샴푸통"], title:"플라스틱 용기", category:"플라스틱", steps:["내용물을 비우고 이물질을 제거해 주세요.","다른 재질의 뚜껑·펌프 등은 분리해 주세요.","깨끗한 상태로 플라스틱류에 배출해 주세요."], tip:"기름이나 음식물이 심하게 묻어 세척되지 않는 제품은 일반쓰레기로 배출해야 할 수 있습니다." },
  { names:["종이컵"], title:"종이컵", category:"종이류", steps:["남은 음료를 비우고 물로 헹궈 주세요.","가능한 한 말린 뒤 종이류로 배출해 주세요."], tip:"코팅·오염 정도에 따라 재활용이 어려울 수 있으니 지역 기준을 확인해 주세요." },
  { names:["종이","박스","택배 상자","신문"], title:"종이·종이상자", category:"종이류", steps:["테이프, 송장, 비닐 등 다른 재질을 제거해 주세요.","젖거나 기름에 오염된 부분은 제거해 주세요.","접어서 차곡차곡 묶어 종이류로 배출해 주세요."], tip:"영수증·코팅 종이·사진 용지 등은 일반쓰레기로 배출하는 경우가 많습니다." },
  { names:["종이팩","우유팩","멸균팩"], title:"종이팩", category:"종이팩", steps:["내용물을 비우고 물로 헹궈 주세요.","펼쳐서 말린 뒤 종이팩 전용 수거함에 배출해 주세요."], tip:"일반 종이류와 별도 수거하는 지역이 있으니 전용 수거함을 확인해 주세요." },
  { names:["유리병","소주병","맥주병"], title:"유리병", category:"유리류", steps:["병 안의 내용물을 비우고 헹궈 주세요.","뚜껑은 재질에 맞게 분리해 주세요.","유리병류 수거함에 배출해 주세요."], tip:"깨진 유리는 유리병 수거함에 넣지 말고 신문지 등으로 감싸 안전하게 배출해 주세요." },
  { names:["캔","음료캔","통조림"], title:"금속캔", category:"금속류", steps:["내용물을 비우고 가능한 한 헹궈 주세요.","부탄가스·살충제 용기는 잔류 가스를 제거해 주세요.","금속캔류로 배출해 주세요."], tip:"가스 용기는 화기 없는 야외에서 안전하게 잔류 가스를 제거하고 지자체 안전 지침을 따라 주세요." },
  { names:["음식물","음식물쓰레기","과일 껍질","바나나 껍질"], title:"음식물쓰레기", category:"음식물", steps:["물기를 최대한 제거해 주세요.","비닐, 이쑤시개 등 이물질을 제거해 주세요.","음식물 전용 수거함 또는 종량제 방식으로 배출해 주세요."], tip:"딱딱한 뼈·조개껍데기·씨앗 등은 음식물쓰레기가 아닌 일반쓰레기로 배출하는 경우가 많습니다." },
  { names:["건전지","배터리"], title:"폐건전지", category:"전용 수거", steps:["일반쓰레기나 재활용품과 섞지 마세요.","주민센터·공동주택 등의 폐건전지 전용 수거함에 배출해 주세요."], tip:"리튬이온 배터리는 단자가 서로 닿지 않도록 절연하고 전용 수거처의 안내를 따라 주세요." },
  { names:["형광등","전구"], title:"폐형광등", category:"전용 수거", steps:["깨지지 않도록 주의해 주세요.","아파트·주민센터 등의 폐형광등 전용 수거함에 배출해 주세요."], tip:"깨진 형광등은 별도 안전 포장 후 지자체 안내에 따라 처리해 주세요." },
  { names:["비닐","과자 봉지"], title:"비닐류", category:"비닐류", steps:["내용물을 비우고 이물질을 제거해 주세요.","깨끗한 비닐류를 모아 투명 봉투 등에 담아 배출해 주세요."], tip:"음식물·기름 등으로 심하게 오염되어 세척되지 않는 비닐은 일반쓰레기로 배출해 주세요." }
];

const itemForm = document.querySelector("#item-search");
const itemInput = document.querySelector("#item-query");
const itemResults = document.querySelector("#item-results");
const localForm = document.querySelector("#local-search");
const localResults = document.querySelector("#local-results");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));
}

function renderItem(query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    itemResults.innerHTML = '<div class="no-result">검색할 품목을 입력해 주세요.</div>';
    return;
  }
  const found = catalog.find(item =>
    item.names.some(name => name.toLowerCase().includes(q) || q.includes(name.toLowerCase())) ||
    item.title.toLowerCase().includes(q)
  );
  if (!found) {
    itemResults.innerHTML = '<div class="no-result">등록된 품목을 찾지 못했어요. 다른 이름으로 검색하거나 가까운 지자체 안내를 확인해 주세요.</div>';
    return;
  }
  itemResults.innerHTML = '<article class="result-card"><div class="result-top"><span class="result-category">' +
    escapeHtml(found.category) + '</span></div><h3>' + escapeHtml(found.title) +
    ' 배출 방법</h3><ul>' + found.steps.map(step => '<li>' + escapeHtml(step) + '</li>').join("") +
    '</ul><p><strong>참고:</strong> ' + escapeHtml(found.tip) + '</p></article>';
}

itemForm.addEventListener("submit", event => {
  event.preventDefault();
  renderItem(itemInput.value);
});

document.querySelectorAll("[data-query]").forEach(button => {
  button.addEventListener("click", () => {
    itemInput.value = button.dataset.query;
    renderItem(button.dataset.query);
    document.querySelector("#search-title").scrollIntoView({ behavior:"smooth", block:"center" });
  });
});

function getRows(payload) {
  const items = payload?.data?.response?.body?.items?.item;
  if (Array.isArray(items)) return items;
  if (items && typeof items === "object") return [items];
  return [];
}

function value(row, key) {
  const result = row?.[key];
  return result === undefined || result === null || String(result).trim() === "" ? "" : String(result).trim();
}

function makeDetails(title, fields) {
  const available = fields.filter(field => field[1]);
  if (!available.length) return "";
  return '<section class="local-record"><h4>' + escapeHtml(title) + '</h4><dl>' +
    available.map(([label, text]) => '<dt>' + escapeHtml(label) + '</dt><dd>' +
      escapeHtml(text) + '</dd>').join("") + '</dl></section>';
}

function renderLocalRows(rows, province, district) {
  if (!rows.length) {
    localResults.innerHTML = '<div class="empty-state"><strong>해당 지역의 배출 정보를 찾지 못했습니다.</strong><p>' +
      escapeHtml(province + " " + district) +
      ' 데이터가 등록되어 있는지 확인해 주세요. 읍·면·동이 아닌 시·군·구 이름으로 검색해 보세요.</p></div>';
    return;
  }

  localResults.innerHTML = '<p class="result-count">검색 결과 ' + rows.length +
    '건 · 공공데이터 원본 기준</p>' + rows.slice(0, 20).map(row => {
      const area = [value(row, "SGG_NM"), value(row, "MNG_ZONE_NM"), value(row, "MNG_ZONE_TRGT_RGN_NM")]
        .filter(Boolean).join(" · ") || "지역 배출 안내";
      const general = makeDetails("일반쓰레기", [
        ["배출 방법", value(row, "LF_WST_EMSN_MTHD")],
        ["배출 요일", value(row, "LF_WST_EMSN_DOW")],
        ["배출 시간", [value(row, "LF_WST_EMSN_BGNG_TM"), value(row, "LF_WST_EMSN_END_TM")].filter(Boolean).join(" ~ ")]
      ]);
      const food = makeDetails("음식물쓰레기", [
        ["배출 방법", value(row, "FOD_WST_EMSN_MTHD")],
        ["배출 요일", value(row, "FOD_WST_EMSN_DOW")],
        ["배출 시간", [value(row, "FOD_WST_EMSN_BGNG_TM"), value(row, "FOD_WST_EMSN_END_TM")].filter(Boolean).join(" ~ ")]
      ]);
      const recycling = makeDetails("재활용품", [
        ["배출 방법", value(row, "RCYCL_EMSN_MTHD")],
        ["배출 요일", value(row, "RCYCL_EMSN_DOW")],
        ["배출 시간", [value(row, "RCYCL_EMSN_BGNG_TM"), value(row, "RCYCL_EMSN_END_TM")].filter(Boolean).join(" ~ ")]
      ]);
      const bulky = makeDetails("대형폐기물", [
        ["배출 방법", value(row, "TMPRY_BULK_WASTE_EMSN_MTHD")],
        ["배출 장소", value(row, "TMPRY_BULK_WASTE_EMSN_PLC")],
        ["배출 시간", [value(row, "TMPRY_BULK_WASTE_EMSN_BGNG_TM"), value(row, "TMPRY_BULK_WASTE_EMSN_END_TM")].filter(Boolean).join(" ~ ")]
      ]);
      const common = makeDetails("공통 안내", [
        ["수거 방식", value(row, "EMSN_PLC_TYPE")],
        ["배출 장소", value(row, "EMSN_PLC")],
        ["미수거일", value(row, "UNCLLT_DAY")],
        ["담당 부서", value(row, "MNG_DEPT_NM")],
        ["문의 전화", value(row, "MNG_DEPT_TELNO")]
      ]);
      return '<article class="local-area-card"><h3>' + escapeHtml(area) + '</h3>' +
        general + food + recycling + bulky + common + '</article>';
    }).join("");
}

localForm.addEventListener("submit", async event => {
  event.preventDefault();
  const district = document.querySelector("#district").value.trim();
  const province = document.querySelector("#province").value;
  if (!district || !province) return;

  localResults.innerHTML = '<div class="empty-state"><strong>저장된 공공데이터를 검색하고 있어요.</strong><p>잠시만 기다려 주세요.</p></div>';
  try {
    const response = await fetch("./data/waste.json", { cache:"no-store" });
    if (!response.ok) throw new Error("공공데이터 파일을 불러오지 못했습니다.");
    const payload = await response.json();
    const rows = getRows(payload);
    const normalize = text => String(text ?? "").replace(/\s/g, "").toLowerCase();
    const provinceQuery = normalize(province);
    const districtQuery = normalize(district);
    const filtered = rows.filter(row => {
      const rowProvince = normalize(value(row, "CTPV_NM"));
      const cityFields = [
        value(row, "SGG_NM"),
        value(row, "MNG_ZONE_NM"),
        value(row, "MNG_ZONE_TRGT_RGN_NM")
      ].map(normalize);
      return rowProvince === provinceQuery &&
        cityFields.some(area => area.includes(districtQuery));
    });
    renderLocalRows(filtered, province, district);
  } catch (error) {
    localResults.innerHTML = '<div class="empty-state"><strong>지역별 공공데이터를 불러오지 못했습니다.</strong><p>' +
      escapeHtml(error.message) + ' 잠시 후 다시 시도해 주세요.</p></div>';
  }
});
