// ===============================
//  GAME VARIABLES & SETUP
// ===============================

// game ka board
let board;
let boardHeight = 580;
let boardWidth = 460;
let context;

// bird ki properties
let birdWidth = 34;
let birdHeight = 36;
let birdX = boardWidth / 8;
let birdY = boardHeight / 2;
let birdImg;

let bird = {
    x: birdX,
    y: birdY,
    width: birdWidth,
    height: birdHeight,
};

// pipes ki details
let pipeArray = [];
let pipeWidth = 64;
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let topPipeImg;
let bottomPipeImg;

// physics (gravity waghera)
let velocityX = -2;
let veloCityY = 0;
let gravity = 0.4;

// game ki states
let gameOver = false;
let score = 0;
let timer = 60; // ⏳ 1 minute ka timer
let level = 1;  // 🎮 level system
let maxLevel = 3;
let win = false;

let timerInterval;


// ===============================
//  GAME START HONA (window.onload)
// ===============================

window.onload = () => {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");

    // bird ki image load karna
    // bird ki image load karna
    birdImg = new Image();
    birdImg.src = "images/bird.png";   // ✅ sahi path
    birdImg.onload = () => {
        context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
    };

    // pipes ki images load karna
    topPipeImg = new Image();
    topPipeImg.src = "images/top.jpeg";   // ✅ sahi path

    bottomPipeImg = new Image();
    bottomPipeImg.src = "images/bottom.jpeg";   // ✅ sahi path


    // game update chalana
    requestAnimationFrame(update);

    // har 1.5 sec baad pipe add hoga
    setInterval(placePipes, 1500);

    // bird ko control karne ka liye keys
    document.addEventListener("keydown", moveBird);

    // timer start karna
    startTimer();
};


// ===============================
//  GAME LOOP (update function)
// ===============================

// game ka main loop jo har frame chal raha hai
function update() {
    requestAnimationFrame(update);

    if (gameOver || win) return; // agar game khatam ho gaya hai to stop

    // canvas clear karna
    context.clearRect(0, 0, board.width, board.height);

    // bird ki movement (gravity ke sath)
    veloCityY += gravity;
    bird.y = Math.max(bird.y + veloCityY, 0);
    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);

    // agar bird neeche gir jaye
    if (bird.y > board.height) {
        gameOver = true;
    }

    // pipes ki movement aur check
    for (let i = 0; i < pipeArray.length; i++) {
        let pipe = pipeArray[i];
        pipe.x += velocityX;
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        // score barhane ka system
        if (pipe.y > 0 && !pipe.passed && bird.x > pipe.x + pipe.width) {
            score += 1;
            pipe.passed = true;

            // har 10 points par level barh jaye
            if (score % 10 === 0 && level < maxLevel) {
                level++;
                velocityX -= 1; // game mushkil hota jayega
            }

            // win condition (level 3 aur 30 score)
            if (level === maxLevel && score >= 30) {
                win = true;
            }
        }

        // collision check karna
        if (detectCollistion(bird, pipe)) {
            gameOver = true;
        }
    }

    // purane pipes hata dena
    while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
        pipeArray.shift();
    }

    // score, level aur time draw karna
    context.fillStyle = "white";
    context.font = "25px Arial";
    context.fillText("Score: " + score, 10, 30);
    context.fillText("Level: " + level, 10, 60);
    context.fillText("Time: " + timer, 10, 90);

    // agar game over ho jaye
    if (gameOver) {
        context.fillText("GAME OVER ❌", 120, 200);
        clearInterval(timerInterval);
    }

    // agar win ho jaye
    if (win) {
        context.fillText("🎉 YOU WIN 🎉", 120, 200);
        clearInterval(timerInterval);
    }
}


// ===============================
//  PIPE BANANA (placePipes)
// ===============================

// har 1.5 sec baad new pipes create karna
function placePipes() {
    if (gameOver || win) return;

    try {
        let randomPipeY = pipeY - pipeHeight / 4 - Math.random() * (pipeHeight / 2);
        let openingSpace = board.height / 4;

        // top pipe
        let topPipe = {
            img: topPipeImg,
            x: pipeX,
            y: randomPipeY,
            width: pipeWidth,
            height: pipeHeight,
            passed: false
        };
        pipeArray.push(topPipe);

        // bottom pipe
        let bottomPipe = {
            img: bottomPipeImg,
            x: pipeX,
            y: randomPipeY + pipeHeight + openingSpace,
            width: pipeWidth,
            height: pipeHeight,
            passed: false
        };
        pipeArray.push(bottomPipe);
    } catch (err) {
        console.error("Pipe placement error:", err);
    }
}


// ===============================
//  BIRD MOVEMENT (keys se control)
// ===============================

// space, arrow up ya X dabane se bird jump karega
function moveBird(e) {
    e.preventDefault(); //  ye line scroll rok degi

    if (e.code == "Space" || e.code == "ArrowUp" || e.code == "KeyX") {
        veloCityY = -6; // jump
    }

    // agar game over ho gaya to key press karne par reset ho jaye
    if (gameOver || win) {
        resetGame();
    }
}



// ===============================
//  COLLISION DETECTION
// ===============================

// bird aur pipe takra raha hai ya nahi check karna
function detectCollistion(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}


// ===============================
//  TIMER FUNCTION
// ===============================

// timer chalana aur 0 hone par game over kar dena
function startTimer() {
    timerInterval = setInterval(() => {
        if (!gameOver && !win) {
            timer--;
            if (timer <= 0) {
                gameOver = true;
                clearInterval(timerInterval);
            }
        }
    }, 1000);
}


// ===============================
//  RESET GAME
// ===============================

// game ko dobara start karne ka system
function resetGame() {
    bird.y = birdY;
    pipeArray = [];
    score = 0;
    level = 1;
    velocityX = -2;
    gameOver = false;
    win = false;
    timer = 60;
    startTimer();
}
