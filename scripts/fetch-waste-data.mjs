import fs from "node:fs/promises";

const apiKey = process.env.DATA_GO_KR_API_KEY;
if (!apiKey) throw new Error("DATA_GO_KR_API_KEY secret이 설정되지 않았습니다.");

const API_URL = "https://apis.data.go.kr/1741000/household_waste_info/info";
const PAGE_SIZE = 100;
const MAX_RETRIES = 3;
const WAIT_MS = 250;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function getBody(payload) {
  const body = payload?.response?.body;
  if (!body) throw new Error("API 응답에 response.body가 없습니다.");
  return body;
}

function getRows(payload) {
  const item = getBody(payload)?.items?.item;
  if (!item) return [];
  if (Array.isArray(item)) return item;

  // 일부 공공데이터 JSON 응답은 여러 항목을 숫자형 키의 객체로 반환합니다.
  if (typeof item === "object") {
    const keys = Object.keys(item);
    if (keys.length && keys.every(key => /^\\d+$/.test(key))) {
      return keys.sort((a, b) => Number(a) - Number(b)).map(key => item[key]);
    }
    return [item];
  }
  return [];
}

async function fetchPage(pageNo) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const endpoint = new URL(API_URL);
      endpoint.searchParams.set("serviceKey", apiKey);
      endpoint.searchParams.set("pageNo", String(pageNo));
      endpoint.searchParams.set("numOfRows", String(PAGE_SIZE));
      endpoint.searchParams.set("returnType", "JSON");

      const response = await fetch(endpoint, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(30000)
      });
      const bodyText = await response.text();

      if (!response.ok) {
        throw new Error(`API HTTP 오류: ${response.status} ${bodyText.slice(0, 200)}`);
      }

      let payload;
      try {
        payload = JSON.parse(bodyText);
      } catch {
        throw new Error("API 응답이 JSON 형식이 아닙니다.");
      }

      const serialized = JSON.stringify(payload);
      if (/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE_ACCESS_DENIED|SERVICE_KEY_IS_NULL|LIMITED_NUMBER_OF_SERVICE_REQUESTS/i.test(serialized)) {
        throw new Error("공공데이터 API 인증 또는 호출 한도 오류입니다.");
      }

      const header = payload?.response?.header;
      if (header?.resultCode && !["0", "00"].includes(String(header.resultCode))) {
        throw new Error(`공공데이터 API 오류(${header.resultCode}): ${header.resultMsg || "응답 오류"}`);
      }

      return payload;
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        const delay = WAIT_MS * 2 ** (attempt - 1);
        console.warn(`페이지 ${pageNo} 요청 실패 (${attempt}/${MAX_RETRIES}). ${delay}ms 후 재시도합니다.`);
        await sleep(delay);
      }
    }
  }

  throw new Error(`페이지 ${pageNo} 수집 실패: ${lastError?.message || "알 수 없는 오류"}`);
}

// 첫 페이지에서 전체 건수와 실제 페이지 크기를 확인합니다.
const firstPayload = await fetchPage(1);
const firstBody = getBody(firstPayload);
const totalCount = Number(firstBody.totalCount);
if (!Number.isFinite(totalCount) || totalCount < 0) {
  throw new Error("API 응답에서 전체 데이터 건수(totalCount)를 확인할 수 없습니다.");
}

const rows = getRows(firstPayload);
const pageSize = Number(firstBody.numOfRows) || PAGE_SIZE;
const totalPages = Math.ceil(totalCount / pageSize);

console.log(`전체 ${totalCount.toLocaleString("ko-KR")}건 확인. 페이지당 ${pageSize}건, 총 ${totalPages}페이지를 수집합니다.`);

for (let pageNo = 2; pageNo <= totalPages; pageNo++) {
  await sleep(WAIT_MS);
  const payload = await fetchPage(pageNo);
  const pageRows = getRows(payload);
  if (pageRows.length === 0) {
    throw new Error(`${pageNo}페이지 응답에 데이터가 없어 수집을 중단했습니다. 현재 ${rows.length}건 수집됨.`);
  }
  rows.push(...pageRows);
  if (pageNo % 10 === 0 || pageNo === totalPages) {
    console.log(`진행 상황: ${pageNo}/${totalPages}페이지, ${rows.length.toLocaleString("ko-KR")}건`);
  }
}

if (rows.length !== totalCount) {
  throw new Error(`수집 건수가 맞지 않습니다. API 전체 건수: ${totalCount}, 실제 수집: ${rows.length}. 기존 데이터 파일은 변경하지 않았습니다.`);
}

// 화면(app.js)이 기존과 같은 경로로 데이터를 읽을 수 있도록 응답 구조를 유지합니다.
const outputPayload = structuredClone(firstPayload);
const outputBody = getBody(outputPayload);
outputBody.items = { ...(outputBody.items || {}), item: rows };
outputBody.numOfRows = rows.length;
outputBody.pageNo = 1;
outputBody.totalCount = totalCount;

await fs.mkdir("data", { recursive: true });
await fs.writeFile("data/waste.json", JSON.stringify({
  source: "행정안전부 생활쓰레기배출정보 조회서비스",
  fetchedAt: new Date().toISOString(),
  data: outputPayload
}, null, 2) + "\n");

console.log(`공공데이터 수집 및 저장 완료: ${rows.length.toLocaleString("ko-KR")}건`);
