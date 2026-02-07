# CLAUDE.md

## Project Overview

**Project Name**: Airplane Flight Simulator
**Level**: Starter (Beginner)
**Tech Stack**: Three.js, HTML5, CSS3, Vanilla JavaScript
**Purpose**: 3D 비행기 시뮬레이션 게임 - Three.js 학습 및 3D 그래픽스 입문

## Development Commands

```bash
# Install dependencies
npm install

# Start local server
npm start
# → Access at http://localhost:3000

# Development mode
npm run dev
```

## Project Architecture

### Tech Stack

```
Three.js r160+  → 3D Graphics Engine
HTML5           → Structure
CSS3            → Styling and UI overlay
Vanilla JS      → Game logic (no frameworks)
```

### File Structure

```
airplane-simulator/
├── index.html              # Entry point
├── css/
│   └── style.css          # UI styling and HUD
├── js/
│   └── main.js            # Main game logic
│       ├── Scene setup
│       ├── Airplane model
│       ├── Camera system
│       ├── Controls
│       ├── Physics
│       └── Animation loop
├── images/                # Textures (future)
└── docs/                  # PDCA documents
    ├── 01-plan/
    ├── 02-design/
    └── 03-implementation/
```

## Code Organization

### main.js Structure

```javascript
// 1. Three.js setup
const scene, camera, renderer

// 2. Game objects
const airplane = {
  mesh,      // 3D model
  velocity,  // Speed vector
  rotation   // Euler angles
}

// 3. Controls
const keys = {}  // Keyboard state

// 4. Game loop
function animate() {
  updatePhysics()
  updateCamera()
  render()
}
```

## Key Concepts (Learning Focus)

### 1. Three.js Basics
- **Scene**: 3D 공간 컨테이너
- **Camera**: 시점 (PerspectiveCamera 사용)
- **Renderer**: WebGL 렌더링
- **Mesh**: Geometry + Material

### 2. Airplane Model
- BoxGeometry로 간단한 비행기 형태
- Wings, Body, Tail 조합
- Group으로 하나의 오브젝트 생성

### 3. Flight Controls
- Keyboard input → velocity 변경
- Pitch (상하), Yaw (좌우), Roll (회전)
- Smooth acceleration/deceleration

### 4. Camera System
- 3인칭 시점 (비행기 뒤편)
- LookAt으로 비행기 추적
- Smooth camera movement

## Development Conventions

### Code Style
- ES6+ syntax (const, let, arrow functions)
- Clear variable names (airplane, not obj)
- Comments in Korean for learning

### Three.js Patterns
```javascript
// ✅ Good: Clear object creation
const geometry = new THREE.BoxGeometry(2, 0.5, 1)
const material = new THREE.MeshPhongMaterial({ color: 0xff0000 })
const airplane = new THREE.Mesh(geometry, material)

// ❌ Avoid: Magic numbers without context
mesh.position.set(5, 10, -20)  // What do these mean?
```

## Game Features (Phase 1)

### Core Features
- [x] 3D scene with sky and ground
- [x] Airplane 3D model
- [x] Keyboard controls (WASD, Arrow keys)
- [x] Basic flight physics
- [x] 3rd person camera
- [x] Speed/altitude HUD display

### Future Enhancements (Phase 2+)
- [ ] Cloud particles
- [ ] Checkpoint rings
- [ ] Score system
- [ ] Sound effects
- [ ] Multiple camera views
- [ ] Touch controls for mobile

## Known Limitations

### Starter Level Constraints
- No backend (no online multiplayer)
- No database (no high scores persistence)
- No user accounts
- Pure client-side game

### Performance Notes
- Target: 60 FPS on modern browsers
- Optimize for mobile later
- Use simple geometries first

## Learning Path

### Phase 1: Setup (Current)
1. Basic HTML/CSS/JS structure
2. Three.js CDN integration
3. Simple scene rendering

### Phase 2: Airplane Model
1. Create airplane geometry
2. Add materials and colors
3. Group parts together

### Phase 3: Controls & Physics
1. Keyboard input handling
2. Velocity and acceleration
3. Rotation calculations

### Phase 4: Polish
1. Camera smoothing
2. HUD display
3. Environment (sky, clouds)

## Deployment

### GitHub Pages (Recommended for Beginners)
1. Create repository: `airplane-simulator`
2. Push code to GitHub
3. Settings → Pages → Deploy from main branch
4. Access at `https://username.github.io/airplane-simulator`

### Vercel (Alternative)
1. Import GitHub repository
2. Auto-deploy on push
3. Custom domain support

## Troubleshooting

### Three.js not loading
- Check CDN URL in index.html
- Ensure internet connection
- Try different CDN (jsdelivr, cdnjs)

### Airplane not visible
- Check camera position
- Verify lighting (add AmbientLight)
- Console.log mesh position

### Controls not working
- Check event listeners attached
- Verify keys object updates
- Test with console.log

## Resources

### Three.js Documentation
- https://threejs.org/docs/
- https://threejs.org/examples/

### Learning Materials
- Three.js Journey (threejs-journey.com)
- Three.js Fundamentals (threejs.org/manual/)

## bkit Integration

This project uses bkit v1.5.2 features:
- **Level**: Starter (beginner-friendly)
- **Output Style**: bkit-learning (recommended)
- **Agent Memory**: Enabled (learns your progress)
- **PDCA Docs**: Located in docs/ folder

### Recommended bkit Commands

```bash
# View development guide
/starter guide

# Get help
/starter help

# Code review
/code-review js/main.js
```

---

**Last Updated**: 2026-02-07
**Project Status**: Initialization Complete
