// ============================================
// Three.js Airplane Flight Simulator
// ============================================

// Three.js 기본 요소
let scene, camera, renderer;
let airplane;
let ground, sky;
let coins = [];  // 코인 배열
let bombs = [];  // 폭탄 배열
let smokeParticles = [];  // 연기 파티클 배열

// 게임 상태
const gameState = {
    velocity: { x: 0, y: 0, z: 0 },      // 속도 벡터
    rotation: { x: 0, y: 0, z: 0 },      // 회전 각도
    speed: 0,                             // 현재 속도
    maxSpeed: 200,                        // 최대 속도
    acceleration: 0.5,                    // 가속도
    deceleration: 0.3,                    // 감속도
    turnSpeed: 0.02,                      // 회전 속도
    pitchSpeed: 0.01,                     // 상승/하강 속도
    rollSpeed: 0.03,                      // 좌우 기울기 속도
    maxRoll: 0.8,                         // 최대 기울기 각도 (라디안)
    score: 0,                             // 점수
    airplaneScale: 1.0,                   // 비행기 크기
    bombHitCount: 0,                      // 폭탄 맞은 횟수
    isAlive: true,                        // 비행기 생존 상태
};

// 코인 설정
const COIN_COUNT = 15;                    // 코인 개수
const COIN_RADIUS = 1;                    // 코인 반경
const COIN_COLLECT_DISTANCE = 5;          // 코인 수집 거리

// 폭탄 설정
const BOMB_COUNT = 10;                    // 폭탄 개수
const BOMB_RADIUS = 1.2;                  // 폭탄 반경
const BOMB_HIT_DISTANCE = 5;              // 폭탄 충돌 거리
const BOMB_SCORE_PENALTY = 2;             // 폭탄 맞으면 감소하는 점수
const MAX_BOMB_HITS = 20;                 // 폭발까지의 폭탄 충돌 횟수

// 키보드 입력 상태
const keys = {};

// ============================================
// 초기화
// ============================================

function init() {
    // Scene 생성
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // 하늘색
    scene.fog = new THREE.Fog(0x87CEEB, 50, 500); // 안개 효과

    // Camera 생성 (3인칭 시점)
    camera = new THREE.PerspectiveCamera(
        75,                                           // FOV
        window.innerWidth / window.innerHeight,       // Aspect ratio
        0.1,                                          // Near clipping
        1000                                          // Far clipping
    );
    camera.position.set(0, 5, -15);

    // Renderer 생성
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // 조명 추가
    createLights();

    // 환경 생성
    createEnvironment();

    // 비행기 생성
    createAirplane();

    // 코인 생성
    createCoins();

    // 폭탄 생성
    createBombs();

    // 이벤트 리스너 등록
    setupEventListeners();

    // 애니메이션 시작
    animate();
}

// ============================================
// 조명 설정
// ============================================

function createLights() {
    // 환경 조명 (전체적으로 밝게)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // 태양광 (방향성 조명)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    scene.add(directionalLight);
}

// ============================================
// 환경 생성 (지면, 하늘)
// ============================================

function createEnvironment() {
    // 지면 생성
    const groundGeometry = new THREE.PlaneGeometry(1000, 1000);
    const groundMaterial = new THREE.MeshLambertMaterial({
        color: 0x5a9e4a,  // 초록색
        side: THREE.DoubleSide
    });
    ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = Math.PI / 2;
    ground.position.y = -20;
    ground.receiveShadow = true;
    scene.add(ground);

    // 구름 추가 (간단한 구체들)
    createClouds();
}

function createClouds() {
    const cloudGeometry = new THREE.SphereGeometry(5, 8, 8);
    const cloudMaterial = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.7
    });

    for (let i = 0; i < 20; i++) {
        const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
        cloud.position.set(
            Math.random() * 400 - 200,
            Math.random() * 50 + 20,
            Math.random() * 400 - 200
        );
        cloud.scale.set(
            Math.random() * 2 + 1,
            Math.random() * 1 + 0.5,
            Math.random() * 2 + 1
        );
        scene.add(cloud);
    }
}

