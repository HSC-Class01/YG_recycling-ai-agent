# Green Guide ♻️

공공데이터를 활용해 전국의 분리배출 방법과 지역별 생활쓰레기 배출 기준을 안내하는 웹 프로젝트입니다.

## 대시보드

[대시보드 열기](https://hsc-class01.github.io/YG_recycling-ai-agent/) · [HSC-Class01 프로젝트 목록](https://github.com/HSC-Class01)

## 프로젝트 목표
- 품목 이름을 검색하면 기본 분리배출 방법을 안내합니다.
- 시·도와 시·군·구를 입력하면 지자체별 배출 요일·시간·장소 등의 정보를 검색합니다.
- 첫 버전은 검색 기반으로 구현하고, 추후 AI 자연어 검색 및 품목 인식 기능을 추가할 수 있도록 구성합니다.

## 사용 기술
- HTML, CSS, Vanilla JavaScript
- GitHub Pages: 정적 웹사이트 호스팅
- GitHub Actions: 공공데이터 API 정기 수집 및 JSON 갱신
- 행정안전부 생활쓰레기배출정보 조회서비스

## 데이터 출처
**행정안전부_생활쓰레기배출정보 조회서비스**
- [공공데이터포털 API 상세 페이지](https://www.data.go.kr/data/15155080/openapi.do)
- 전국 지자체의 생활쓰레기·음식물쓰레기·재활용품 배출 장소, 방법, 요일, 시간, 미수거일 및 관리부서 정보를 제공합니다.
- 무료 REST API이며 활용 신청 후 발급받은 인증키가 필요합니다.
- [전국생활쓰레기배출정보 표준데이터](https://www.data.go.kr/data/15025450/standard.do)

## GitHub 설정
1. 공공데이터포털에서 위 API 활용 신청을 완료하고 서비스키를 발급받습니다.
2. GitHub 저장소의 **Settings → Secrets and variables → Actions → New repository secret**으로 이동합니다.
3. Secret 이름을 `DATA_GO_KR_API_KEY`로 지정하고 발급받은 인증키를 값으로 저장합니다.
4. **Actions → Update waste data → Run workflow**를 실행합니다.
5. 성공하면 `data/waste.json` 파일이 자동 갱신되고 GitHub Pages의 지역 검색에서 해당 데이터를 사용합니다.

인증키는 소스 코드, HTML, JavaScript 또는 공개 저장소 파일에 입력하지 마세요.

## 데이터 업데이트
- GitHub Actions에서 매주 자동 업데이트하도록 설정합니다.
- 필요할 때 Actions 탭에서 수동 실행할 수 있습니다.
- 수집된 원본 JSON은 `data/waste.json`에 저장되며, 웹사이트는 이 정적 파일을 읽습니다.
- GitHub Pages는 서버 코드를 실행하지 않으므로 API 호출은 GitHub Actions에서 수행합니다.

## 로컬 실행
`index.html`을 브라우저에서 열어 품목 검색을 확인할 수 있습니다. 지역별 검색은 `data/waste.json` 파일이 있어야 작동합니다. 로컬에서 파일을 직접 열 경우 브라우저 보안 정책으로 JSON fetch가 차단될 수 있으므로 로컬 웹 서버를 이용해 주세요.

## 현재 버전의 범위와 주의사항
- 품목별 분리배출 안내는 초기 버전의 기본 안내 데이터이며 모든 품목과 지자체별 예외를 포함하지 않습니다.
- 지역별 배출정보는 공공데이터 API에 등록된 범위에서만 표시됩니다.
- 데이터 갱신 주기와 API 제공기관의 응답 상태에 따라 최신 정보 반영 시점이 달라질 수 있습니다.
- 실제 배출 전에는 관할 지자체의 최신 안내를 확인해 주세요.

## 다음 개발 단계
1. 실제 API 응답 구조와 필드명 검증
2. 시·도/시·군·구 선택 목록 및 자동완성
3. 품목 데이터 확장과 검색 정확도 개선
4. AI 기반 자연어 질문·이미지 품목 인식 추가
