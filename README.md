# 블로그

Hugo와 Terminal 테마로 만든 GitHub Pages 블로그입니다.

## 글 작성

1. 사이드 프로젝트 글은 `content/projects/글-이름/index.md`에 만듭니다. `hugo new content projects/글-이름/index.md`로 머리말이 포함된 파일을 만들 수 있습니다. News 글은 아래 "News 글" 절의 방식으로 만듭니다.
2. 작성한 md 본문을 머리말(`---` 구역) 아래에 붙여넣습니다.
3. 이미지는 같은 폴더에 두고 `![설명](파일명.png)`으로 참조합니다.
4. 게시할 때 `draft: false`로 바꾸고, 푸시하기 전에 아래 "발행 전 삽화 확인"을 합니다.

머리말 항목은 `title`, `date`, `description`, `tags`, `print`(삽화 이름), `draft`입니다. `description`은 검색 결과에 표시되는 문구입니다.

개발일지(`content/projects`)와 주간 AI 읽기(`content/news`) 글의 작성 기준(내용, 문체, 제목과 문구, 그림)은 비공개 서재(seojae) 저장소의 `docs/blog-style-guide-ko.md`를 정본으로 따릅니다.

## 개발일지와 개발 용어

첫 개발일지를 발행하면 홈 맨 위에 최신 글이 나타난다. 홈의 큰 그림은 아래 "판화 디자인"의 삽화이고, 글 폴더의 `cover.png`는 글 본문의 제목 아래에 보인다. 프로젝트별로 묶으려면 머리말에 `series: ["Jipsa"]`처럼 적는다.

개발 용어는 `hugo new content glossary/용어이름/index.md`로 시작한다. `title`은 용어명, `english`는 영문 표기, `question`은 처음 든 질문, `description`은 그 상황의 설명이다. `examples`에 두 사례의 제목(`label`)과 내용(`text`)을 적고 본문에 이해한 뜻을 쓴다. 예시에 마크다운 그림도 쓸 수 있다.

발행일이 지난 공개 글이 한 편이면 개발 용어 메뉴에서 글로 바로 이동한다. 두 편부터는 목록으로 연결한다. 개발 용어 글은 홈 본문에 나오지 않고 위쪽 메뉴에서 연다. 홈의 주간 AI 읽기는 최신순 최근 네 주를 날짜 단추로 골라 주마다 4편까지 보여 주고, 전체 글은 `/news/`에 있다. 주는 발행일(그 주 다음 월요일)을 `26.12.28`처럼 적어 부르고, 글 머리에도 같은 표기를 쓴다. 주를 바꿔도 칸 높이는 가장 긴 주에 맞춰 그대로다.

## 발행 전 삽화 확인

글을 발행하거나 삽화, `assets/press/`, 글 머리 틀을 고치면 푸시하기 전에 실행한다. 종료 코드가 0일 때만 발행한다(playwright, pillow 필요).

```powershell
hugo -b http://127.0.0.1/ -d <폴더>
python -X utf8 tools/check_dark.py <폴더>
```

갤럭시 조건(터치, `hover:hover`, 강제 다크, canvas에 그린 SVG의 변색)을 흉내 내 모든 삽화가 밝은 화면과 같은 색인지, 그림이 잘리지 않는지, 비트맵이 SVG와 같은 그림인지, 본문 그림에 투명한 곳이나 SVG가 없는지 본다. 크로미움으로 흉내 낸 결과이므로 삽화를 그리는 방식을 바꿨을 때는 갤럭시의 삼성 인터넷에서도 어두운 화면으로 한 번 연다.

삽화를 만들 때 지킬 것:

- `assets/prints/<이름>.svg`로 두고 머리말 `print`나 `data/prints.json`으로 지정한다. SVG를 만들거나 고치면 `python -X utf8 tools/render_prints.py`로 휴대폰용 비트맵 `<이름>.webp`를 만들어 함께 커밋한다. 틀이나 본문에 SVG를 직접 붙이면 색이 뒤집힌다. 지정이 없는 개발일지에 나오는 숫자 원도 색이 바뀌므로 개발일지마다 삽화를 지정한다.
- 색은 먹색 `#191916`, 종이색 `#fbf8ee`, 빨강 `#cf2923`만 쓰고 색을 속성에 직접 적는다. 페이지의 CSS 변수, `currentColor`, 외부 파일은 비트맵으로 그릴 때 전달되지 않는다.
- 종이색으로 보일 면은 비워 두지 않고 `#fbf8ee`로 칠한다.
- 그림 전체를 `viewBox` 안에 넣는다. 밖으로 나간 부분은 휴대폰에서 잘린다.
- `id`는 `hatch-<이름>`처럼 삽화마다 다르게 짓는다. 한 화면에 여러 삽화가 놓인다.
- 본문 그림은 바탕을 불투명하게 채운 PNG나 webp로 넣는다. 투명한 바탕의 검은 선은 어두운 화면에서 묻힌다.

