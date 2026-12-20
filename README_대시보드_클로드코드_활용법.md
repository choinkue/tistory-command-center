# 📊 티스토리 2블로그 수익화 전략 대시보드 — 클로드 코드 활용법

내과 건강노트 × 투자탐험가의 수익화 현황을 **3D 카드·수익 퍼널·사일로·체류 레이더·오픈소스 피드**로 보여주는 정적 대시보드입니다.
모든 수치는 `dashboard_data.json` 하나에만 들어 있고, **PC 클로드 코드가 이 파일만 덮어쓰면 대시보드가 자동 최신화**됩니다.

| 항목 | 값 |
|---|---|
| 라이브 (GitHub Pages) | https://choinkue.github.io/tistory-command-center/ |
| GitHub 저장소 (공개) | https://github.com/choinkue/tistory-command-center |
| 구글 드라이브 ZIP | `00_클로드코드_설치파일/tistory_command_center_v1.zip` |
| 데이터 기준일 | 2026-12-20 (v1.0.0 · 12/20 세팅 후 재스캔 반영) |

---

## 1. 5분 만에 열어보기

### A. 그냥 보기 (권장)
- 브라우저에서 **https://choinkue.github.io/tistory-command-center/** 를 연다. 끝.
- 상단 **3D 계정 카드**를 클릭(또는 ⇄)하면 `내과 건강노트 ↔ 투자탐험가`가 전환되고, 카드에 마우스를 올리면 3D 틸트가 기울며 빛이 따라온다.
- 아래 4개 탭으로 화면이 바뀐다.

### B. 내 PC 클로드 코드에서 열기
1. 드라이브 `00_클로드코드_설치파일`에서 `tistory_command_center_v1.zip`을 받아 압축을 푼다. (예: `C:\Users\내PC\tistory-command-center`)
2. 그 폴더를 클로드 코드(Claude Code CLI)로 연다. 폴더 안의 **`CLAUDE.md`** 를 클로드 코드가 자동으로 읽는다.
3. 로컬 미리보기:
   ```powershell
   cd C:\Users\내PC\tistory-command-center
   python -m http.server 8000
   ```
   → 브라우저에서 `http://localhost:8000/` 을 연다.
   > ⚠️ `index.html`을 파일 아이콘으로 더블클릭하면(`file://`) 브라우저 보안 때문에 `dashboard_data.json`을 못 읽는다. 반드시 위 로컬 서버나 GitHub Pages로 연다.

---

## 2. 화면 구성 (4대 화면)

| 화면 | 보여주는 것 | 핵심 데이터 |
|---|---|---|
| **① 수익 퍼널** | 발행 → 색인 → 노출 → 클릭 → 체류·위젯 → 광고 시인성 → 예상수익 7단계 3D 링 | `accounts.*.funnel[7]` · 병목 빨간 배지 · 단계 클릭 드릴다운 · **애드센스 승인 게이지 & YMYL·E-E-A-T**(내과) / **Active View 46.94% → 목표 65%+ 게이지**(투탐) |
| **② 사일로 & 5패턴** | 허브↔위성↔위젯 오비탈 맵, 5패턴(A~E) 코드, 첫 블록·H2 분포, 직전 3편 대비 구조 유사도 9쌍 | `screens.silo` · `screens.patterns` (허브 3편·위젯 3종+calculator-hub·WARN 5/9·7/9·최고 99%) |
| **③ 체류·벤치마킹** | 「체류시간·벤치마킹 트렌드 레이더」 — 상위 티스토리 6곳 실측, 내과 경쟁 5곳 계량, **우리 블로그 적용 확정 기법 12종** | `screens.benchmark` (11/22·12/07 실측, 12/20 '섞어줘' 2종 + '녹여줘' 3종 포함) |
| **④ 오픈소스 & 피드** | 오늘 적용할 액션 Top 3, 12/20 운영 피드, GitHub Top 5 저장소(★·푸시일·라이선스), 클로드 코드 세팅 명령(복사 버튼), 다음 일정 타임라인 | `screens.oss` · `screens.feed` · `keyDates` |

**계정 전환**: 상단 카드 클릭 → 모든 화면의 수치·강조색이 해당 계정 기준으로 바뀐다. (내과 = 민트, 투자탐험가 = 골드)

---

## 3. 매일 아침/저녁 3분 업데이트 (클로드 코드)

### 방법 1 — 말로 시키기 (가장 쉬움)
이 폴더를 클로드 코드로 연 상태에서 아래를 붙여넣는다:

```text
CLAUDE.md를 읽고, work/report_MMDD_health.html·work/report_MMDD_invest.html (오늘 21시 보고) 기준으로
dashboard_data.json을 갱신해줘. 바뀐 값만 표로 보여주고, 확인되는 값만 넣고, 나머지는 "확인 불가"로 둬.
검증 후 내가 확인하면 커밋·푸시해.
```

