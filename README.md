# tistory-command-center — 티스토리 2블로그 수익화 전략 대시보드 (3D)

내과 건강노트(`health-liver.tistory.com`) × 투자탐험가(`invest-join.tistory.com`)의 수익화 현황을 보여주는 **제로 의존성 정적 3D 대시보드**.

- **Live (GitHub Pages)**: https://choinkue.github.io/tistory-command-center/
- **데이터**: `dashboard_data.json` 하나만 덮어쓰면 자동 최신화 (실측 데이터만)
- **기술**: HTML + CSS(글래스모피즘·CSS 3D) + Vanilla JS(canvas 3D 배경) — 외부 CDN·라이브러리 0
- **클로드 코드**: 폴더를 열면 `CLAUDE.md`를 자동으로 읽는다. 매일 JSON 갱신 절차가 적혀 있다.

## 화면
1. **수익 퍼널** — 발행 → 색인 → 노출 → 클릭 → 체류·위젯 → 광고 시인성 → 예상수익 (3D 링 + 병목 + 드릴다운 + 애드센스 게이지/E-E-A-T)
2. **사일로 & 5패턴** — 허브↔위성↔위젯 오비탈 맵, 5패턴 A~E, 구조 유사도 9쌍 차트
3. **체류·벤치마킹 트렌드 레이더** — 상위 티스토리 6곳·경쟁 5곳 실측, 우리 블로그 적용 확정 기법 12
4. **오픈소스 & 피드** — 오늘의 액션 Top 3, 운영 피드, GitHub Top 5 저장소, 클로드 코드 세팅 명령, 다음 일정

## 로컬 실행
```bash
python -m http.server 8000   # http://localhost:8000
```
> `index.html` 직접 열기(`file://`)는 `fetch` 제한으로 동작하지 않는다.

## 폴더
```
index.html
assets/styles.css · assets/app.js
dashboard_data.json          ← 유일한 데이터 소스
CLAUDE.md                    ← 클로드 코드 작업 지침
README_대시보드_클로드코드_활용법.md  ← 사용자용 활용법
.nojekyll
```

## 데이터 갱신
`dashboard_data.json`의 `meta.updatedAt`·`meta.dataAsOf`와 해당 수치를 고친 뒤:
```bash
python -c "import json; json.load(open('dashboard_data.json',encoding='utf-8')); print('JSON OK')"
git add dashboard_data.json && git commit -m "data: update dashboard_data.json (YYYY-MM-DD)" && git push
```
자세한 스키마·절차는 [`CLAUDE.md`](CLAUDE.md)와 [`README_대시보드_클로드코드_활용법.md`](README_대시보드_클로드코드_활용법.md) 참고.

## 기준 데이터 (2026-12-20)
- 내과: 공개 37 · 색인 49/14 미생성 · GSC 7일 1/30(3.3%) · AdSense 거절 유지 → 2027-01-19 점검 · 2027-02-02~06 재신청 · AdSenseReady 90.4(+3.4)·E-E-A-T 28/33
- 투탐: 공개 118 · 색인 84/82(크롤링됨-미색인 44) · GSC 7일 0/31 · Active View 46.94%(목표 65%+) · 페이지당 노출 2.33 · 페이지 RPM $0.53 · AdSenseReady 89.7(+17.3)
- 출처: `work/report_1219_health.html` · `work/report_1219_invest.html` · `work/tistory_full_audit_20261219.md` · `work/blog_monetization_cc_skills_1220.md` · `work/tutom_172_ad_7day_report.md` · `work/tistory_next_login_bundle.md` · `work/tistory_post_setup_rescan_1220.md`