## 미리보기

```powershell
hugo server --buildDrafts --disableFastRender
```

http://localhost:1313 에서 확인합니다.

사이트 검색은 `hugo server`에서는 동작하지 않습니다(색인이 없음). 검색까지 확인하려면 빌드한 뒤 색인을 만들어 띄웁니다.

```powershell
hugo; npx -y pagefind@1.5.2 --serve
```

## 배포

`main` 브랜치에 푸시하면 `.github/workflows/pages.yml`이 빌드, 검색 색인(Pagefind, 설정은 `pagefind.yml`), 배포를 수행합니다.
같은 워크플로가 매일 09:05 KST(00:05 UTC)에도 실행됩니다. 게시일이 미래인 글은 Hugo가 빌드에서 빼므로,
주간 글(게시일: 주차 다음 월요일 09시)처럼 미리 올린 글이 푸시 없이도 그날 공개됩니다. 예약 실행은 GitHub 부하에 따라 늦게 시작될 수 있습니다.
저장소 Settings → Pages → Source를 "GitHub Actions"로 설정해야 합니다.

## 검색 등록

`hugo.yaml`의 `params.verification`에 구글 서치 콘솔의 인증 값을 넣습니다. 네이버 서치어드바이저는 등록하지 않습니다(2026-10-20 사용자 결정).
사이트맵 주소는 `/sitemap.xml`입니다.

배포 워크플로는 배포가 끝나면 새로 생겼거나 수정일이 바뀐 주소를 IndexNow(Bing·네이버 등)에 알립니다(`indexnow` 작업).
공개된 사이트맵과 새로 만든 사이트맵을 비교해 고르고, 바뀐 것이 없으면 건너뜁니다. 키 파일은 `static/<키>.txt`이고
키를 바꾸면 파일 이름·내용과 워크플로의 `INDEXNOW_KEY`를 함께 바꿉니다. 구글은 IndexNow를 쓰지 않아 사이트맵으로 찾습니다.

## 방문 통계

GoatCounter와 Google 애널리틱스(GA4, 태그는 `layouts/partials/head.html`)를 배포용 빌드에서만 씁니다. GoatCounter는 가입할 때 정한 사이트 코드를 `hugo.yaml`의 `params.goatcounter`에 넣으면 배포용 빌드에만 스크립트가 실립니다(`layouts/partials/analytics.html`). 비어 있으면 싣지 않습니다. 통계는 `https://<코드>.goatcounter.com`에서 봅니다.

## 테마 보완 사항

