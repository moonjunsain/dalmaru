<p align="center"><img src="resources/app/moon.png" width="96" alt="달마루 아이콘"></p>

# 달마루 · Dalmaru

챗봇 제작자를 위한 작품 편집 및 플랫폼 이식 도구. Windows x64 공개 테스트판 0.5.4입니다.

**[Windows 다운로드](../../releases)** · **[오류 제보](../../issues)**

- 에덴과 루나톡 제작 화면에서 메인 정보, 로어북, JSX 추출
- 내장 웹과 Bridge를 통한 신규 비공개 작품 입력 및 기존 작품 업데이트
- 문서 편집, 전체 검색, 프롬프트 등록 및 삽입
- 현재 버전 저장, 부분 복원, 이식본 비교와 연동
- Ctrl+Q 외부이미지 관리, 규칙 생성, 이미지 검증 및 미리보기 링크
- 글꼴 및 테마 설정

## 사용 방법

Releases에서 Windows용 ZIP을 받은 뒤 새 폴더에 모두 압축 해제하고 Dalmaru.exe를 실행하세요. 별도 확장 프로그램 설치는 필요 없습니다. 이전 StoryDesktop 사용자는 기존 앱을 닫고 새 버전을 별도 폴더에 풀어서 시작하면 됩니다. 기존 로컬 데이터 위치 및 프로젝트 JSON 형식은 유지합니다.

실제 제작 화면의 입력과 추출 결과를 확인하고 사이트의 저장/게시 상태를 확인해 주세요. 일부 로어북·에셋 작업은 즉시 반영됩니다. 중요한 원고는 프로젝트 파일로 백업하고 처음에는 비공개 테스트 작품으로 확인하세요. 현재 실행 파일은 개발자 서명이 없는 테스트판입니다.

## 개발

Node.js와 npm이 준비된 환경에서 저장소의 루트에서 다음 명령으로 실행할 수 있습니다.

    npx --yes electron@45.7.0 resources/app

테스트용 사용자 환경에서 실행하세요. 기존 앱의 데이터 위치를 사용합니다. 편집기 번들은 포함되어 있습니다.

    node Development/test-images.cjs

Windows용 휴대용 빌드는 Electron 45.7.0 Windows x64 배포본의 resources/app에 이 저장소의 resources/app 내용을 넣고 electron.exe를 Dalmaru.exe로 변경합니다. 아이콘과 Windows 파일 메타데이터는 별도 적용합니다. 재빌드 및 플랫폼 유지보수 방법은 Development/README.md를 참고하세요.

## 오류 제보

Bridge에 오류가 표시되면 버그 코드 복사 버튼으로 코드를 복사하고, 플랫폼과 해당 제작 화면, 실행한 기능, 기대 결과와 실제 결과를 함께 알려 주세요. 작가의 원고, 로그인 정보, 비공개 이미지 주소는 보내지 않아도 됩니다.

## 공개 범위

무료 사용 및 소스 열람을 위한 공개 버전입니다. 자체 코드의 수정·재배포 라이선스는 아직 정하지 않았습니다. Electron 고지는 ELECTRON-LICENSE에, 편집기 의존성 고지는 resources/app/outline-licenses.txt와 번들에 있습니다.
