# 09-pjt 산출물 — 책장

명세서 **1.6 프로젝트 결과**에 맞춰 실행 화면과 제출 문서를 프로젝트 저장소 최상단의 `산출물` 폴더에 정리했습니다. 프로젝트 소스 코드는 복사하지 않고 원래 저장소 위치에 둡니다.

## 제출 항목

| 명세서 항목 | 위치 | 내용 |
| --- | --- | --- |
| 구현 소스 코드 | [`skeleton`](../skeleton/) | HTML, CSS, JavaScript, Python 서버, 제공 도서·작가·분야 데이터, 대체 표지 이미지 |
| 실행 결과 캡처 | [`screenshots/`](screenshots/) | F901–F907 요구사항별 화면 13장과 추가 기능 F908 화면 1장 |
| README.md | 현재 문서 | 주요 기능, 실행 방법, 학습 내용, 느낀 점, 화면 캡처 |
| 요구사항 분석 | [`requirement-analysis.md`](requirement-analysis.md) | 명세 요구사항과 구현 위치·확인 경로 |
| UI 조사 | [`ui-references.md`](ui-references.md) | 참고 사이트와 선택한 UI 장점 |
| Git 기록 | [`git-workflow.md`](git-workflow.md) | 요구사항별 커밋 및 GitLab 원격 저장소 |

프로젝트 이름은 명세서 예시에 맞춰 **09-pjt**로 표기했습니다. 산출물 폴더에는 제출 결과만 두고, 소스 코드는 기존 위치인 `skeleton`에 유지합니다. 작업 저장소는 [GitLab pjt_09](https://lab.ssafy.com/hyunseo0613/pjt_09)입니다.

## 주요 기능

- 제공된 도서 100권을 반응형 카드 그리드로 표시하고, 표지가 없거나 읽히지 않으면 대체 이미지를 보여줍니다.
- 제목·작가·분야 기준으로 검색하고 결과를 초기화합니다.
- 제목·작가·소개·분야를 검증해 새 도서를 등록합니다.
- 즐겨찾기 보관함, 도서 상세 모달, 전체 도서 12권 단위 페이지 이동을 제공합니다.
- GMS의 `gpt-5-nano`를 이용해 독서 노트와 창작 아이디어·플롯·문장 교정을 요청할 수 있습니다.
- 도서별 별점과 독자 감상을 남길 수 있습니다. 리뷰는 명세서 번호 요구사항에 추가한 확장 기능입니다.

## 실행 방법

Python 3.10 이상을 준비한 뒤, 저장소 최상단 `pjt_09` 폴더에서 PowerShell로 소스 폴더를 실행합니다.

```powershell
cd .\skeleton
.\venv\Scripts\Activate.ps1
python server.py
```

브라우저에서 `http://127.0.0.1:8000`을 엽니다. Python 패키지는 추가로 설치할 필요가 없습니다. Bootstrap·글꼴과 도서 표지 이미지를 불러오려면 인터넷 연결이 필요합니다. GMS 키는 저장소 루트 `.env` 설정을 사용하며 산출물 폴더에는 복사하지 않았습니다.

## 요구사항별 실행 화면

### F901 — 반응형 도서 목록과 대체 표지

![F901 데스크톱 도서 목록](screenshots/F901-book-list.png)

![F901 모바일 도서 목록](screenshots/F901-mobile-list.png)

### F902 — 제목·작가·분야 검색

![F902 제목 검색](screenshots/F902-title-search.png)

![F902 작가 검색](screenshots/F902-author-search.png)

![F902 분야 검색](screenshots/F902-category-search.png)

### F903 — 도서 등록 화면 전환

![F903 도서 등록 탭](screenshots/F903-create-tab.png)

### F904 — 필수 입력 검증과 도서 등록

![F904 필수 입력 검증](screenshots/F904-validation.png)

![F904 등록 도서가 목록 맨 앞에 표시된 화면](screenshots/F904-added-book.png)

### F905 — 즐겨찾기와 빈 상태

![F905 즐겨찾기 보관함](screenshots/F905-favorites.png)

![F905 보관 도서가 없을 때의 안내](screenshots/F905-empty-state.png)

### F906 — 도서 상세 모달과 AI 작업실

![F906 도서 상세 정보와 리뷰 모달](screenshots/F906-book-analysis-modal.png)

![F906 AI 창작 작업실](screenshots/F906-ai-writing-room.png)

### F907 — 전체 목록 페이지 이동

![F907 도서 목록 2페이지](screenshots/F907-page-2.png)

### 추가 기능 F908 — 독자 리뷰와 별점

![F908 도서 리뷰와 별점 화면](screenshots/F908-review-community.png)

F908은 PDF의 번호 지정 요구사항은 아니며, 사용자 요청에 따라 추가했습니다. 화면의 “예시 독자” 감상은 UI 흐름을 보여주기 위한 예시로, 실제 독자 리뷰가 아닙니다. 예시 리뷰 데이터는 소스 코드 복사본에 넣지 않았습니다.

## UI 참고와 적용한 장점

- [Goodreads](https://www.goodreads.com/about/us)의 책장·독자 리뷰 흐름을 보관함과 도서별 감상에 반영했습니다.
- [Bookshop.org](https://bookshop.org/)의 분야별 서가 구성을 참고해 분야 표기와 분야 검색을 적용했습니다.
- [Google Books](https://support.google.com/websearch/answer/9523832?hl=en)의 검색에서 상세 화면으로 이어지는 흐름을 검색 기준 선택과 상세 모달에 반영했습니다.

브랜드 화면을 복제하지 않고, 책 표지가 중심인 반응형 그리드와 따뜻한 종이색·짙은 초록색을 사용해 책장 서비스에 어울리도록 새로 구성했습니다. 자세한 조사 내용은 [UI 참고 조사](ui-references.md)에 있습니다.

## 학습 내용

- `createElement`, `textContent`, `DocumentFragment`, `replaceChildren`로 데이터를 화면 요소로 구성하고, 사용자 입력을 HTML로 실행하지 않도록 했습니다.
- 책 데이터, 검색 결과, 즐겨찾기, 현재 페이지 상태를 분리해 목록을 다시 그려도 기능 상태가 일관되도록 했습니다.
- AI 키를 브라우저 코드에서 분리하고 서버 환경설정으로 읽어 GMS 요청을 전달하도록 했습니다.
- 화면 캡처를 요구사항 번호와 연결해 기능별 결과를 확인할 수 있도록 정리했습니다.

## 느낀 점

검색·페이지 이동·즐겨찾기가 한 화면에서 함께 동작해도 상태가 서로 섞이지 않도록 관리하는 일이 중요했습니다. 새 도서 등록처럼 명세에 지정된 일시적 동작과 서버에 저장되는 리뷰처럼 확장 기능의 데이터 수명도 구분해야 했습니다. 기능을 늘리면서도 원래 명세 요구사항을 확인할 수 있도록 요구사항 분석, 실행 화면, Git 커밋을 함께 정리했습니다.

## GitLab 기록

요구사항별 구현 커밋과 푸시는 [GitLab 커밋 목록](https://lab.ssafy.com/hyunseo0613/pjt_09/-/commits/master)과 [Git 작업 기록](git-workflow.md)에서 확인할 수 있습니다. NF901의 GitLab 화면 캡처는 연결된 브라우저 도구가 페이지를 열지 못해 넣지 못했으며, 실제 원격 커밋 ID를 문서에 기록했습니다.