### 방법 2 — 손으로 직접 (JSON 한 파일)
1. `dashboard_data.json`을 연다.
2. 맨 위 `meta.updatedAt`(예: `2026-12-21T21:05:00+09:00`)과 `meta.dataAsOf`(`2026-12-21`)를 고친다.
3. 아래 표에 맞춰 숫자만 바꾼다.

| 바꿀 곳 | 예시 경로 |
|---|---|
| 핵심 지표 6개 | `accounts.health.kpis[0..5]` / `accounts.invest.kpis[0..5]` |
| 퍼널 7단계 | `accounts.*.funnel[0..6]` 의 `value`·`unit`·`sub`·`pct`·`status`·`bottleneck`·`note` |
| GSC·색인 | `accounts.*.metrics.gsc7` · `gsc28` · `index` |
| 광고 성과(투탐) | `accounts.invest.adPerformance` (Active View·페이지당 노출·RPM) |
| 애드센스 체크리스트(내과) | `accounts.health.adSenseApproval.checklist[]` (`done` ↔ `wait`) |
| 구조 유사도 | `screens.patterns.health.pairs[9]` · `invest.pairs[9]` |
| 오늘 완료 피드 | `screens.feed.today[]` |
| 오늘 액션 Top 3 | `screens.oss.actions[]` |

4. 저장 후 검증:
   ```bash
   python -c "import json; json.load(open('dashboard_data.json',encoding='utf-8')); print('OK')"
   ```
5. 로컬 서버(`python -m http.server 8000`)에서 새로고침해 확인 → 커밋·푸시:
   ```bash
   git add dashboard_data.json
   git commit -m "data: update dashboard_data.json (2026-12-21)"
   git push
   ```
   → 1~2분 뒤 GitHub Pages에 자동 반영.

---

## 4. 지금 데이터에 담긴 핵심 (2026-12-20 기준 · 실측만)

