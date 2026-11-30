import fs from "node:fs/promises";

const apiKey = process.env.DATA_GO_KR_API_KEY;
if (!apiKey) throw new Error("DATA_GO_KR_API_KEY secret이 설정되지 않았습니다.");

const endpoint = new URL("https://apis.data.go.kr/1741000/household_waste_info/info");
endpoint.searchParams.set("serviceKey", apiKey);
endpoint.searchParams.set("pageNo", "1");
endpoint.searchParams.set("numOfRows", "1000");
endpoint.searchParams.set("returnType", "JSON");

const response = await fetch(endpoint, { headers: { Accept: "application/json" } });
const body = await response.text();
if (!response.ok) throw new Error(`공공데이터 API HTTP 오류: ${response.status} ${body.slice(0, 300)}`);

let payload;
try {
  payload = JSON.parse(body);
} catch {
  throw new Error("API 응답이 JSON이 아닙니다. 공공데이터 API 명세와 인증키를 확인해 주세요.");
}

const serialized = JSON.stringify(payload);
if (/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE_ACCESS_DENIED|SERVICE_KEY_IS_NULL|LIMITED_NUMBER_OF_SERVICE_REQUESTS/i.test(serialized)) {
  throw new Error("공공데이터 API 인증 또는 호출 한도 오류입니다. 활용 신청 상태와 인증키를 확인해 주세요.");
}

await fs.mkdir("data", { recursive: true });
await fs.writeFile("data/waste.json", JSON.stringify({
  source: "행정안전부 생활쓰레기배출정보 조회서비스",
  fetchedAt: new Date().toISOString(),
  data: payload
}, null, 2) + "\n");
console.log("공공데이터 JSON 저장 완료");