// ============================================
// 코인 생성
// ============================================

function createCoin() {
    // 코인 그룹 (앞뒤 면으로 구성)
    const coinGroup = new THREE.Group();

    // 코인 앞면 (원형)
    const coinGeometry = new THREE.CylinderGeometry(COIN_RADIUS, COIN_RADIUS, 0.2, 32);
    const coinMaterial = new THREE.MeshPhongMaterial({
        color: 0xffd700,  // 금색
        emissive: 0xffaa00,  // 발광 효과
        shininess: 100,
        metalness: 0.8
    });
    const coin = new THREE.Mesh(coinGeometry, coinMaterial);
    coin.rotation.z = Math.PI / 2;  // 세워서 배치
    coinGroup.add(coin);

    // 코인 테두리 (강조 효과)
    const rimGeometry = new THREE.TorusGeometry(COIN_RADIUS, 0.1, 16, 32);
    const rimMaterial = new THREE.MeshPhongMaterial({
        color: 0xffcc33,
        emissive: 0xff9900
    });
    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.rotation.y = Math.PI / 2;
    coinGroup.add(rim);

    return coinGroup;
}

function createCoins() {
    // 기존 코인 제거
    coins.forEach(coin => scene.remove(coin));
    coins = [];

    // 새 코인 생성
    for (let i = 0; i < COIN_COUNT; i++) {
        const coin = createCoin();

        // 랜덤 위치에 배치
        coin.position.set(
            Math.random() * 300 - 150,   // x: -150 ~ 150
            Math.random() * 60 - 10,     // y: -10 ~ 50
            Math.random() * 300 - 150    // z: -150 ~ 150
        );

        coin.castShadow = true;
        scene.add(coin);
        coins.push(coin);
    }
}

// ============================================
// 폭탄 생성
// ============================================

function createBomb() {
    // 폭탄 그룹
    const bombGroup = new THREE.Group();

    // 폭탄 몸체 (검은 구체)
    const bombGeometry = new THREE.SphereGeometry(BOMB_RADIUS, 16, 16);
    const bombMaterial = new THREE.MeshPhongMaterial({
        color: 0x222222,  // 검은색
        emissive: 0x111111
    });
    const bombMesh = new THREE.Mesh(bombGeometry, bombMaterial);
    bombGroup.add(bombMesh);

    // 폭탄 도화선 (빨간 원뿔)
    const fuseGeometry = new THREE.ConeGeometry(0.3, 0.8, 16);
    const fuseMaterial = new THREE.MeshPhongMaterial({
        color: 0xff0000,
        emissive: 0xff3300
    });
    const fuse = new THREE.Mesh(fuseGeometry, fuseMaterial);
    fuse.position.y = BOMB_RADIUS + 0.4;
    bombGroup.add(fuse);

    // 위험 표시 (노란 띠)
    const stripeGeometry = new THREE.TorusGeometry(BOMB_RADIUS * 0.8, 0.15, 16, 32);
    const stripeMaterial = new THREE.MeshPhongMaterial({
        color: 0xffff00,
        emissive: 0xffaa00
    });
    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe.rotation.x = Math.PI / 2;
    bombGroup.add(stripe);

    // 불꽃 효과 (작은 빛나는 구체)
    const sparkGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const sparkMaterial = new THREE.MeshBasicMaterial({
        color: 0xff6600,
        emissive: 0xff6600
    });
    const spark = new THREE.Mesh(sparkGeometry, sparkMaterial);
    spark.position.y = BOMB_RADIUS + 0.8;
    bombGroup.add(spark);
    bombGroup.spark = spark;  // 애니메이션을 위해 참조 저장

    return bombGroup;
}

