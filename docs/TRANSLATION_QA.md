# 번역 자동 검사

GitHub Actions의 Translation cross-check는 저장소에 커밋된 기본 번역만 읽습니다.
매일 한국 시간 03시 17분(예약 시각), main 콘텐츠·검사 코드 변경 시 또는 수동 실행합니다.
AI, Firebase 계정, 검수자의 초안은 사용하지 않습니다. 서버에서만 수정한 문장은 검사 대상에서 제외됩니다.

## 결과 확인

1. Actions → Translation cross-check → 성공한 실행에서 translation-qa-report 압축 파일을 내려받습니다.
2. 압축을 풀고 앱의 #review → 검사 결과 열기에서 qa-report.json을 선택합니다.
3. 언어를 선택한 뒤 자동 검사 또는 맞춤법으로 전체 분류를 모아 봅니다. 분류 탭을 누르면 일반 목록으로 돌아갑니다.
4. 본문이 달라졌다는 안내가 있으면 현재 글과 비교합니다. 수정과 승인은 검수자가 결정합니다.

보고서는 열린 화면의 메모리에만 보관합니다. 보고서 닫기 또는 새로고침으로 해제합니다.
기존 검수 파일 가져오기와 별개이며 번역과 검수 표시를 덮어쓰지 않습니다.
공개 저장소의 Actions 요약과 30일 보관 아티팩트는 공개될 수 있으므로 비공개 자료를 넣지 마세요.
배포 앱에 사전이나 보고서를 넣지 않습니다.

## 검사 범위

6개 언어 모두 빈칸, 문자 체계, 치환 기호, 문장부호, 길이, 낱말 카드와 본문 일치 등을 검사합니다.
중국어는 규칙만 적용합니다. 나머지 5개 언어는 Hunspell 사전에서 찾지 못한 단어를 확인 후보로 표시합니다.
활용형과 고유명사는 정상이어도 표시될 수 있습니다. 인명과 문화어 예외는 spell.mjs의 allowed에서 관리합니다.
오역, 어조, 연령 적합성은 따로 확인해야 합니다.

## 실행

저장소 루트에서 Node 22와 curl을 사용합니다.

```sh
npm ci
npm ci --prefix scripts/qa --ignore-scripts
node --test scripts/qa/spell.test.mjs
node scripts/qa/check.mjs --shipped --spell --ai=off --no-write --report=qa-report.md
```

일부 언어만 검사하려면 --langs=mn,uz 등을 추가합니다.
사전 설치 실패 또는 체크섬 불일치 시 검사를 실패 처리합니다.
검사 전용 npm 패키지는 scripts/qa/package-lock.json에 고정되어 있습니다.
hunspell-asm 4.0.2와 dictionary-en 4.0.0, dictionary-mn/ru/vi 3.0.0을 사용합니다.
우즈베크어는 https://github.com/u2b3k/uz-hunspell 의 고정 커밋에서 aff와 dic을 메모리로 불러와 각각 SHA-256을 확인합니다.
기존 AI·서버 모듈은 수동 실행 호환성을 위해 남아 있습니다. 내부 검사에는 위 명령을 그대로 사용하세요.
