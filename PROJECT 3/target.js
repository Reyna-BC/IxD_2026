let goodTarget;
let badTarget;
let crosshair;
let gameFont;

let targets = [];
let score = 0;

// Game states
let gameState = "menu";
let imageBack;
let winscreen;
let losescreen;
let gameplayscreen;

// Timer settings
let gameDuration = 60;
let startTime;
let timeLeft;

// Scoring settings
let winningScore = 300;
let gameWon = false;

// Target settings
let maxTargets = 8;
let spawnTimer = 0;
let spawnDelay = 30;

// Sounds
let music;
let shoot;
let error;

// PRELOAD IMAGES AND SOUNDS
function preload() {
  // Sounds
  music = loadSound("HSmusic.m4a");
  shoot = loadSound("bang.m4a");
  error = loadSound("error.m4a");

  // Font
  gameFont = loadFont("Granix-Demo.otf");

  // Targets
  goodTarget = loadImage("good.png");
  badTarget = loadImage("bad.png");

  // Background images
  imageBack = loadImage("hsback.jpg");
  winscreen = loadImage("winback.png");
  losescreen = loadImage("loseback.png");
  gameplayscreen = loadImage("hsback.gif");

  // Crosshair
  crosshair = loadImage("crosshair.png");
}

// SETUP
function setup() {
  createCanvas(1920, 1080);

  textFont(gameFont);
}

// MAIN DRAW FUNCTION
function draw() {
  if (gameState === "menu") {
    drawMenu();
  } else if (gameState === "game") {
    drawGame();
  } else if (gameState === "gameOver") {
    drawGameOver();
  }

  // Crosshair appears in every game state
  drawCrosshair();
}

// MAIN MENU
function drawMenu() {
  imageMode(CORNER);
  image(imageBack, 0, 0, width, height);

  textAlign(CENTER, CENTER);

  // PLAY BUTTON
  rectMode(CENTER);

  fill(252, 19, 3);
  rect(width - 150, height - 100, 250, 80, 15);

  textFont(gameFont);
  fill(255);
  textSize(45);

  text("PLAY", width - 150, height - 100);

  rectMode(CORNER);
}

// START GAME
function startGame() {
  // Start background music
  if (music.isLoaded() && !music.isPlaying()) {
    music.loop();
  }

  score = 0;
  gameWon = false;

  targets = [];
  spawnTimer = 0;

  startTime = millis();
  timeLeft = gameDuration;

  // Create starting targets
  for (let i = 0; i < maxTargets; i++) {
    createTarget();
  }

  gameState = "game";
}

// GAMEPLAY
function drawGame() {
  imageMode(CORNER);
  image(gameplayscreen, 0, 0, width, height);

  // Calculate remaining time
  timeLeft = max(0, gameDuration - floor((millis() - startTime) / 1000));

  // Check if time has ended
  if (timeLeft <= 0) {
    checkResult();

    // Stop background music
    if (music.isPlaying()) {
      music.stop();
    }

    gameState = "gameOver";
    return;
  }

  // SCORE DISPLAY
  fill(255);
  textAlign(LEFT, TOP);
  textSize(50);

  text("Score: " + score, 30, 25);

  // TIMER DISPLAY
  textAlign(RIGHT, TOP);

  text("Time: " + timeLeft, width - 30, 25);

  // SPAWN TARGETS
  spawnTimer++;

  if (spawnTimer >= spawnDelay) {
    if (targets.length < maxTargets) {
      createTarget();
    }

    spawnTimer = 0;
  }

  // UPDATE AND DISPLAY TARGETS
  for (let i = targets.length - 1; i >= 0; i--) {
    let t = targets[i];

    // Move targets
    t.x += t.speedX;
    t.y += t.speedY;

    // Bounce off edges
    if (t.x < t.size || t.x > width - t.size) {
      t.speedX *= -1;
    }

    if (t.y < t.size || t.y > height - t.size) {
      t.speedY *= -1;
    }

    // Fade in
    if (t.fadeIn) {
      t.alpha += 3;

      if (t.alpha >= 255) {
        t.alpha = 255;
        t.fadeIn = false;
      }
    }

    // Fade out
    else {
      t.life--;

      if (t.life <= 0) {
        t.alpha -= 10;
      }
    }

    // Remove invisible targets
    if (t.alpha <= 0) {
      targets.splice(i, 1);
      continue;
    }

    // Display target
    imageMode(CENTER);

    tint(255, t.alpha);

    image(t.img, t.x, t.y, t.size * 2, t.size * 2);

    noTint();
  }
}

