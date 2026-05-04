# 🚀 구글 파이어베이스(Firebase) 구축 가이드

이 가이드는 작성된 홈페이지 소스 코드를 본인의 파이어베이스 계정에 연결하고 웹사이트를 배포하는 방법을 설명합니다.

---

## 1. 파이어베이스 프로젝트 생성
1. [Firebase Console](https://console.firebase.google.com/)에 접속합니다.
2. **프로젝트 추가**를 클릭하고 프로젝트 이름을 입력합니다 (예: `robot-dept-web`).
3. Google 애널리틱스 설정 여부는 자유롭게 선택한 후 **프로젝트 만들기**를 완료합니다.

## 2. 웹 앱 등록 및 설정값 확인
1. 프로젝트 메인 화면의 중앙에 있는 **웹 아이콘 (</>)**을 클릭합니다.
2. 앱 별칭을 입력하고 **이 앱에 대해 Firebase Hosting도 설정** 체크박스를 활성화합니다 (선택사항).
3. **앱 등록**을 클릭하면 `firebaseConfig` 객체가 나타납니다.
4. 해당 코드 블록에서 `apiKey`부터 `appId`까지의 내용을 복사하여 `app.js` 파일의 상단 `const firebaseConfig` 부분에 덮어씁니다.

## 3. Firestore 데이터베이스 활성화
1. 왼쪽 메뉴에서 **빌드 > Firestore Database**를 클릭합니다.
2. **데이터베이스 만들기**를 클릭합니다.
3. 위치 설정은 기본값(asia-northeast3 등)으로 두고 **테스트 모드에서 시작**을 선택하여 초기 권한을 부여합니다.
   - *주의: 실제 서비스 시에는 규칙을 강화해야 합니다.*
4. **만들기**를 완료합니다.

## 4. Firestore 보안 규칙 설정 (중요)
게시글과 댓글이 정상적으로 작동하려면 규칙 탭에서 다음과 같이 설정해야 합니다:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // 테스트를 위해 모두 허용 (실제 서비스시 수정 필요)
    }
  }
}
```

## 5. 로컬에서 실행 및 확인
1. PC에서 `index.html` 파일을 크롬 브라우저 등으로 실행합니다.
2. 자유게시판의 **글쓰기** 버튼을 눌러 테스트 글을 작성해 봅니다.
3. 파이어베이스 콘솔의 Firestore 영역에 데이터가 들어오는지 확인합니다.

## 6. 웹에 무료 배포하기 (Firebase Hosting)
1. Node.js가 설치되어 있어야 합니다. (터미널에서 `npm install -g firebase-tools` 실행)
2. `firebase login`으로 로그인합니다.
3. `firebase init` 실행 후 `Hosting`을 선택합니다.
4. 프로젝트를 지정하고, public directory를 현재 폴더(`.`)로 설정합니다.
5. `firebase deploy`를 실행하면 생성된 URL로 전 세계 어디서든 접속 가능한 홈페이지가 생깁니다!