- 어두운 화면: 이 디자인은 밝은 색만 있어 `color-scheme: only light`를 선언한다. 삼성 인터넷처럼 선언을 무시하는 브라우저는 SVG를 도형마다 다시 칠해(원은 어둡게, path는 밝게) 얼굴과 옷이 한 덩어리가 된다. SVG를 이미지로 바꿔 canvas에 그려도 먹색이 회색이 된다. 작은 `img`도 뒤집힐 수 있지만 비트맵을 옮긴 canvas는 그대로 둔다. 그래서 페이지에는 종이색 바탕의 비트맵을 싣고, 터치 화면에서는 `prints.js`가 그것을 다 받은 뒤 canvas로 옮긴다. SVG는 `template`에 넣어 두고 마우스 화면에서만 꺼낸다. 스크립트가 돌지 않으면 비트맵이 그대로 보인다. 제목의 종이색 테두리는 터치가 없는 700px 이상 화면에서만 쓰고, 터치 화면은 그림을 제목 옆 칸에 둔다. 터치 화면은 `extended_head.html`이 `navigator.maxTouchPoints`로 가려 `html.touch`를 붙인다. 갤럭시는 손가락 화면에서도 `hover:hover`로 답하므로 `hover` 미디어 쿼리로 가리지 않는다.
- 글 본문의 옆 목차(1100px 이상)는 지금 읽는 절의 하위 항목만 펼치고, 본문 제목이 지나가면 제목을, 아래에 읽은 비율을 보인다. 창이 낮아 넘치면 스크롤바 없이 지금 절을 따라 밀린다.
- 판화 디자인(`assets/press/`): 모든 화면은 검정과 빨강 두 잉크의 신문 모양입니다. `base.css`(색·제호·바닥)에 홈은 `home.css`, 그 밖의 화면(목록, 본문, 연재, 분야, 검색, 소개, 개발 용어, 없는 주소)은 `pages.css`를 묶어 싣습니다. 날짜 단추는 `home.js`, 옆 목차·진행률과 넓은 표의 '옆으로 밀기' 표시는 `pages.js`입니다. 고딕으로 쓰는 영문·숫자는 모든 화면에서 한글과 같은 CV Sans로 쓰고, 글 문단은 한글 40자 폭(40em)으로 제한합니다.
- 삽화(`assets/prints/*.svg`): 글 머리말의 `print: castle`처럼 이름을 적거나, 손으로 고치지 않는 News 글은 `data/prints.json`에 글 폴더 이름과 삽화 이름을 적습니다. 지정이 없는 개발일지는 회차 숫자를 찍은 빨간 원이 나오고, 주간 글은 제목만 나옵니다.
- 사이트 글꼴(CV Sans·CV Coding·CV Box)의 정의는 `layouts/partials/fonts.html`에 있습니다. `extended_head.html`이 스타일 파일 주소에 내용의 해시를 붙여 실으므로, 고친 내용이 배포 즉시 반영됩니다. `assets/reading.js`도 같습니다.
- `layouts/partials/extended_head.html`: 스타일 파일, 사이트 글꼴(`fonts.html`), 검색 등록 인증 태그를 출력합니다.
- 글꼴(2026-10-20): Pretendard와 Nanum Gothic Coding을 CDN에서 받지 않고, 사이트에 쓰인 글자만 남긴 파일(`/fonts/site/`, 굵기 400·700)을 이 사이트에서 보냅니다. CDN은 글자를 조각내 보내 글 한 편에 글꼴 요청 52개, 약 800KB였고, 바꾼 뒤에는 5개, 약 330KB이며 다음 페이지부터는 받지 않습니다. 배포 워크플로가 빌드와 검색 색인 뒤에 `tools/subset_fonts.py`로 다시 만들어 새 글의 글자도 들어갑니다. 이때 글꼴 주소에 내용의 해시(`?v=`)를 붙여, 다시 온 독자의 브라우저에 남은 이전 글꼴로 새 글을 그리지 않게 합니다(2026-12-22). 판화 디자인의 제목 명조(CV Serif)는 Noto Serif KR(굵기 600~900)에서 제목에 나오는 글자만 뽑습니다. 원본은 `assets/fonts/`입니다. 코드 상자의 선 문자(├── 등)는 테마의 Fira Code에 없어 넓은 한글 고정폭 글꼴로 그려지며 줄이 어긋났기 때문에, 같은 Fira Code 5.2에서 선 문자만 뽑은 파일(5KB, CV Box)을 코드 상자에만 더합니다. 두 글꼴은 이름이 예약되어 있어(SIL OFL 1.1 Reserved Font Name) 덜어 낸 파일은 CV Sans(Pretendard)·CV Coding(Nanum Gothic Coding)이라는 이름으로 부릅니다. `static/fonts/site/`는 로컬 미리보기용 기준본이라, 미리보기에서 새 글의 처음 나온 글자만 다른 글꼴로 보일 수 있습니다. 기준본을 새로 만들려면 `hugo -d <폴더>` 뒤에 `python -X utf8 tools/subset_fonts.py <폴더> static/fonts/site`를 실행합니다(fonttools, brotli 필요).
- 굵은 글씨 보정: `**39%**로`처럼 닫는 별표 앞이 기호이고 뒤에 한글이 붙으면 마크다운이 별표를 그대로 남깁니다. `layouts/partials/bold.html`이 주간 글 본문과 요약(공유 설명, 구조화 데이터, RSS)에서 이런 자리를 굵은 글씨로 바꿉니다. RSS 틀 `layouts/rss.xml`은 이 보정과 주간 글 길잡이의 소식을 쓰려고 두며 나머지 출력은 Hugo 내장 RSS와 같습니다.
- `layouts/robots.txt`: 사이트맵 주소를 포함합니다.
- 바닥글과 메뉴: 바닥글은 `layouts/_default/baseof.html`이 권리 표기와 소개·RSS·GitHub·맨 위로 링크를 출력합니다. 위쪽 메뉴(`layouts/partials/journal/header.html`)에는 공개한 글이 있는 구역과 개발 용어가 나오고 마지막 항목은 글 검색입니다.
- `layouts/partials/head.html`: 테마의 head.html을 덮어써 공유 이미지를 글마다 만든 그림으로 바꾸고, 트위터 카드를 큰 그림형으로 합니다.
- About 페이지: `content/about.md`. 글 목록·RSS·사이트맵에는 넣지 않고 바닥글에서 연결합니다.
- `layouts/partials/og-image.html`: 글별 공유 이미지(1200×630)를 빌드할 때 만듭니다. 바탕은 `assets/og-base.png`, 글꼴은 `assets/fonts/`(SIL Open Font License 1.1, 라이선스 파일 동봉)입니다.
- `layouts/_default/_markup/render-image.html`: 그림에 가로·세로 크기를 적습니다. PNG는 무손실 webp로, JPG는 손실 webp(q85)로 바꾸고 긴 변을 1600px 이하로 줄입니다. 개발일지 그림에 제목이 없으면 대체 문구를 그림 아래 설명으로 보입니다. 이미 webp인 그림은 다시 압축하지 않습니다. 움직이는 그림은 GIF 대신 무손실 애니메이션 webp로 넣습니다(빌드 때 GIF를 바꾸면 메모리가 부족합니다). MP4도 `![설명](이름.mp4 "캡션")`으로 넣으며, 같은 폴더에 첫 화면 `이름-poster.webp`가 있어야 합니다. 재생 단추를 누르기 전에는 영상을 받지 않습니다.
- 사이트 검색: `content/search.md`, `layouts/_default/search.html`. 검색 화면의 글꼴은 본문과 같습니다(`assets/press/pages.css`의 `--pagefind-ui-font`). 색인 대상은 글 본문(`data-pagefind-body`)이고 목차·연재 목록·관련 글은 뺍니다.
- `hugo.yaml`의 `readingTime: false`: 글 머리의 읽는 시간과 단어 수를 출력하지 않습니다.
- 연재 페이지(`/series/<이름>/`, `layouts/_default/term.html`): 글을 최신순으로 보이고, 목록 위에 가장 오래된 글(1회)로 가는 "첫 화 읽기" 단추를 둡니다(2026-10-19). 개발일지 목록의 연재별 묶음도 최신순입니다. 글 끝에는 연재 목록 대신 목록으로 가는 링크를 둡니다.
- 이전·다음 글(`layouts/partials/journal/reader.html`): 연재 글은 글 머리에 연재 이름과 "N화"를 적고, 글 끝에 같은 연재의 "← 이전 화 / 다음 화 →"를 둡니다(`series-pos.html`). 주간 글은 글 끝에 "← 이전 글 / 다음 글 →"을 둡니다.
- 그림 확대(2026-10-20, `assets/zoom.js`): 넓은 화면(1,100px 이상, 마우스)에서 띄우면 1.25배 넘게 커지는 그림에만 돋보기 커서를 달고, 누르면 화면에 맞춰 띄웁니다. 원본보다 크게 늘리지 않습니다. 아무 데나 누르기, Esc, 뒤로 가기로 닫힙니다. 모바일에서는 띄워도 커지지 않고 두 손가락 확대가 이미 되므로 동작하지 않습니다.
- 표(2026-10-20): Projects 글의 표는 그림으로 그리지 않고 마크다운 표로 씁니다. 그림으로 넣은 표는 모바일에서 글자가 9px 안팎으로 작아졌고 검색·복사가 되지 않았습니다. 표 아래 `{caption="제목" pick="3"}`처럼 열 번호를 적으면 그 열(고른 쪽)을 강조합니다(`render-table.html`). 표 글자는 741px 이상 화면에서 약 16px, 그보다 좁은 화면에서 약 15.1px입니다.
- 목차·용어 상자 접기(2026-10-20): 본문 위 목차(`toc-inline.html`, 모든 화면)는 접어 두고, 용어 상자(`render-codeblock-용어.html`)는 685px 미만 화면에서만 접습니다(`fold-init.html`). 펼쳐 두면 모바일에서 첫 절 제목이 화면 2.4장 아래에 있었습니다(접으면 1.5장). 인쇄할 때는 `reading.js`가 모두 펼칩니다.
- 목록 제목: 첫 화면과 구역 목록의 글 제목은 Pretendard로 쓰고, 가리키면 밑줄 대신 배경색이나 글자색이 바뀝니다.
- 2026-10-17 개편(분야·연재 분류, 주차별·연재별 목록, 옆 목차·읽기 진행률(`assets/reading.js`), 글꼴 구분, 보고서형 글 `layout: report`, 인쇄 색): 변경 목록과 적용 순서는 `docs/design-20261017.md`에 있습니다. 이 가운데 옆 목차, 읽기 진행률, 글 끝 관련 글은 2026-12-20 새 디자인에서 뺐습니다.

