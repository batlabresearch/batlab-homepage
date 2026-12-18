# BAT Lab 홈페이지

서울대 BMC 연구실(bmc.snu.ac.kr)의 메뉴 구성을 참고한 연구실 홈페이지입니다. 메뉴는 아래와 같습니다.

| 메뉴 | 하위 메뉴 |
|---|---|
| About BAT | About BAT, Contact Us |
| Member | Professor, Researchers |
| Research | Special Projects, Research Areas |
| Publication | International Journals, Patents, Conferences |
| Board | News, Gallery |

내용은 `data` 폴더의 파일에 따로 들어 있어서, 관리자 화면에서 양식을 채우듯 고칠 수 있습니다.

## 파일 구성

| 위치 | 내용 |
|---|---|
| `data/` | 실제 내용 (연구실, 교수, 구성원, 연구과제, 연구분야, 논문/특허/학회, 소식, 갤러리) |
| `assets/uploads/` | 사진 |
| `assets/style.css` | 색과 글꼴 (로고 색에 맞춤) |
| `assets/logo/` | 연구실 로고 (가로형, 세로형, 기본형, 방패, 흰색) |
| `assets/main.js` | 메뉴 구성(맨 위 `MENU`)과 내용을 화면에 그리는 코드 |
| `assets/hero.css`, `assets/hero.js` | 첫 화면 연구 흐름 그래픽 (제목 문구는 `index.html`에서 고칩니다) |
| `index.html` 외 9개 | 각 페이지 뼈대 |
| `.pages.yml` | 관리자 화면 설정 |

## 1. GitHub에 올리고 사이트 켜기

1. GitHub에서 새 저장소를 만듭니다. 무료 계정이면 **Public**이어야 사이트가 켜집니다.
2. 이 폴더의 파일을 모두 올립니다. `.pages.yml`은 숨김 파일이라 탐색기나 Finder에서 안 보일 수 있습니다. (Mac Finder에서는 `Cmd + Shift + .`를 누르면 보입니다.)
3. 저장소 **Settings → Pages**에서 Source를 **Deploy from a branch**, Branch를 **main / (root)**로 정하고 Save를 누릅니다.
4. 1~2분 뒤 `https://계정이름.github.io/저장소이름/`에서 사이트를 볼 수 있습니다.

## 2. 관리자 화면에서 내용 고치기

1. <https://app.pagescms.org>에 들어가 GitHub 계정으로 로그인하고 이 저장소를 고릅니다.
2. 왼쪽 메뉴에서 항목을 고르고, 양식에서 고친 뒤 저장합니다.
3. 저장하면 GitHub에 바로 반영되고, 1~2분 뒤 사이트에 보입니다.
4. 다른 관리자를 추가하려면 **Collaborators**에서 이메일로 초대합니다. 초대받은 사람은 GitHub 계정이 없어도 됩니다.

관리자는 이 저장소에 쓰기 권한이 있는 사람과 초대받은 사람뿐입니다. 방문자는 사이트를 볼 수만 있습니다.
사이트 오른쪽 위 **Admin** 버튼을 누르면 관리자 화면으로 갑니다.

## 3. 도메인(batlab.ai.kr) 연결

1. 도메인을 산 곳의 DNS 관리 화면에서 아래처럼 넣습니다.
   - `batlab.ai.kr` → A 레코드 4개: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www` → CNAME 레코드: `계정이름.github.io`
2. 저장소 **Settings → Pages → Custom domain**에 `batlab.ai.kr`을 넣고 Save를 누릅니다.
3. 확인이 끝나면 **Enforce HTTPS**를 체크합니다. (인증서 발급에 몇 분에서 하루 정도 걸릴 수 있습니다.)

## 4. 처음에 할 일

- 구성원, 연구과제, 논문/특허/학회, 소식, 갤러리의 예시 항목을 지우고 실제 내용을 넣습니다.
- 구성원은 모두 Researchers 페이지에 **구분**(직위) 순서대로 나옵니다.
- 실적은 **종류**(국제학술지, 특허, 학회 발표)에 따라 Publication 페이지에서 나뉘어 보입니다.
- 교수 소개의 학력 칸을 채우고 사진을 올립니다.
- 예시 사진(`assets/uploads/sample-1.jpg` ~ `sample-6.jpg`)을 지웁니다.
- 연구실 소개의 **상단 안내 문구**를 비웁니다. 그러면 맨 위의 노란 안내줄이 사라집니다.

## 내 컴퓨터에서 미리 보기

`index.html`을 더블클릭하면 브라우저 보안 때문에 내용이 비어 보입니다. 이 폴더에서 아래 명령을 실행한 뒤 <http://localhost:8000>을 여세요.

```
python3 -m http.server
```