function createBombs() {
    // 기존 폭탄 제거
    bombs.forEach(bomb => scene.remove(bomb));
    bombs = [];

    // 새 폭탄 생성
    for (let i = 0; i < BOMB_COUNT; i++) {
        const bomb = createBomb();

        // 랜덤 위치에 배치
        bomb.position.set(
            Math.random() * 300 - 150,   // x: -150 ~ 150
            Math.random() * 60 - 10,     // y: -10 ~ 50
            Math.random() * 300 - 150    // z: -150 ~ 150
        );

        bomb.castShadow = true;
        scene.add(bomb);
        bombs.push(bomb);
    }
}

// ============================================
// 비행기 모델 생성
// ============================================

function createAirplane() {
    airplane = new THREE.Group();

    // 색상 정의
    const redColor = 0xff3333;
    const blueColor = 0x3333ff;
    const darkColor = 0x222222;
    const lightBlueColor = 0x88ccff;
    const metalColor = 0x888888;

    // === 1. 동체 (Fuselage) ===

    // 앞부분 - 원뿔형 노즈콘
    const noseGeometry = new THREE.ConeGeometry(0.6, 1.5, 16);
    const noseMaterial = new THREE.MeshPhongMaterial({ color: redColor });
    const nose = new THREE.Mesh(noseGeometry, noseMaterial);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 2.75;
    nose.castShadow = true;
    airplane.add(nose);

    // 중앙 동체 - 실린더
    const bodyGeometry = new THREE.CylinderGeometry(0.6, 0.6, 4, 16);
    const bodyMaterial = new THREE.MeshPhongMaterial({ color: redColor });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.5;
    body.castShadow = true;
    airplane.add(body);

    // 뒷부분 동체 - 가늘어지는 원뿔
    const rearGeometry = new THREE.CylinderGeometry(0.4, 0.6, 1.5, 16);
    const rearMaterial = new THREE.MeshPhongMaterial({ color: redColor });
    const rear = new THREE.Mesh(rearGeometry, rearMaterial);
    rear.rotation.x = Math.PI / 2;
    rear.position.z = -2.25;
    rear.castShadow = true;
    airplane.add(rear);

    // === 2. 조종석 (Cockpit) ===

    // 조종석 캐노피 (투명 유리)
    const canopyGeometry = new THREE.SphereGeometry(0.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const canopyMaterial = new THREE.MeshPhongMaterial({
        color: lightBlueColor,
        transparent: true,
        opacity: 0.6,
        shininess: 100
    });
    const canopy = new THREE.Mesh(canopyGeometry, canopyMaterial);
    canopy.position.set(0, 0.4, 1.5);
    canopy.scale.set(1, 0.8, 1.2);
    airplane.add(canopy);

    // === 3. 주 날개 (Main Wings) ===

    // 왼쪽 날개
    const leftWingGeometry = new THREE.BoxGeometry(6, 0.2, 1.5);
    const wingMaterial = new THREE.MeshPhongMaterial({ color: blueColor });
    const leftWing = new THREE.Mesh(leftWingGeometry, wingMaterial);
    leftWing.position.set(-3, -0.1, 0.3);
    leftWing.rotation.z = -0.05; // 살짝 위로 각도
    leftWing.castShadow = true;
    airplane.add(leftWing);

    // 오른쪽 날개
    const rightWing = new THREE.Mesh(leftWingGeometry, wingMaterial);
    rightWing.position.set(3, -0.1, 0.3);
    rightWing.rotation.z = 0.05;
    rightWing.castShadow = true;
    airplane.add(rightWing);

    // 날개 끝 (Wingtips) - 장식
    const wingtipGeometry = new THREE.BoxGeometry(0.3, 0.15, 0.8);
    const wingtipMaterial = new THREE.MeshPhongMaterial({ color: redColor });

    const leftWingtip = new THREE.Mesh(wingtipGeometry, wingtipMaterial);
    leftWingtip.position.set(-6, -0.05, 0.3);
    airplane.add(leftWingtip);

    const rightWingtip = new THREE.Mesh(wingtipGeometry, wingtipMaterial);
    rightWingtip.position.set(6, -0.05, 0.3);
    airplane.add(rightWingtip);

    // === 4. 꼬리 날개 (Tail Assembly) ===

    // 수직 안정판 (Vertical Stabilizer)
    const verticalTailGeometry = new THREE.BoxGeometry(0.3, 1.5, 1.2);
    const verticalTail = new THREE.Mesh(verticalTailGeometry, wingMaterial);
    verticalTail.position.set(0, 0.6, -2.5);
    verticalTail.castShadow = true;
    airplane.add(verticalTail);

    // 방향타 끝 (Rudder tip)
    const rudderTipGeometry = new THREE.BoxGeometry(0.25, 0.4, 0.6);
    const rudderTip = new THREE.Mesh(rudderTipGeometry, wingtipMaterial);
    rudderTip.position.set(0, 1.3, -2.5);
    airplane.add(rudderTip);

    // 수평 안정판 (Horizontal Stabilizer) - 좌
    const horizTailGeometry = new THREE.BoxGeometry(2, 0.15, 0.8);
    const leftHorizTail = new THREE.Mesh(horizTailGeometry, wingMaterial);
    leftHorizTail.position.set(-1, 0.1, -2.8);
    leftHorizTail.castShadow = true;
    airplane.add(leftHorizTail);

    // 수평 안정판 - 우
    const rightHorizTail = new THREE.Mesh(horizTailGeometry, wingMaterial);
    rightHorizTail.position.set(1, 0.1, -2.8);
    rightHorizTail.castShadow = true;
    airplane.add(rightHorizTail);

    // === 5. 프로펠러 (Propeller) ===

    // 프로펠러 허브 (중심)
    const hubGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.3, 16);
    const hubMaterial = new THREE.MeshPhongMaterial({ color: darkColor });
    const hub = new THREE.Mesh(hubGeometry, hubMaterial);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = 3.6;
    airplane.add(hub);

    // 프로펠러 그룹 (회전할 부분)
    airplane.propeller = new THREE.Group();
    airplane.propeller.position.z = 3.6;

    // 프로펠러 블레이드 3개
    const bladeGeometry = new THREE.BoxGeometry(0.15, 2.5, 0.05);
    const bladeMaterial = new THREE.MeshPhongMaterial({
        color: darkColor,
        shininess: 50
    });

    for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
        blade.rotation.z = (i * Math.PI * 2) / 3;
        airplane.propeller.add(blade);
    }

    airplane.add(airplane.propeller);

    // === 6. 착륙 장치 (Landing Gear) ===

    // 앞 바퀴 스트럿
    const frontStrutGeometry = new THREE.CylinderGeometry(0.08, 0.08, 1, 8);
    const strutMaterial = new THREE.MeshPhongMaterial({ color: metalColor });
    const frontStrut = new THREE.Mesh(frontStrutGeometry, strutMaterial);
    frontStrut.position.set(0, -0.7, 1.5);
    airplane.add(frontStrut);

    // 앞 바퀴
    const wheelGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.15, 16);
    const wheelMaterial = new THREE.MeshPhongMaterial({ color: darkColor });

    const frontWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    frontWheel.rotation.z = Math.PI / 2;
    frontWheel.position.set(0, -1.2, 1.5);
    airplane.add(frontWheel);

    // 뒷 바퀴 스트럿 - 왼쪽
    const rearLeftStrut = new THREE.Mesh(frontStrutGeometry, strutMaterial);
    rearLeftStrut.position.set(-0.8, -0.7, -0.5);
    airplane.add(rearLeftStrut);

    const rearLeftWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    rearLeftWheel.rotation.z = Math.PI / 2;
    rearLeftWheel.position.set(-0.8, -1.2, -0.5);
    airplane.add(rearLeftWheel);

    // 뒷 바퀴 스트럿 - 오른쪽
    const rearRightStrut = new THREE.Mesh(frontStrutGeometry, strutMaterial);
    rearRightStrut.position.set(0.8, -0.7, -0.5);
    airplane.add(rearRightStrut);

    const rearRightWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    rearRightWheel.rotation.z = Math.PI / 2;
    rearRightWheel.position.set(0.8, -1.2, -0.5);
    airplane.add(rearRightWheel);

    // === 7. 디테일 추가 ===

    // 엔진 배기구
    const exhaustGeometry = new THREE.CylinderGeometry(0.12, 0.15, 0.4, 8);
    const exhaustMaterial = new THREE.MeshPhongMaterial({ color: 0x444444 });
    const exhaust = new THREE.Mesh(exhaustGeometry, exhaustMaterial);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.z = 3.9;
    airplane.add(exhaust);

    // 시작 위치 설정
    airplane.position.set(0, 10, 0);

    scene.add(airplane);
}

