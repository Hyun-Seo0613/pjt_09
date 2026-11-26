# 제출 산출물

이 폴더는 명세서 1.6의 제출 항목을 모아 둡니다. 전체 앱 소스는 저장소의 `skeleton/`에 있으며 실행 안내와 학습 내용은 저장소 루트 [README.md](../README.md)에 있습니다.

![책장 데스크톱 도서 목록](screenshots/F901-book-list.png)

## 산출물 목록

- [상세 명세 분석과 기능 대응표](requirement-analysis.md)
- [실제 UI 참고 사이트와 적용한 장점](ui-references.md)
- [요구사항별 GitLab 커밋 기록](git-workflow.md)
- [전체 구현 소스](../skeleton/index.html)
- [GitLab 커밋 내역](https://lab.ssafy.com/hyunseo0613/pjt_09/-/commits/master)

## 실행 결과 캡처

| 요구사항 | 실행 화면 |
| --- | --- |
| F901 도서 목록·반응형 화면 | [데스크톱](screenshots/F901-book-list.png) · [모바일](screenshots/F901-mobile-list.png) |
| F902 제목·작가·분야 검색 | [제목](screenshots/F902-title-search.png) · [작가](screenshots/F902-author-search.png) · [분야](screenshots/F902-category-search.png) |
| F903 입력 탭 전환 | [도서 등록 탭](screenshots/F903-create-tab.png) |
| F904 필수 입력 검증·추가 | [오류 표시](screenshots/F904-validation.png) · [목록 반영](screenshots/F904-added-book.png) |
| F905 즐겨찾기·빈 상태 | [보관 도서](screenshots/F905-favorites.png) · [보관함 비어 있음](screenshots/F905-empty-state.png) |
| F906 상세 정보·AI 기능 | [도서 상세 모달](screenshots/F906-book-analysis-modal.png) · [AI 작업실](screenshots/F906-ai-writing-room.png) |
| F907 전체 목록 페이지 기능 | [2페이지](screenshots/F907-page-2.png) |
| F908 추가: 독자 리뷰·별점 | [리뷰 화면](screenshots/F908-review-community.png) |

## 실행 화면 미리보기

각 요구사항 화면을 README 안에서 바로 확인할 수 있도록 캡처를 본문에 넣었습니다.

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

![F904 등록 도서 표시](screenshots/F904-added-book.png)

### F905 — 즐겨찾기와 빈 상태

![F905 즐겨찾기 보관함](screenshots/F905-favorites.png)

![F905 보관함 빈 상태](screenshots/F905-empty-state.png)

### F906 — 도서 상세 모달과 AI 작업실

![F906 도서 상세 정보 모달](screenshots/F906-book-analysis-modal.png)

![F906 AI 창작 작업실](screenshots/F906-ai-writing-room.png)

### F907 — 전체 목록 페이지 이동

![F907 도서 목록 2페이지](screenshots/F907-page-2.png)

### F908 — 추가 독자 리뷰와 별점

![F908 리뷰와 별점](screenshots/F908-review-community.png)

F908은 PDF에 번호가 지정된 요구사항은 아니며, 명세서 개요와 사용자의 추가 요청을 반영한 확장 기능입니다. 리뷰 화면 캡처에는 기능 흐름을 보여주기 위해 “예시 독자”와 실제 후기가 아니라고 표시한 예시 감상을 사용했습니다. 이 예시 데이터는 저장소에 포함하지 않습니다.

## Git 작업 내역

원격 저장소는 `https://lab.ssafy.com/hyunseo0613/pjt_09.git`, 기본 브랜치는 `master`입니다. 요구사항별 커밋을 원격에 푸시했습니다.

| 커밋 | 변경 내용 |
| --- | --- |
| `776d0fe` | F901 반응형 도서 카드 그리드 |
| `3660eba` | F902 제목·작가·분야 검색과 초기화 |
| `b3f0b81` | F903 도서 등록 탭 전환 |
| `fe2fce7` | F904 입력 검증과 데이터 연결 |
| `9a3d7c4` | F905 즐겨찾기와 빈 상태 |
| `1d0d4ae` | F906 도서 상세 모달 |
| `35805d9` | F907 12권 단위 페이지 |
| `735cf0c` | F901 제공 표지 대체 이미지 연결 |
| `c8dc849` | F906 AI 독서 분석·창작 지원 |
| `bf431d0` | F908 리뷰와 별점 확장 |
| `888d5d0` | F902 검색 버튼 UI 줄바꿈 보정 |

명세서 NF901은 GitLab의 커밋 목록 화면 캡처를 README에 포함하도록 안내합니다. [원격 커밋 목록](https://lab.ssafy.com/hyunseo0613/pjt_09/-/commits/master)은 연결되어 있습니다. 현재 브라우저 조사 도구에서는 SSAFY GitLab 페이지를 열 수 없어 GitLab UI 자체를 캡처하지는 못했습니다. 이 문서에는 실제로 푸시한 커밋 ID를 대신 기록했습니다.
