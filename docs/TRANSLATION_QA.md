# 번역 교차 검사

사람이 모든 번역을 다 보지 않아도 되도록, 기계가 **의심스러운 번역만 골라내요.** 결과는 앱의 번역 검수 화면(`#review`)에 표시돼요.

## 무엇을 검사하나요
앱의 모든 번역 글(동화·제목·낱말·문화 카드·아이 화면·보호자 화면 문구, 언어마다 약 335개 × 6개 언어)을 검사해요. 검수 화면에서 고쳐 서버에 저장한 글도 반영해서 검사해요.

1. **규칙 검사** (무료, 키 없이 동작)
   - 빈 번역, 영어 원문이 그대로 남은 문장, 한국어 글자가 남은 문장
   - 문자 표기: 러시아어·몽골어는 키릴 문자, 우즈베크어는 라틴 문자, 중국어는 한자
   - `{name}` 같은 표시가 빠지거나 바뀐 문장
   - 원문에 비해 지나치게 길거나 짧은 문장, 물음표·느낌표, 따옴표 짝
   - 우즈베크어 o‘/g‘ 표기가 섞인 문장
   - 낱말 카드의 말이 그 쪽 본문에 안 나오는 경우 (예: 카드는 "cái ô", 본문은 "chiếc ô")
2. **AI 교차 검사** (키가 있을 때)
   - **Gemini**와 **OpenAI(GPT)**가 각각 따로 문장마다 1~5점을 매기고, 이유(한국어·영어), 고친 문장 제안, **역번역**(번역을 다시 한국어로)을 남겨요.
   - 번역을 쓴 AI(Claude)와 다른 AI가 검사해서, 같은 실수를 같이 놓칠 가능성을 줄여요.
   - 키는 하나만 있어도 돼요. 둘 다 있으면 두 의견이 크게 다른 문장도 골라내요.

## 판정
| 표시 | 뜻 | 기준 |
|---|---|---|
| 🔴 오류 | 거의 확실히 틀림 | 규칙 오류(빈칸·문자·표시 누락 등) 또는 AI 2점 이하 |
| 🟡 확인 필요 | 사람이 한 번 보면 좋음 | 규칙 경고, AI 3점, AI가 "뜻이 다르다", 두 AI 점수 차이 2점 이상 |
| (표시 없음) | 문제 없음 | 그 밖 |

검수 화면에서 **"AI가 확인 요청"** 필터를 누르면 이 문장들만 보여요. 문장마다 이유, 역번역, 제안이 나오고, **"이 문장으로 고치기"**를 누르면 제안이 입력칸에 들어가요(자동으로 고쳐지지는 않아요. 검수자가 보고 저장해야 반영돼요). 사람이 남긴 ✓·⚑ 표시와는 따로 저장돼요.

결과는 관리자 전체, 그리고 그 언어의 검수자만 볼 수 있어요(Firestore `qa/{언어}`).

## 언제 돌아가나요
GitHub Actions의 **Translation cross-check** 작업이 돌려요.
- 매일 새벽 3시 17분(한국 시간): 검수 화면에서 고친 글을 다시 검사
- 동화·낱말 글이 저장소에서 바뀌었을 때
- 직접 실행: GitHub → Actions → Translation cross-check → **Run workflow** (언어 고르기, "전부 다시 검사" 선택 가능)

**바뀌지 않은 글은 AI에 다시 보내지 않아서**, 두 번째 실행부터는 비용이 거의 들지 않아요. 결과 요약은 실행 화면(Summary)에도 나오고, 전체 보고서는 `translation-qa-report` 파일로 30일 보관돼요.

## 처음 한 번 설정 (대표님)
GitHub 저장소 → **Settings → Secrets and variables → Actions → New repository secret** 에 아래를 넣어 주세요. 키 값은 다른 곳(메신저·채팅)에 붙여 넣지 마세요.

| Secret 이름 | 어디서 받나요 | 비용 |
|---|---|---|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) → API 키 만들기 (Google 계정) | 무료 범위로 충분할 가능성이 커요 |
| `OPENAI_API_KEY` | [OpenAI Platform](https://platform.openai.com/api-keys) → Create new secret key (결제 수단 등록 필요) | 전체 한 번 검사에 수백~수천 원 |
| `FIREBASE_SERVICE_ACCOUNT` | Firebase 콘솔 → 프로젝트 설정(톱니) → **서비스 계정** → **새 비공개 키 생성** → 내려받은 JSON 파일을 메모장으로 열어 **내용 전체**를 붙여 넣기 | 무료 |

- `FIREBASE_SERVICE_ACCOUNT`가 없으면 결과가 앱에 저장되지 않고, 실행 화면의 보고서로만 볼 수 있어요.
- 서비스 계정 키는 데이터베이스 전체 권한이 있는 키예요. GitHub Secrets 말고는 어디에도 저장하지 말고, 내려받은 JSON 파일은 등록 후 지워 주세요.
- 모델을 바꾸려면 **Variables** 탭에 `GEMINI_MODEL`(기본 gemini-2.5-flash), `OPENAI_MODEL`(기본 gpt-4o-mini)을 넣으면 돼요.

## 직접 돌려 보기 (개발자)
```
node scripts/qa/check.mjs --ai=off --report=qa-report.md          # 규칙 검사만
GEMINI_API_KEY=… node scripts/qa/check.mjs --langs=mn,uz --no-write  # 일부 언어, 서버에 저장하지 않음
node scripts/qa/check.mjs --ai=mock                               # 가짜 AI로 동작 확인
```
파일: `scripts/qa/check.mjs`(전체 흐름), `rules.mjs`(규칙), `ai.mjs`(AI 검사), `firestore.mjs`(저장), `.github/workflows/translation-qa.yml`.

## 한계
- 몽골어·우즈베크어는 AI도 상대적으로 약해요. 🟡·🔴가 없다고 100% 맞는 건 아니에요.
- 아이에게 자연스러운 말투인지는 결국 원어민이 가장 정확해요. 이 검사는 **사람이 볼 문장을 줄이는 도구**예요.