// ============================================
// 이벤트 리스너 설정
// ============================================

function setupEventListeners() {
    // 키보드 이벤트
    window.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;
        keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
        keys[e.code] = false;
    });

    // 윈도우 리사이즈
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// ============================================
// 게임 로직 업데이트
// ============================================

function updatePhysics() {
    if (!gameState.isAlive) return; // 비행기가 파괴되면 물리 업데이트 중지

    // 가속/감속
    if (keys['w'] || keys['ArrowUp']) {
        gameState.speed = Math.min(gameState.speed + gameState.acceleration, gameState.maxSpeed);
    } else if (keys['s'] || keys['ArrowDown']) {
        gameState.speed = Math.max(gameState.speed - gameState.acceleration, 0);
    } else {
        // 자연 감속
        gameState.speed = Math.max(gameState.speed - gameState.deceleration, 0);
    }

    // 좌우 회전 (Yaw) + 롤 (Roll)
    if (keys['a'] || keys['ArrowLeft']) {
        gameState.rotation.y += gameState.turnSpeed;
        // 왼쪽으로 기울이기
        gameState.rotation.z = Math.min(gameState.rotation.z + gameState.rollSpeed, gameState.maxRoll);
    } else if (keys['d'] || keys['ArrowRight']) {
        gameState.rotation.y -= gameState.turnSpeed;
        // 오른쪽으로 기울이기
        gameState.rotation.z = Math.max(gameState.rotation.z - gameState.rollSpeed, -gameState.maxRoll);
    } else {
        // 키를 놓으면 서서히 수평으로 복귀
        if (gameState.rotation.z > 0) {
            gameState.rotation.z = Math.max(gameState.rotation.z - gameState.rollSpeed * 0.5, 0);
        } else if (gameState.rotation.z < 0) {
            gameState.rotation.z = Math.min(gameState.rotation.z + gameState.rollSpeed * 0.5, 0);
        }
    }

    // 상승/하강 (Pitch)
    if (keys['q']) {
        gameState.rotation.x = Math.min(gameState.rotation.x + gameState.pitchSpeed, 0.5);
    }
    if (keys['e']) {
        gameState.rotation.x = Math.max(gameState.rotation.x - gameState.pitchSpeed, -0.5);
    }

    // 속도에 따라 방향으로 이동
    const direction = new THREE.Vector3(0, 0, 1);
    direction.applyEuler(new THREE.Euler(
        gameState.rotation.x,
        gameState.rotation.y,
        gameState.rotation.z,
        'YXZ'
    ));

    gameState.velocity.x = direction.x * gameState.speed * 0.01;
    gameState.velocity.y = direction.y * gameState.speed * 0.01;
    gameState.velocity.z = direction.z * gameState.speed * 0.01;

    // 비행기 위치 업데이트
    airplane.position.x += gameState.velocity.x;
    airplane.position.y += gameState.velocity.y;
    airplane.position.z += gameState.velocity.z;

    // 비행기 회전 업데이트
    airplane.rotation.x = gameState.rotation.x;
    airplane.rotation.y = gameState.rotation.y;
    airplane.rotation.z = gameState.rotation.z;

    // 최소 고도 제한 (지면 충돌 방지)
    if (airplane.position.y < -15) {
        airplane.position.y = -15;
        gameState.rotation.x = Math.max(gameState.rotation.x, 0);
    }

    // 코인 충돌 감지
    checkCoinCollision();

    // 폭탄 충돌 감지
    checkBombCollision();

    // 연기 파티클 생성 (데미지 정도에 따라)
    updateSmokeParticles();

    // HUD 업데이트
    updateHUD();
}