## 주간 글 길잡이

주간 글은 지어낸 장면으로 시작하는 경우가 많아, 본문 앞의 길잡이 상자에서 실제 소식과 예시를 나눠 보인다. News 글은 손으로 고치지 않으므로 `data/news-briefs.json`에 글 폴더 이름으로 적는다. 글 머리말에 같은 항목의 `brief`가 있으면 그것을 먼저 쓴다. 둘 다 없으면 상자가 나오지 않는다.

| 항목 | 적는 것 |
| --- | --- |
| `topic` | 전체 목록의 제목 아래에 보일 주제. 20자 안팎의 명사구로 누구의 무엇인지 적는다 |
| `news` | 원문이 전한 소식이나 주장. 두 문장 안에 주체, 한 일, 결과를 적는다. 검색 결과, 공유, RSS의 설명으로도 쓰므로 이 칸만 읽어도 뜻이 통해야 한다 |
| `example` | 글쓴이가 지어낸 인물, 사건, 숫자. 실제 사례나 실험 값과 섞이면 어느 쪽이 실제인지도 적는다 |
| `caution` | 오해하기 쉬운 점 한 가지. 회사의 자체 발표, 투자사의 의견, 예비 실험, 원문의 일부만 읽은 글은 여기서 밝힌다 |
| `terms` | 본문이 풀어 쓰지 않은 말만 4개까지. 접힌 채로 보인다. 없으면 뺀다 |

