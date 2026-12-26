# 연말 편지 사이트 설정 및 배포

## 현재 구조
- 친구: 생일 코드로 Cloud Function에 편지 1개를 요청합니다.
- 관리자: Firebase Authentication 이메일/비밀번호로 로그인하고 Firestore의 편지를 관리합니다.
- 편지 데이터는 Firestore의 `letters/{생일코드}` 문서에 저장됩니다.
- 기존 브라우저 localStorage에 저장된 편지는 자동 이전되지 않습니다.

## 배포 전 Firebase 콘솔 설정
1. Authentication에서 Email/Password 로그인을 활성화하고 관리자 계정을 만듭니다.
2. 관리자 계정 이메일은 코드의 `ADMIN_EMAIL` 값과 같아야 합니다. 이메일 인증도 완료하세요.
3. Firestore Database를 생성합니다.
4. Firebase Console의 App Check에서 웹 앱을 등록하고 reCAPTCHA v3 공급자를 선택합니다.
5. 발급된 reCAPTCHA v3 사이트 키를 `index.html`의 `RECAPTCHA_V3_SITE_KEY`에 입력합니다.
6. App Check의 Cloud Functions 보호 설정에서 `fetchLetterByBirthday`를 모니터링한 뒤 강제 적용을 활성화합니다. 함수는 현재 강제 적용 상태입니다.

## 배포 (프로젝트 소유자 계정으로 실행)
Node.js 20 이상과 Firebase CLI가 필요합니다.

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,functions --project letter-9b000
```

웹사이트 호스팅은 현재 저장소의 GitHub Pages 설정을 사용한다면 PR을 main에 병합한 뒤 GitHub Pages 배포 상태를 확인하세요.

## 편지 데이터 등록
Firestore Console에서 `letters` 컬렉션을 만들고 문서 ID를 생일 코드(숫자 4~8자리)로 설정합니다.
각 문서 필드:
- `title` (string)
- `content` (string)
- `paper` (string): `paper1.png.jpg`, `paper2.png.jpg`, `paper3.png.jpg` 중 하나
- `bg` (string): `bg1.jpg.jpg`, `bg2.jpg.jpg` 중 하나
- `read` (boolean): 처음에는 false

## 주의
생일 코드는 간단한 공유용 잠금 코드이지 강력한 인증 수단은 아닙니다. 민감한 개인정보나 비밀 정보는 편지에 넣지 마세요. App Check는 자동화된 남용을 줄이는 보조 수단이며 완전한 비밀 보장을 뜻하지 않습니다.