// ============================================
// 코인 충돌 감지
// ============================================

function checkCoinCollision() {
    for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        const distance = airplane.position.distanceTo(coin.position);

        // 비행기가 코인에 가까우면 수집
        if (distance < COIN_COLLECT_DISTANCE) {
            // 점수 증가
            gameState.score += 10;

            // 비행기 크기 증가 (최대 2배까지)
            if (gameState.airplaneScale < 2.0) {
                gameState.airplaneScale += 0.05;
                airplane.scale.set(
                    gameState.airplaneScale,
                    gameState.airplaneScale,
                    gameState.airplaneScale
                );
            }

            // 코인 제거
            scene.remove(coin);
            coins.splice(i, 1);

            // 새 코인 생성 (랜덤 위치)
            const newCoin = createCoin();
            newCoin.position.set(
                Math.random() * 300 - 150,
                Math.random() * 60 - 10,
                Math.random() * 300 - 150
            );
            newCoin.castShadow = true;
            scene.add(newCoin);
            coins.push(newCoin);
        }
    }
}

// ============================================
// 폭탄 충돌 감지
// ============================================

function checkBombCollision() {
    if (!gameState.isAlive) return; // 이미 죽었으면 체크 안 함

    for (let i = bombs.length - 1; i >= 0; i--) {
        const bomb = bombs[i];
        const distance = airplane.position.distanceTo(bomb.position);

        // 비행기가 폭탄에 충돌
        if (distance < BOMB_HIT_DISTANCE) {
            // 점수 감소
            gameState.score = Math.max(0, gameState.score - BOMB_SCORE_PENALTY);

            // 폭탄 맞은 횟수 증가
            gameState.bombHitCount++;

            // 폭탄 제거
            scene.remove(bomb);
            bombs.splice(i, 1);

            // 새 폭탄 생성 (랜덤 위치)
            const newBomb = createBomb();
            newBomb.position.set(
                Math.random() * 300 - 150,
                Math.random() * 60 - 10,
                Math.random() * 300 - 150
            );
            newBomb.castShadow = true;
            scene.add(newBomb);
            bombs.push(newBomb);

            // 20개 맞으면 폭발
            if (gameState.bombHitCount >= MAX_BOMB_HITS) {
                triggerExplosion();
            }
        }
    }
}

