# ✈️ Airplane Flight Simulator

Three.js 기반 비행기 시뮬레이션 게임입니다.

## 🎮 Features

- 3D 비행기 모델과 실시간 비행 시뮬레이션
- 키보드 컨트롤 (방향키, WASD)
- 3인칭 카메라 시스템
- 실시간 속도 및 고도 표시
- 구름과 하늘 환경

## 🚀 Quick Start

### 방법 1: 로컬 서버 실행

```bash
npm install
npm start
```

브라우저에서 `http://localhost:3000` 접속

### 방법 2: 직접 HTML 열기

`index.html` 파일을 브라우저에서 바로 열기 (일부 브라우저에서는 CORS 이슈 발생 가능)

## 🎯 Controls

- **W / ↑** : 가속
- **S / ↓** : 감속
- **A / ←** : 좌회전
- **D / →** : 우회전
- **Q** : 상승
- **E** : 하강

## 🛠 Tech Stack

- Three.js (r160+) - 3D Graphics Library
- HTML5 / CSS3 / Vanilla JavaScript
- No build tools required!

## 📁 Project Structure

```
airplane-simulator/
├── index.html          # Main page
├── css/
│   └── style.css       # Styles
├── js/
│   └── main.js         # Game logic
├── images/             # Textures/Images
├── docs/               # PDCA documents
│   ├── 01-plan/
│   ├── 02-design/
│   └── 03-implementation/
└── README.md
```

## 🎓 Learning Points

이 프로젝트는 다음을 배울 수 있습니다:
- Three.js 기본 개념 (Scene, Camera, Renderer)
- 3D 오브젝트 생성 및 조작
- 키보드 입력 처리
- 애니메이션 루프
- 카메라 컨트롤

## 📦 Deployment

### GitHub Pages
1. GitHub 저장소 생성
2. 코드 푸시
3. Settings → Pages → Source: main branch
4. `https://username.github.io/airplane-simulator` 접속

### Vercel
1. vercel.com 회원가입
2. Import Project
3. Deploy 클릭

## 📝 License

MIT License
