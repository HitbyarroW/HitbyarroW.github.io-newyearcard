# 새해 한 장 — 연하장 만들기

사용자가 디자인을 고르고 받는 사람·편지 내용·보내는 사람을 입력하면 1080×1920px JPG 연하장을 생성하는 정적 웹사이트입니다.

## 로컬에서 실행

가장 간단한 방법은 `index.html`을 브라우저에서 여는 것입니다. 로컬 웹서버를 사용할 경우 프로젝트 폴더에서 다음 명령을 실행하세요.

```bash
python3 -m http.server 8000
```

그 다음 `http://localhost:8000`에 접속합니다.

## GitHub Pages 배포

1. GitHub에서 새 Public 저장소를 만듭니다.
2. 이 폴더 안의 파일과 `assets` 폴더를 저장소 최상위(root)에 업로드합니다.
3. 저장소의 **Settings → Pages**로 이동합니다.
4. **Build and deployment**에서 **Deploy from a branch**를 선택합니다.
5. Branch는 `main`, 폴더는 `/ (root)`로 지정하고 저장합니다.
6. 배포가 완료되면 Pages가 안내하는 주소로 접속합니다.

파일 경로를 상대 경로로 작성했기 때문에 `username.github.io/repository-name/` 형태의 프로젝트 페이지에서도 동작하도록 구성했습니다.

## 포함된 기능

- 메인 페이지 이미지와 별도 민트색 시작 버튼
- 두 가지 1080×1920 연하장 디자인
- 받는 사람 / 내용(최대 1,500자) / 보내는 사람 입력
- 디자인별 텍스트 위치 차등 적용
- KoPub 바탕체 웹폰트 로드
- 한 장짜리 JPG(1080×1920) 생성 및 다운로드
- 입력 내용은 서버로 전송하지 않고 브라우저 안에서 처리

## 폰트 및 라이선스 확인

현재 `index.html`과 `styles.css`는 KoPub 바탕체 Early Access 웹폰트 CSS를 외부에서 불러옵니다. 공개·상업 배포 전에 한국출판인회의의 최신 사용 등록 및 웹사이트 임베딩 조건을 확인하세요. 폰트 제공처의 정책 또는 외부 CDN 상태에 따라 폰트 로딩이 달라질 수 있습니다.

- KoPub 바탕체 안내: https://noonnu.cc/font_page/32
- 한국출판인회의: https://www.kopus.org/

## 조정할 수 있는 텍스트 배치

`app.js` 상단의 `assets` 객체에서 디자인별 받는 사람, 본문, 보내는 사람 좌표와 본문 영역을 조정할 수 있습니다. 현재 좌표는 사용자가 제공한 배치 예시를 기준으로 잡은 첫 구현값이며, 실제 미리보기 테스트 후 미세 조정하는 것이 좋습니다.

## 파일 구조

```text
new-year-card-site/
├── index.html
├── styles.css
├── app.js
├── README.md
└── assets/
    ├── main-title.webp
    ├── card-lace.png
    └── card-envelope.png
```