// ============================================
// 연기 파티클 시스템
// ============================================

function createSmokeParticle() {
    const smokeGeometry = new THREE.SphereGeometry(0.5, 8, 8);
    const smokeMaterial = new THREE.MeshBasicMaterial({
        color: 0x444444,
        transparent: true,
        opacity: 0.6
    });
    const smoke = new THREE.Mesh(smokeGeometry, smokeMaterial);

    // 비행기 위치에서 시작
    smoke.position.copy(airplane.position);
    smoke.position.y -= 0.5;

    // 랜덤 속도
    smoke.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.1,
        -0.05 - Math.random() * 0.1,
        (Math.random() - 0.5) * 0.1
    );

    smoke.lifetime = 2.0; // 2초 생명
    smoke.scale.set(0.5, 0.5, 0.5);

    scene.add(smoke);
    smokeParticles.push(smoke);
}

function updateSmokeParticles() {
    // 데미지 정도에 따라 연기 생성
    const damageRatio = gameState.bombHitCount / MAX_BOMB_HITS;

    if (damageRatio > 0.3 && Math.random() < damageRatio * 0.1) {
        createSmokeParticle();
    }

    // 기존 연기 파티클 업데이트
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
        const smoke = smokeParticles[i];

        smoke.lifetime -= 0.016; // ~60fps

        if (smoke.lifetime <= 0) {
            scene.remove(smoke);
            smokeParticles.splice(i, 1);
            continue;
        }

        // 연기 이동
        smoke.position.add(smoke.velocity);

        // 연기 확대
        const scale = 0.5 + (2.0 - smoke.lifetime) * 0.5;
        smoke.scale.set(scale, scale, scale);

        // 투명도 감소
        smoke.material.opacity = smoke.lifetime * 0.3;
    }
}