`topic`부터 `caution`까지는 저장된 원문과 대조해 쓰고, 원문에 없는 뜻을 보태지 않는다.

## News 글 (서재 주간 기사)

News 구역의 글은 서재(seojae, 2026-11 전 이름 VISER)가 만든다. 이 저장소에서 손으로 고치지 않는다. 고칠 것이 있으면 서재에 피드백을 주고
다시 만든다. 절차와 규칙은 서재 저장소의 `docs/weekly-ko.md`에 있다.

예외 1회(2026-10-17): 태그 개편으로 News 14편의 머리말 `tags` 줄만 `docs/design-20261017-migrate.py`로 바꿨다.
당시 VISER로 다시 게시하면 체크가 남아 있는 글만 다시 쓰이므로 14편 전체를 한 번에 바꾸려고 이 방법을 썼다(사용자 결정).
본문은 바꾸지 않았다(`docs/design-20261017.md` 2.5절, 5절).

- 서재에서 초안을 검토하고 '블로그 발행'을 누르면(명령은 `weekly-blog <주> --publish --reviewed <검토값>`) 직접 채택한 기사를 `content/news/<주차>-<이름>/`에 쓰고 커밋, 푸시한다.
- 글을 이 저장소에서 직접 내리면 서재의 발행 기록(`~/.seojae/weekly/blog_posts.json`)은 바뀌지 않는다. 그 주의 기록도 함께 고친다.
- 공개가 끝난 연재와 개발일지의 이전 주소는 `content/retired.md`에 모아 안내 페이지로 연결한다. 다른 글이 대신하는 주소는 그 글 머리말의 `aliases`에 적는다.
