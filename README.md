# 책장 — 09-pjt

읽고 싶은 책을 찾고, 마음에 든 책을 보관하고, 독서 감상과 창작 아이디어를 나누는 작은 온라인 책장입니다. 프로젝트 명세서의 F901–F907을 모두 구현했고, 요청에 따라 AI 창작 지원과 독자 리뷰 기능도 확장했습니다.

## 실행 방법

Python 3.10 이상에서 저장소 루트 기준으로 실행합니다.

```powershell
cd skeleton
python server.py
```

브라우저에서 `http://127.0.0.1:8000`을 엽니다. Python 표준 라이브러리만 사용하므로 Python 패키지 설치는 필요하지 않습니다. Bootstrap과 글꼴을 가져올 때 인터넷 연결이 필요합니다.

## 주요 기능

- **도서 탐색:** 제공된 도서 100권을 반응형 카드로 표시하고, 표지가 비었거나 읽히지 않으면 제공된 `stack-of-books.png`를 보여줍니다.
- **검색:** 제목, 작가, 분야에서 검색하고, 검색 결과를 초기화할 수 있습니다.
- **도서 등록:** 필수 입력을 확인하고 새 작가·분야를 데이터에 추가합니다. 명세서대로 새 도서는 브라우저를 새로고침하면 사라집니다.
- **즐겨찾기:** 카드에서 책을 보관함에 담거나 빼고, 보관함 탭에서 확인합니다.
- **상세 정보와 AI 독서 노트:** 책의 표지·제목·작가·분야·소개를 모달에 표시하고 소개 내용을 바탕으로 독서 관점을 생성합니다.
- **AI 작가 작업실:** 이야기 아이디어, 플롯 구성, 문장 교정·스타일 개선을 요청합니다.
- **독자 리뷰와 별점:** 도서별 감상과 별점을 서버에 저장하고 다른 방문자와 공유합니다.
- **페이지 이동:** 전체 목록만 한 페이지 12권씩 표시합니다. 검색 결과와 보관함에는 적용하지 않습니다.

## AI 설정

명세서는 사용할 생성형 AI 서비스를 자유롭게 선택하고, 제공된 GPT API Key를 사용할 때 기능별 지정 모델을 쓰도록 안내합니다. SSAFY GMS 키를 사용할 경우 `.env.example`을 `skeleton/.env`로 복사한 뒤 `GMS_API_KEY`를 채웁니다. 서버는 이 파일을 읽어 GMS OpenAI 호환 Chat Completions API로 요청하며, 키는 브라우저에 전달하지 않습니다. 기본 모델은 `gpt-5-nano`이며, `GMS_BASE_URL`과 `GMS_MODEL`로 바꿀 수 있습니다.

```powershell
if (-not (Test-Path skeleton\.env)) { Copy-Item .env.example skeleton\.env }
cd skeleton
python server.py
```

직접 OpenAI API를 쓸 때는 `GMS_API_KEY`를 비우고 `OPENAI_API_KEY`를 설정하면 됩니다. 운영체제 환경변수는 `.env` 값보다 우선합니다. AI 요청은 사용자가 직접 버튼을 눌렀을 때만 전송되며 API 사용 요금이 적용될 수 있습니다. 독서 분석에는 책 소개만 전달하고 전체 원문을 수집하거나 저장하지 않습니다.

## 저장 범위와 제한

- 도서 원본은 제공된 JavaScript 배열이며, 추가 도서와 즐겨찾기는 현재 브라우저 메모리에만 유지됩니다.
- 리뷰는 `skeleton/data/reviews.json`에 기록됩니다. 이 파일은 로컬 실행 자료이므로 Git에서 제외됩니다.
- 리뷰는 이름과 별점만 입력하면 제출할 수 있으며, 이 학습용 구현에는 로그인, 신고, 운영자 검토 기능이 없습니다. 같은 서버를 사용하는 방문자는 등록된 감상을 함께 보게 됩니다.
- 실제 AI 응답은 GMS 또는 OpenAI API 키와 해당 모델 이용 권한이 있을 때 생성됩니다. 이 저장소에는 API 키를 포함하지 않습니다.

## 프로젝트 구조

```text
.
├── skeleton/
│   ├── index.html              # 화면 구조와 탭, 모달
│   ├── script.js               # 도서 탐색·검색·등록·즐겨찾기·AI UI
│   ├── reviews.js              # 리뷰·별점 화면
│   ├── styles.css              # 반응형 책장 UI
│   ├── server.py               # 정적 파일, AI, 리뷰 API
│   ├── stack-of-books.png      # 표지 대체 이미지
│   ├── books.js                # 제공 도서 데이터
│   ├── authors.js              # 제공 작가 데이터
│   └── categories.js           # 제공 분야 데이터
└── deliverables/
    ├── README.md               # 산출물 색인
    ├── requirement-analysis.md # 명세 분석과 대응표
    ├── ui-references.md        # 참고 사이트와 적용한 UI 장점
    ├── git-workflow.md         # 요구사항별 원격 커밋 기록
    └── screenshots/            # 요구사항별 실행 캡처
```

## 명세서 결과물

명세서 1.6 제출물을 [산출물 안내](deliverables/README.md)에 모았습니다. 요구사항별 구현 상태와 확인 화면은 [명세서 분석표](deliverables/requirement-analysis.md), 참고 사이트·선택한 장점·적용 화면은 [UI 참고 조사](deliverables/ui-references.md)에서 확인할 수 있습니다.

## Git 작업 방식

- 기존 연결 저장소의 `master`를 기본 브랜치로 사용했습니다. 요청에 따라 기능 단위로 변경하고 각 커밋을 GitLab `origin/master`에 푸시했습니다.
- 커밋 제목은 요구사항 번호와 기능 내용을 포함합니다. 도서 데이터 추가, 검색, 등록 화면, 즐겨찾기, 모달, 페이지 기능, AI, 리뷰를 각각 나누어 기록했습니다.
- 구현 커밋과 푸시 내역은 저장소의 [GitLab 커밋 페이지](https://lab.ssafy.com/hyunseo0613/pjt_09/-/commits/master)에서 확인할 수 있습니다.
- 요구사항별 커밋 ID는 [Git 작업 기록](deliverables/git-workflow.md)과 [산출물 안내](deliverables/README.md)에 정리했습니다.

## 학습 내용

- `createElement`, `textContent`, `DocumentFragment`, `replaceChildren`을 사용해 데이터로 화면을 만들고, 입력값을 HTML로 해석하지 않도록 구성했습니다.
- 책의 `authorId`와 `categoryId`를 원본 배열에 연결해 검색·카드·상세 화면에서 작가와 분야를 표시합니다.
- 검색 결과, 전체 목록, 페이지 번호를 분리해 페이지 기능이 명세서에 지정된 전체 목록에만 적용되도록 했습니다.
- API 키를 브라우저 코드에서 분리하고, 서버가 AI 요청을 전달하도록 구성했습니다.

## 느낀 점

기능이 늘어날수록 데이터 상태와 화면 상태를 구분하는 것이 중요했습니다. 검색 결과를 다시 그릴 때 즐겨찾기 표시와 페이지 번호가 함께 유지되도록 하면서, 화면을 갱신하는 함수에 현재 보기 상태를 분명히 전달해야 한다는 점을 확인했습니다. AI 기능과 리뷰를 더하면서도 원래 명세의 DOM 과제와 산출물 요구를 추적할 수 있도록 요구사항 표와 커밋 기록을 함께 정리했습니다.