// CREATE TARGETS
function createTarget() {
  // 40% good, 60% bad
  let isGood = random() < 0.4;

  let target = {
    x: random(100, width - 100),
    y: random(100, height - 100),

    size: 120,

    speedX: random(-3, 3),
    speedY: random(-3, 3),

    alpha: 0,
    fadeIn: true,

    life: random(120, 240),

    isGood: isGood,

    img: isGood ? goodTarget : badTarget,
  };

  targets.push(target);
}

// CUSTOM MOUSE AIM SIGHT
function drawCrosshair() {
  noCursor();

  imageMode(CENTER);

  image(crosshair, mouseX, mouseY, 100, 100);
}

// MOUSE CLICKING
function mousePressed() {
  // MAIN MENU PLAY BUTTON
  if (gameState === "menu") {
    if (
      mouseX > width - 275 &&
      mouseX < width - 25 &&
      mouseY > height - 140 &&
      mouseY < height - 60
    ) {
      // Allow browser audio
      userStartAudio();

      startGame();
    }

    return;
  }

  // GAME OVER HOME BUTTON
  if (gameState === "gameOver") {
    if (
      mouseX > width / 2 - 125 &&
      mouseX < width / 2 + 125 &&
      mouseY > height / 2 + 160 &&
      mouseY < height / 2 + 240
    ) {
      // Stop music
      if (music.isPlaying()) {
        music.stop();
      }

      // Return to main menu
      gameState = "menu";

      // Reset game variables
      score = 0;
      gameWon = false;
      targets = [];
      spawnTimer = 0;
      timeLeft = gameDuration;
    }

    return;
  }

  // ONLY ALLOW CLICKS DURING GAMEPLAY
  if (gameState !== "game") {
    return;
  }

  // CHECK WHICH TARGET WAS CLICKED
  for (let i = targets.length - 1; i >= 0; i--) {
    let t = targets[i];

    let distance = dist(mouseX, mouseY, t.x, t.y);

    if (distance < t.size && t.alpha > 100) {
      // GOOD TARGET
      if (t.isGood) {
        score += 10;

        // Play shooting sound
        if (shoot.isLoaded()) {
          shoot.play();
        }
      }

      // BAD TARGET
      else {
        score -= 5;

        // Play error sound
        if (error.isLoaded()) {
          error.play();
        }
      }

      // Remove clicked target
      targets.splice(i, 1);

      // Only hit one target per click
      break;
    }
  }
}

// CHECK WIN OR LOSE
function checkResult() {
  if (score >= winningScore) {
    gameWon = true;
  } else {
    gameWon = false;
  }
}

// GAME OVER SCREEN
function drawGameOver() {
  imageMode(CORNER);

  // WIN SCREEN
  if (gameWon === true) {
    image(winscreen, 0, 0, width, height);

    textAlign(CENTER, CENTER);
  }

  // LOSE SCREEN
  else {
    image(losescreen, 0, 0, width, height);

    textAlign(CENTER, CENTER);

    fill(255, 70, 70);
    textSize(70);
  }

  // FINAL SCORE
  fill(255);
  textSize(50);

  text("Final Score: " + score, width / 2, height / 2);

  // HOME BUTTON
  rectMode(CENTER);

  fill(0);

  rect(width / 2, height / 2 + 200, 250, 80, 15);

  fill(255);
  textSize(35);

  text("HOME", width / 2, height / 2 + 200);

  rectMode(CORNER);
}
