import * as THREE from 'three';

let scene, camera, renderer, playerMesh;

function init3DAvatar(faceTextureUrl) {
  // Scene setup
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
  renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gameCanvas") });
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Lighting
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(0, 1, 1).normalize();
  scene.add(light);

  // Body placeholder (capsule)
  const bodyGeometry = new THREE.CapsuleGeometry(0.5, 1.5, 4, 8);
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xffe0bd });
  const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
  bodyMesh.position.y = -1;
  scene.add(bodyMesh);

  // Head with face texture
  const headGeometry = new THREE.SphereGeometry(0.5, 32, 32);
  const faceTexture = new THREE.TextureLoader().load(faceTextureUrl);
  const headMaterial = new THREE.MeshStandardMaterial({ map: faceTexture });
  playerMesh = new THREE.Mesh(headGeometry, headMaterial);
  playerMesh.position.y = 1;
  scene.add(playerMesh);

  camera.position.z = 5;

  animate();
}

function animate() {
  requestAnimationFrame(animate);
  playerMesh.rotation.y += 0.01; // rotate head slowly
  renderer.render(scene, camera);
}
function previewFace(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.getElementById("avatarPreview");
      const ctx = canvas.getContext("2d");

      // Clear previous preview
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw placeholder body
      ctx.fillStyle = "#ffe0bd"; // skin tone placeholder
      ctx.fillRect(100, 200, 100, 200); // simple torso

      // Draw uploaded face image scaled to head area
      ctx.drawImage(img, 100, 50, 100, 150);

      // Optional: add hair placeholder
      ctx.fillStyle = "brown";
      ctx.fillRect(100, 30, 100, 30);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}


let currentMode = null;
let player = {};

function startGame(mode) {
  currentMode = mode;
  document.getElementById("title-screen").style.display = "none";
  document.getElementById("create-sim").style.display = "block";
}

function finishCreateSim() {
  player.name = document.getElementById("playerName").value || "Contestant";
  player.gender = document.getElementById("gender").value;

  const faceFile = document.getElementById("faceImage").files[0];
  if (faceFile) {
    // Placeholder: send to AI render pipeline
    generateFaceRender(faceFile);
  } else {
    startGameScene();
  }
}

function generateFaceRender(file) {
  const formData = new FormData();
  formData.append("faceImage", file);

  fetch("/api/render-face", {
    method: "POST",
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      player.skinTone = data.skinTone;
      player.hairStyle = data.hairStyle;
      player.baseFace = data.baseFace;
      player.renderUrl = data.renderUrl;

      startGameScene();
    })
    .catch(err => {
      console.error("AI render failed:", err);
      // fallback attributes
      player.skinTone = "default";
      player.hairStyle = "default";
      player.baseFace = "default";
      startGameScene();
    });
}

function startGameScene() {
  document.getElementById("create-sim").style.display = "none";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  ctx.fillStyle = "lightblue";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "black";
  ctx.font = "30px Arial";
  ctx.fillText("Welcome " + player.name + "!", 50, 100);
  ctx.fillText("Mode: " + currentMode, 50, 150);
  ctx.fillText("Gender: " + player.gender, 50, 200);
  ctx.fillText("Skin Tone: " + player.skinTone, 50, 250);
  ctx.fillText("Hair Style: " + player.hairStyle, 50, 300);
  ctx.fillText("Base Face: " + player.baseFace, 50, 350);

  if (currentMode === "Love Island") {
    ctx.fillText("You are entering the villa...", 50, 400);
  }
}

// Future expansion: Party Mode (2-4 players + AI)
function startPartyMode(players) {
  console.log("Party mode with " + players + " real players + AI");
  // TODO: Add WebSocket or peer-to-peer networking
}

// Future expansion: Multiplayer
function startMultiplayer() {
  console.log("Multiplayer mode coming soon!");
}