### 🩺 내과 건강노트
- 공개 글 **37편** · 예약 18편(12/20~1/8) · GSC 7일 **1클릭/30노출(CTR 3.3%, 10.2위)** · 28일 2/114 · 색인 **49 / 14 미생성**
- 애드센스: 2026-12-11 22:04 **'가치가 별로 없는 콘텐츠' 거절 유지** → **2027-01-19 점검 · 2027-02-02~06 재신청**
- 12/20 1회 로그인으로 세팅 완료: `/pages/terms` 신설 · `/pages/about` 패치 · 로고 **1,407,555B → 19,127B(−98.6%)** · 푸터 5링크 · 허브 3편(1/2~1/4 예약) 상호링크 · 위젯 2종(`health-checkup` #71 · `medical-cost` #68) · 404 링크(#61) 교체 · 댓글 답글 6건
- YMYL·E-E-A-T: **28/33 (84.8%)** · AdSenseReady **90.4 (+3.4, 12/20 재스캔)** · 7기둥 막대 (오탐 3건 제외 시 95.9)
- 남은 것: `og:image` 96×96 회귀(1200×630 교체) · `/tag` 죽은 태그 404 239건 정리 · E-E-A-T 보강(허브 공개 후)

### 🪙 투자탐험가
- 공개 글 **118편** · 예약 33편(12/20~1/30) · 비코인 전환 구간 **일 2발행 허용**(12/19 확정)
- GSC 7일 **0클릭/31노출(CTR 0%, 9.3위)** · 28일 9/358(2.5%) · 색인 **84 / 82 미생성**(그중 **크롤링됨-미색인 44**)
- 광고 7일(12/13~19): PV 21 · 노출 49 · **페이지당 노출 2.33**(목표 ≥1.3 충족) · **Active View 46.94%**(목표 65%+ 미달 · 직전 7일 50.00%) · 페이지 RPM $0.53 · 수입 $0.01
- 위젯 3종 + 계산기 허브: `gold-tax`(#171) · `tax-saver`(#172) · `us-stock-tax`(#170) + [calculator-hub](https://choinkue.github.io/calculator-hub/) (계산기 10종) · 모두 HTTP 200
- 12/20: `/pages/*` 4종 신설 · 로고 716,723B → 23,210B(−96.8%) · 푸터 5링크 · AdSenseReady **72.4 → 89.7 (+17.3)** · 법적 기둥 1→20/22 · 블로커 4→1(오탐) · E-E-A-T 27/33 · 노출 상위 3편(#115·#109·#107) 30% 지점 광고 블록 삽입 → **12/27 재측정**
- 남은 것: `og:image` 96×96 회귀 · `/tag` 죽은 태그 404 279건 · 이미지 alt 12/56(21%)

### 체류시간·벤치마킹 트렌드 레이더 — 우리 블로그 적용 확정 기법 12
1. 첫 화면 5요소 2. 첫 400자 즉답 3. 30초 요약 3줄 + 앵커 목차 8~10개 4. 검사 패널 클러스터(허브↔위성) 5. 인터랙티브 위젯·계산기 6. 내부 링크 2개 로드맵 동선 7. 제목 앞 10자 검색어 원형 + 숫자 1개
8. **「내 조건만 눌러보는」 3단 아코디언/분기 블록** (`<details>` 기반, 스크립트 없이 체류 +30~40초 & 댓글 질문 유도)
9. **글 말미 「카톡 저장용 1장 요약 카드」** (단톡방 공유·재방문 역유입 유도)
10. **「3문항 미니 자가진단 O/X」**
11. **「A vs B 사례 비교 타임라인」**
12. **「당장 오늘 할 일 1·2·3단계 액션 박스」**

### 오늘 적용할 액션 Top 3 (클로드 코드)
1. `Illyism/seo-skills` + `search-quality-rater` 설치 → 내과 허브 3편 모의 채점·클릭 0인 6편 제목 대안
2. 투탐 고아 58편 내부링크 후보표 (`internal-linking`, 읽기 전용)
3. `og:image` 96×96 회귀 교정 준비(1200×630 공유용 이미지) + `/tag` 죽은 링크 정리 후보표 (다음 1회 로그인)

---

## 5. 클로드 코드 스킬 세팅 (Top 5 저장소)

| 순위 | 저장소 | ★ | 푸시 | 라이선스 | 한 줄 |
|---|---|---|---|---|---|
| 1 | `Illyism/seo-skills` | 2,641 | 12-15 | MIT | 제목·리프레시·내부링크·AI 티 제거 (32스킬) |
| 2 | `coreyhaines31/marketingskills` | 67,288 | 12-17 | MIT | CRO·카피·무료 툴·분석·A/B (53스킬) |
| 3 | `AgriciDaniel/claude-seo` | 36,333 | 12-16 | MIT | 플러그인형 종합 SEO 감사·E-E-A-T (v3.0.0) |
| 4 | `everyinfra/seo-skills` | 1,824 | 12-19 | Apache-2.0 | 한국 시장(ko) 기준 SEO/GEO 워크벤치 |
| 5 | `devkindhq/search-quality-rater-skill` | 6 | 12-13 | MIT | 구글 검색품질평가 가이드로 E-E-A-T 모의 채점 |

```powershell
claude plugin marketplace add Illyism/seo-skills
claude plugin marketplace add coreyhaines31/marketingskills
claude plugin marketplace add AgriciDaniel/claude-seo
claude plugin marketplace add everyinfra/seo-skills
claude plugin marketplace add devkindhq/search-quality-rater-skill

claude plugin install illyism-seo-skills@illyism-seo-skills
claude plugin install marketing-skills@marketingskills
claude plugin install claude-seo@agricidaniel-claude-seo
claude plugin install seo-suite@everyinfra-seo-skills
claude plugin install search-quality-rater@search-quality-rater
```
설치 후 `/reload-plugins`(또는 재시작). `claude-seo`는 `/seo setup` → `/seo doctor` 먼저, 첫 테스트는 단일 페이지 명령부터.
> 대시보드 ④ 화면의 세팅 명령에는 **복사 버튼**이 있어 그대로 복사할 수 있다.

---

## 6. 자주 묻는 질문

**Q. 데이터가 안 바뀌었으면?**
`dashboard_data.json`을 고친 뒤 커밋·푸시했는지, Pages가 반영됐는지(Ctrl+F5) 확인. 로컬이면 `python -m http.server`를 켰는지 확인.

**Q. JSON을 잘못 고쳐 화면이 안 나오면?**
`git checkout dashboard_data.json`으로 되돌린다. 또는 `python -c "import json; json.load(open('dashboard_data.json'))"` 로 오류 위치를 확인. `meta.updatedAt` 형식(`2026-12-21T21:05:00+09:00`)을 지킨다.

**Q. 숫자를 어디서 가져오나?**
`meta.sources`에 11개 출처가 적혀 있다. 매일은 `work/report_MMDD_health.html`·`report_MMDD_invest.html`, GSC CSV, 애드센스 콘솔, `work/tistory_full_audit_*.md`, `work/blog_monetization_cc_skills_*.md`.

**Q. 이 대시보드가 티스토리 블로그에 글을 쓰거나 로그인하나?**
아니다. 완전한 정적 대시보드다. 티스토리·네이버 로그인·글 수정은 전혀 하지 않는다.

**Q. 모바일에서도 보이나?**
예. 390px 폭에서 가로 넘침 0으로 검증했다(카드 세로 배치·탭 가로 스크롤·오비탈 맵 축소).

---

*작성: 소라게 (@parkeunhye71) · 2026-12-20 · 이 문서는 `tistory_command_center_v1.zip`에도 포함되어 있습니다.*
