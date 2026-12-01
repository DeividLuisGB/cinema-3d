import './style.css'
import * as THREE from 'three'

// ===== 1. CÂMERA, CENA E RENDERER 
const scene = new THREE.Scene()
const renderer = new THREE.WebGLRenderer()

renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

scene.background = new THREE.Color(0x3344aa)

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
camera.position.set(0, 3, 6)
camera.lookAt(0, 0, 0)

// ===== 2. LUZES DO CENÁRIO 
const light = new THREE.DirectionalLight(0xffffff, 2)
light.position.set(3, 5, 4)
scene.add(light)

scene.add(new THREE.AmbientLight(0xffffff, 0.5))

// ===== 3. SALA (chão, tela e paredes) 
const floorGeometry = new THREE.PlaneGeometry(10, 10)
const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x555555 })
const floor = new THREE.Mesh(floorGeometry, floorMaterial)
floor.rotation.x = -Math.PI / 2
floor.position.y = -1
scene.add(floor)

const screenGeometry = new THREE.BoxGeometry(8, 4, 0.2)
const screenMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff })
const screen = new THREE.Mesh(screenGeometry, screenMaterial)
screen.position.set(0, 1, -5)
scene.add(screen)

const backWallGeometry = new THREE.PlaneGeometry(10, 6)
const backWallMaterial = new THREE.MeshStandardMaterial({ color: 0x222233 })
const backWall = new THREE.Mesh(backWallGeometry, backWallMaterial)
backWall.position.set(0, 2, -5.2)
scene.add(backWall)

const leftWallGeometry = new THREE.PlaneGeometry(10, 6)
const leftWallMaterial = new THREE.MeshStandardMaterial({ color: 0x222233 })
const leftWall = new THREE.Mesh(leftWallGeometry, leftWallMaterial)
leftWall.rotation.y = Math.PI / 2
leftWall.position.set(-5, 2, 0)
scene.add(leftWall)

const rightWallGeometry = new THREE.PlaneGeometry(10, 6)
const rightWallMaterial = new THREE.MeshStandardMaterial({ color: 0x222233 })
const rightWall = new THREE.Mesh(rightWallGeometry, rightWallMaterial)
rightWall.rotation.y = -Math.PI / 2
rightWall.position.set(5, 2, 0)
scene.add(rightWall)

// ===== 4. ASSENTOS 
// ===== 4. ASSENTOS =====
const SEAT_COLOR = 0x8b1a1a
const SELECTED_COLOR = 0xf2b705

const seatData = []

for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 5; col++) {
    seatData.push({ id: (row + 1) + '-' + (col + 1), row: row, col: col, status: 'free' })
  }
}

console.log(seatData)

const seats = []

function createSeat(x, z) {
  const geometry = new THREE.BoxGeometry(0.8, 0.6, 0.8)
  const material = new THREE.MeshStandardMaterial({ color: SEAT_COLOR })
  const seat = new THREE.Mesh(geometry, material)
  seat.position.set(x, -0.7, z)
  scene.add(seat)
  seats.push(seat)
  return seat
}

for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 5; col++) {
    createSeat(col - 2, 3 - row * 1.5)
  }
}

// ===== 5. CLIQUE NO ASSENTO =====
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()

const originalPosition = new THREE.Vector3(0, 3, 6)
const originalTarget = new THREE.Vector3(0, 0, 0)

let targetPosition = null
let selectedSeat = null
const lookAtPoint = new THREE.Vector3(0, 0, 0)

function resetCamera() {
  targetPosition = originalPosition.clone()
  lookAtPoint.copy(originalTarget)

  if (selectedSeat) {
    selectedSeat.material.color.set(SEAT_COLOR)
    selectedSeat = null
  }
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    resetCamera()
  }
})

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

  raycaster.setFromCamera(mouse, camera)
  const hits = raycaster.intersectObjects(seats)

   if (hits.length > 0) {
    const seat = hits[0].object

    if (selectedSeat) {
      selectedSeat.material.color.set(SEAT_COLOR)
    }
    selectedSeat = seat
    seat.material.color.set(SELECTED_COLOR)

    targetPosition = new THREE.Vector3(seat.position.x, seat.position.y + 1, seat.position.z)
    lookAtPoint.set(0, 1, -5)
  }
})
// ===== 6. ANIMAÇÃO =====
function animate() {
  requestAnimationFrame(animate)

  if (targetPosition) {
    camera.position.lerp(targetPosition, 0.05)
    camera.lookAt(lookAtPoint)
  }

  renderer.render(scene, camera)
}

animate()