// ============================================
// 폭발 효과
// ============================================

function triggerExplosion() {
    gameState.isAlive = false;

    // 폭발 파티클 생성
    const explosionCount = 50;
    for (let i = 0; i < explosionCount; i++) {
        const explosionGeometry = new THREE.SphereGeometry(0.3, 8, 8);
        const explosionMaterial = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? 0xff6600 : 0xffaa00,
            transparent: true,
            opacity: 1.0
        });
        const explosion = new THREE.Mesh(explosionGeometry, explosionMaterial);

        explosion.position.copy(airplane.position);

        // 폭발 방향 (사방으로)
        explosion.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5
        );

        explosion.lifetime = 1.0 + Math.random();

        scene.add(explosion);
        smokeParticles.push(explosion);
    }

    // 비행기 숨기기
    airplane.visible = false;

    // 게임 오버 메시지
    setTimeout(() => {
        alert('폭발! Game Over!\n점수: ' + gameState.score);
        location.reload(); // 게임 재시작
    }, 1500);
}

// ============================================
// 카메라 업데이트 (3인칭 시점)
// ============================================

function updateCamera() {
    // 비행기 뒤편에서 따라가기 (더 넓은 시야)
    const cameraOffset = new THREE.Vector3(0, 7, -20);
    cameraOffset.applyEuler(new THREE.Euler(
        gameState.rotation.x,
        gameState.rotation.y,
        0,
        'YXZ'
    ));

    // 카메라 위치를 부드럽게 이동 (lerp)
    camera.position.lerp(
        new THREE.Vector3(
            airplane.position.x + cameraOffset.x,
            airplane.position.y + cameraOffset.y,
            airplane.position.z + cameraOffset.z
        ),
        0.1
    );

    // 카메라가 비행기를 바라보도록
    camera.lookAt(airplane.position);
}

// ============================================
// HUD 업데이트
// ============================================

function updateHUD() {
    document.getElementById('speed').textContent = Math.round(gameState.speed);
    document.getElementById('altitude').textContent = Math.round(airplane.position.y + 20); // 지면 기준
    document.getElementById('score').textContent = gameState.score;
}

// ============================================
// 애니메이션 루프
// ============================================

function animate() {
    requestAnimationFrame(animate);

    // 프로펠러 회전 (속도에 비례)
    if (airplane && airplane.propeller) {
        const propellerSpeed = 0.3 + (gameState.speed / gameState.maxSpeed) * 0.5;
        airplane.propeller.rotation.z += propellerSpeed;
    }

    // 코인 회전 애니메이션
    coins.forEach(coin => {
        coin.rotation.y += 0.05;  // Y축 기준 회전 (세로로 빙빙)
        coin.position.y += Math.sin(Date.now() * 0.001 + coin.position.x) * 0.01;  // 살짝 위아래로 흔들림
    });

    // 폭탄 회전 애니메이션 및 불꽃 효과
    bombs.forEach(bomb => {
        bomb.rotation.y += 0.03;  // 천천히 회전

        // 불꽃 깜빡임
        if (bomb.spark) {
            const flicker = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
            bomb.spark.scale.set(flicker, flicker, flicker);
        }
    });

    // 게임 로직 업데이트
    updatePhysics();
    updateCamera();

    // 렌더링
    renderer.render(scene, camera);
}

// ============================================
// 시작
// ============================================

init();
