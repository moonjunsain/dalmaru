# 달마루 0.5.4 개발 메모

앱 소스는 resources/app에 있다. 실행 환경은 Electron 45.7.0 Windows x64다.

- editor.html은 기존 편집기와 스튜디오 번들을 유지한다. 내장 번들을 전체 치환하지 않는다.
- transfer.js에서 대상 플랫폼 목록과 분할 항목 판정, 변환 규칙을 관리한다. 기존 공통 프로젝트의 읽기 호환성은 editor.html에 남아 있다. 플랫폼 추가 시 editor.html의 visible, reviewSettings, reviewSplit과 Bridge의 입력 범위 및 플랫폼 판정도 점검한다.
- workspace.js는 본문, 검색, 프롬프트를 연결한다. studio.css는 편집기 확장 스타일이다. Development에서 npm ci 후 npx esbuild outline.js --bundle --minify --outfile=../resources/app/outline.min.js로 편집기를 다시 빌드한다.
- versions.js는 IndexedDB의 StoryDesktopVersions에 프로젝트별 스냅샷을 저장한다. 이미지 데이터는 기존 files 저장소의 키를 참조한다. 프로젝트 삭제와 스냅샷 삭제는 별도다.
- main.js에서 브라우저와 로컬 편집기를 분리한다. page.js는 입력 화면, extract.js는 추출, flow.js와 update.js는 작업 순서, append.js는 항목 추가를 담당한다. 사이트 구조가 바뀌면 해당 처리 함수와 profiles.js를 대조한다.
- 페이지 실행 함수 변경 시 resources/app에서 node ../../Development/registry.cjs를 실행해 registry.json을 갱신한다. 생성기는 Node 내장 Acorn이 필요하다. 새 함수는 허용 목록과 호출부를 함께 점검한다.
- 기존 작품은 공개 설정을 유지한다. 신규 생성은 비공개다. 사용자 원고, 로그인 정보, 테스트용 브라우저 프로필을 패키지에 넣지 않는다.

- calls.js는 JSX 호출 변환과 분류 선택, editions.js는 연동과 자동 기록, versions.js는 복원과 부분 비교를 처리합니다. smoke040.js는 테스트 전용이며 격리된 Electron 시험 환경에서만 사용합니다.

image-data.js는 원고 분석과 조합, images.js는 모달과 프로젝트 연결, appearance.js와 appearance.css는 편집 환경을 담당합니다. 프로젝트의 imageStudio와 로컬 공용 imageShelf를 구분합니다. node Development/test-images.cjs로 조합 검사를 실행합니다. smoke050-editor.js는 격리된 테스트 프로필에서만 main.js에 덧붙여 사용하는 Electron 통합 테스트입니다.

0.5.3 welcome.js는 빈 작업 공간과 이름 변경, report.js는 Bridge 진단 코드 생성을 담당합니다.
코드는 SD-앱버전-플랫폼-작업-화면번호-오류분류 순입니다. E 에덴, L 루나톡, X 미확인. 화면번호는 panel.js의 modes 또는 flow.js의 gate이며 0은 미확인입니다.
오류분류는 0 기타, 1 코드 읽기·복사, 2 폴더, 3 로어북, 4 시간 초과, 5 화면·탭, 6 파일, 7 입력 확인입니다. 같은 유형은 같은 코드가 될 수 있습니다. 마지막 오류 코드만 표시합니다.

0.5.4 브랜드 변경
표시 이름과 실행 파일은 달마루 / Dalmaru.exe를 사용합니다. 내부 package name, userData 경로, 브라우저 세션 partition, StoryDesk/1 파일 포맷, IndexedDB 저장소 이름은 기존 데이터 호환을 위해 유지합니다. 업데이트 ZIP 이름은 Dalmaru-버전-win-x64.zip입니다.
dalmaru.svg는 원본 벡터 아이콘이며 moon.png와 moon.ico는 실행용 아이콘입니다.
