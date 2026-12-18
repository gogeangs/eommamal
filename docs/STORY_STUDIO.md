# AI로 동화책 만들기

[관리자 화면](https://gogeangs.github.io/eommamal/#admin)에서 **새 동화 등록 → AI로 동화책 만들기**를 선택합니다. 직접 등록과 파일 백업은 생성 서버 없이도 사용할 수 있습니다.

## 처음 한 번 설정하기

사이트 배포와 생성 서버 배포는 별개입니다. 서버를 배포하지 않으면 연결 확인 단계에서 멈춥니다. 키를 채팅, 사이트 입력창, 저장소, 프런트엔드 환경 변수에 넣지 마세요.

1. [Firebase 프로젝트](https://console.firebase.google.com/project/eommamal/overview)의 결제 계정과 Blaze 요금제 사용을 확인합니다. 실제 비용이 발생할 수 있습니다. Firestore와 Authentication은 기존 설정을 유지하고 관리자 계정의 UID에 해당하는 문서가 `admins/{uid}`에 있는지 확인합니다.
2. 삽화 포함 서버 게시를 쓰려면 [Storage](https://console.firebase.google.com/project/eommamal/storage)를 열고 기본 버킷을 준비한 뒤 함수를 배포합니다. 앱의 직접 쓰기나 전체 공개 권한을 열 필요가 없습니다. 함수 서비스 계정에 해당 버킷의 객체 생성·조회 및 Firestore 읽기·쓰기 권한이 필요합니다.
3. [OpenAI 프로젝트](https://platform.openai.com/api-keys)에서 API 결제와 모델 권한을 확인하고 전용 비밀 키를 준비합니다. 서버는 GPT-6.1 Terra와 GPT-Image-2.6 Flare를 사용합니다.
4. Node.js 22와 Firebase CLI가 설치된 환경에서 저장소 최상위 폴더를 열어 다음을 실행합니다. 비밀 키는 두 번째 명령의 비공개 입력창에서만 입력합니다.

```sh
firebase login
firebase functions:secrets:set OPENAI_API_KEY --project eommamal
npm ci --prefix story-server
firebase deploy --only functions:story-studio --project eommamal
```

이 명령은 서울 리전의 storyStudio 함수를 배포합니다. 기존 앱의 Firestore 규칙이나 다른 함수는 배포하지 않습니다. 키를 교체할 때는 비밀 등록과 함수 배포를 반복합니다.

## 운영

- 관리자 로그인 후 월 한도를 설정합니다. 기본 0원은 유료 생성 중지 상태입니다. 프로젝트 전체 공통 한도이며 매월 한국 시간 1일에 집계를 다시 시작합니다. 연결 확인은 외부 AI를 호출하지 않습니다.
- 주제와 나이, 분량, 화질을 정하고 원고를 만든 뒤 제목·본문·인물·장면을 수정합니다. 첫 그림을 승인하면 나머지 그림을 차례대로 그리고 제목과 각 쪽을 6개 언어로 번역합니다. 다른 쪽은 개별 재생성할 수 있습니다. 작업 중에는 탭을 닫지 마세요. 진행 내용은 이 탭에 임시 저장됩니다.
- 초안 저장 후 기존 번역 검사와 미리 보기에서 검토합니다. 최종 게시를 승인할 때만 새 그림을 저장소에 올리고 콘텐츠를 갱신합니다. 그림은 주소를 아는 사람이 열 수 있습니다. 게시 실패 시 이미 올린 그림은 남을 수 있으며 재시도할 때 동일한 그림은 재사용합니다.
- 월 한도는 1달러당 1,500원으로 환산한 앱 내부의 추정액입니다. 요청마다 예상액을 예약한 뒤 응답 사용량으로 조정합니다. 실제 사용량이 예약액보다 크거나 다른 앱에서 같은 키를 쓰면 실제 청구액은 한도를 넘을 수 있습니다. 환율, 세금, 서버와 저장소 요금은 별도입니다. 공급자 대시보드에서도 사용량을 확인하세요.
- 사용 기록은 Firestore의 storyBudget 컬렉션에 저장합니다. config 문서는 월 한도, 연월 문서는 누적 추정액과 예약액, 그 아래 jobs는 요청별 내역입니다. 결과를 확인할 수 없는 시간 초과는 예약액 전부를 집계합니다. 프로세스가 강제 종료되면 예약이 남을 수 있으므로 공급자 내역과 대조합니다. 이 컬렉션은 클라이언트에서 직접 읽거나 쓸 수 없게 유지합니다.
- 생성 요청에는 개인정보를 넣지 마세요. 인물 일관성과 번역 의미는 운영자가 확인합니다. 검수 자체는 기존 규칙 기반 검사입니다.

[함수 배포](https://firebase.google.com/docs/functions/get-started) · [비밀 키 관리](https://firebase.google.com/docs/functions/config-env) · [사용료](https://developers.openai.com/api/docs/pricing)
