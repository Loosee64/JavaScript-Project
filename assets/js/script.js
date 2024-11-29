const canvas = document.getElementById("the_canvas")
const context = canvas.getContext("2d");

const scale = 2;
const width = 16;
const height = 20;
const scaledWidth = scale * width;
const scaledHeight = scale * height;
const walkLoop = [0, 1, 2];
const boomLoop = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const frameLimit = 7;
const buttonWidth = 32;
const buttonHeight = 32;
const blockWidthHeight = 100;
const button2FrameX = 160;
const button3FrameX = 320;
const button4FrameY = 140;

let boomRow = 0;
let currentLoopIndex = 0;
let currentBoomIndex = 0;
let frameCount = 0;
let boomFrameCount = 0;
let currentDirection = 0;
let speed = 4;

let frames = 0;
let waveCount = 0;

let TimerWidth = 200;
let TimerHeight = 50;
let max = 100;
let val = 100;
let valDecrease = 0.01;

let inputs = [0,0,0,0,0];
let commands = [6,6,6,0,0];
let prevCommand = -1;
let activeButtons = [true, true, true];

let inputIndex = 0;
let maxInputs = 3;
let endInput = 2;

let gameStart = false;
let gameOver = false;
let input_form = document.forms["usernameForm"];
let username = "";
let sessionCurrent = {uname: username, wave: 0, timer: 0.01};

function startGame()
{
    console.log("test");
    input_form.style.display = "none";
    canvas.style.display = "block";
    gameStart = true;

    if (sessionCurrent != null)
    {
        waveCount = sessionCurrent.wave;
        if (waveCount >= 3)
        {
            maxInputs = 4;
            endInput = 3;
        }
        if (waveCount >= 5)
        {
            maxInputs = 5;
            endInput = 4;
        }
		console.log("Timer data found");
        valDecrease = sessionCurrent.timer;
    }

    resetButtons();
}    

function saveUsername()
{
    username = document.forms["usernameForm"]["uname"].value;
    let JSONText = localStorage.getItem("sessionData"+ username);
    sessionCurrent = JSON.parse(JSONText);

    if (sessionCurrent === null)
    {
		console.log("New data");
        const session = {uname: username, wave: 0, timer: 0.01}
        const sessionData = JSON.stringify(session);
        localStorage.setItem("sessionData" + username, sessionData);
    }
	else
	{
		waveCount = sessionCurrent.wave;
		timer = sessionCurrent.timer;
	}
    

}

function updateSession()
{
    const session = {uname: username, wave: waveCount, timer: valDecrease}
    const sessionData = JSON.stringify(session);
    localStorage.setItem("sessionData" + username, sessionData);
}

function assignCommands()
{
    commands[0] = Math.floor(Math.random() * maxInputs) + 1;
    while (commands[0] === prevCommand)
    {
        commands[0] = Math.floor(Math.random() * maxInputs) + 1;
    }

    for (i = 1; i < maxInputs; i++)
    {
        commands[i] = Math.floor(Math.random() * maxInputs) + 1;
        while (commands[i] === commands[i - 1] || 
               commands[i] === commands[i - 2] ||
               commands[i] === commands[i - 3] ||
               commands[i] === commands[i - 4])
        {
            commands[i] = Math.floor(Math.random() * maxInputs) + 1;
        }
    }
}

function resetButtons()
{
    console.log("resetting");
    for (i = 0; i < maxInputs; i++)
    {
        inputs[i] = 0;
        activeButtons[i] = true;
    }
    assignCommands();
    inputIndex = 0;
	val = 100;
}

function newWave()
{
    valDecrease *= 1.1;
	waveCount++;
	if (waveCount >= 3)
	{
		maxInputs = 4;
		endInput = 3;
	}
	if (waveCount >= 5)
	{
		maxInputs = 5;
		endInput = 4;
	}
	updateSession();
}

let character = new Image();
character.src = "assets/img/spritesheet.png";

let buttonSprite = new Image();
buttonSprite.src = "assets/img/pokeballs.png";

let blockSprite = new Image();
blockSprite.src = "assets/img/snorlax.jpg";

let backgroundSprite = new Image();
backgroundSprite.src = "assets/img/background.png";

let explosionSprite = new Image();
explosionSprite.src = "assets/img/explosion.png";

// GameObject holds positional information
// Can be used to hold other information based on requirements
function GameObject(spritesheet, x, y, width, height) {
    this.spritesheet = spritesheet;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.mvmtDirection = "None";
}

// Default Player
let player = new GameObject(character, 400, 200, 200, 200);
let button = new GameObject(buttonSprite, 200, 300, 100, 100);
let button2 = new GameObject(buttonSprite, 300,300,100,100);
let button3 = new GameObject(buttonSprite, 400,300,100,100);
let button4 = new GameObject(buttonSprite, 500,300,100,100);
let button5 = new GameObject(buttonSprite, 600,300,100,100);
let reset = new GameObject(buttonSprite, 800,300,100,100);
let block = new GameObject(blockSprite,400,0,100,100);
let boom = new GameObject(explosionSprite,0,0,400,400);

// The GamerInput is an Object that holds the Current
// GamerInput (Left, Right, Up, Down, MouseClicks)
function GamerInput(input) {
    this.action = input; // Hold the current input as a string
}

// Default GamerInput is set to None
let gamerInput = new GamerInput("None"); //No Input


function input(event) {
    if (event.type === "keydown") {
        switch (event.keyCode) {
            case 37: // Left Arrow
                gamerInput = new GamerInput("Left");
                break; //Left key
            case 38: // Up Arrow
                gamerInput = new GamerInput("Up");
                break; //Up key
            case 39: // Right Arrow
                gamerInput = new GamerInput("Right");
                break; //Right key
            case 40: // Down Arrow
                gamerInput = new GamerInput("Down");
                break; //Down key
            default:
                gamerInput = new GamerInput("None"); //No Input
        }
    } else {
        gamerInput = new GamerInput("None");
    }

}

var options = {
    zone: document.getElementById('the_canvas'), 
    color: "blue", 
    zone: document.getElementById("the_canvas"),
}

var dynamic = nipplejs.create(options);

dynamic.on('added', function (evt, nipple) {
    //nipple.on('start move end dir plain', function (evt) {
    nipple.on('dir:up', function (evt, data) {
       console.log("direction up");
       gamerInput = new GamerInput("Up");
    });
    nipple.on('dir:down', function (evt, data) {
        console.log("direction down");
        gamerInput = new GamerInput("Down");
     });
     nipple.on('dir:left', function (evt, data) {
        console.log("direction left");
        gamerInput = new GamerInput("Left");
     });
     nipple.on('dir:right', function (evt, data) {
        console.log("direction right");
        gamerInput = new GamerInput("Right");
     });
     nipple.on('end', function (evt, data) {
        gamerInput = new GamerInput("None");
     });
});


// Spritesheet atlas references
// row 0 down
// row 1 up
// row 2 left
// row 3 right



function moveUp()
{
    if (player.y < 0){
        console.log("top border");
    }
    else{
        currentDirection = 1;
        player.y -= speed;
    }
    
}
function moveDown()
{
    if (player.y + scaledHeight > canvas.height){
        console.log("bottom border");
    }
    else
    {
        currentDirection = 0;
        player.y += speed;
    }
}
function moveLeft()
{
    if (player.x < 0){
        console.log("left border");
    }
    else
    {
        currentDirection = 2;
        player.x -= speed;
    }
}
function moveRight()
{
    if (player.x + scaledWidth > canvas.width){
        console.log("right border");
    }
    else
    {
        currentDirection = 3;
        player.x += speed;
    }
}

function dash()
{
    if (currentDirection == 1)
    {
        player.y -= 20;
    }
    if (currentDirection == 0)
    {
        player.y += 20;
    }
    if (currentDirection == 2)
    {
        player.x -= 20;
    }
    if (currentDirection == 3)
    {
        player.x += 20;
    }
}

function inputControl()
{
    
    if (gamerInput.action === "Up")
    {    
         moveUp();
    }
    
    if (gamerInput.action === "Down")
    {    
        moveDown();
     }

    if (gamerInput.action === "Left")
    {    
        moveLeft();
    }

    if (gamerInput.action === "Right")
    {    
        moveRight();
    }
    if (gamerInput.action === "Jump")
    {
        dash();
    }
}

function successConditions()
{
    if (inputs[0] === commands[0] &&
        inputs[1] === commands[1] &&
        inputs[2] === commands[2] &&
        inputs[3] === commands[3] &&
        inputs[4] === commands[4]
    )
    {
        console.log("Win");
        return "win";
    }
    
    else if (inputs[endInput] != 0)
    {
        console.log("Lose");
        return "lose";
    }
        
    else
    {
        return "neutral";
    }
}

function pressingButton(buttonNum)
{
    console.log("collision with Button ", buttonNum.toString());
    activeButtons[buttonNum - 1] = false;
    inputs[inputIndex] = buttonNum;
    inputIndex++;
}

function resetInputs()
{
	console.log("reset button");
	for (i = 0; i < maxInputs; i++)
	{
		inputs[i] = 0;
		activeButtons[i] = true;
	}
	inputIndex = 0;
}

function update() 
{
if (gameStart)
{
    if (val <= 0)
    {
        gameOver = true;
    }
    inputControl();
	if (buttonCollision(reset.x, reset.y))
	{
		resetInputs();
	}
    if (buttonCollision(button.x, button.y) && activeButtons[0])
    {
        pressingButton(1);
    }
    else if (buttonCollision(button2.x, button2.y) && activeButtons[1])
    {
        pressingButton(2);
    }
    else if (buttonCollision(button3.x, button3.y) && activeButtons[2])
    {
        pressingButton(3);
    }
    else if (buttonCollision(button4.x, button4.y) && activeButtons[3])
    {
        pressingButton(4);
    }
    else if (buttonCollision(button5.x, button5.y) && activeButtons[4])
    {
        pressingButton(5);
    }
    if (successConditions() === "win")
    {
		if (frames > 60)
		{
			console.log("frame reset");
			frames = 0;
		}
        prevCommand = commands[0];
        setTimeout(resetButtons,1000);
        val = 100;
		if (frames === 60)
		{
			console.log("1 second");
			newWave();
			frames = 0;
		}
    }
    else if (successConditions() === "lose")
    {
        prevCommand = commands[0];
        setTimeout(resetInputs,1000);
    }
   frames++;
}
}

function drawFrame(image, frameX, frameY, canvasX, canvasY) {
    context.drawImage(image,
                  frameX * width, frameY * height, width, height,
                  canvasX, canvasY, scaledWidth, scaledHeight);
}

function animate() {
    if (gamerInput.action != "None"){
        frameCount++;
        if (frameCount >= frameLimit) {
            frameCount = 0;
            currentLoopIndex++;
            if (currentLoopIndex >= walkLoop.length) {
                currentLoopIndex = 0;
            }
        }      
    }
    else{
        currentLoopIndex = 0;
    }
    drawFrame(player.spritesheet, walkLoop[currentLoopIndex], currentDirection, player.x, player.y);
}

setInterval(animateBoom, 50);


function animateBoom()
{
    if (gameOver === true)
    {
        console.log("boom");
        if (currentBoomIndex < 9)
        {
            currentBoomIndex++;
        }
        else
        {
            currentBoomIndex = 0;
            boomRow += 100;
        }
    }
}

function manageButton(buttonPositionX, buttonPositionY, frameX, frameY){
    // place the button
    context.drawImage(buttonSprite, frameX, frameY, 120, 120, buttonPositionX, buttonPositionY, buttonWidth, buttonHeight);
}

function buttonCollision(buttonPositionX, buttonPositionY)
{
    if (buttonPositionX < player.x + scaledWidth && //collision from left to right
        buttonPositionX + buttonWidth > player.x && // collision from right to left
        buttonPositionY < player.y + scaledHeight && // collision from top to bottom
        buttonPositionY + buttonHeight > player.y // collision from bottom to top
        )
    {
        return true;
    }
    else{
        return false;
    }
}

function manageBlock()
{
    if (block.x <= player.x + scaledWidth && player.x < block.x + blockWidthHeight)
    {
        if (player.y < block.y + blockWidthHeight)
        {
            player.x -= speed;
        }
    }
    
    if (block.x + blockWidthHeight >= player.x && player.x + scaledWidth >= block.x)
    {
        if (player.y < block.y + blockWidthHeight)
        {
            player.x += speed;
        }
    }

    if (player.y <= block.y + blockWidthHeight && player.x >= block.x && player.x + scaledWidth <= block.x + blockWidthHeight)
    {
        player.y += speed;
    }
}

function manageCommands()
{
    context.fillStyle = "white";
    context.strokeStyle = "black";
    context.font = "25px Arial";

    context.strokeText("Commands:",700,40);
    context.fillText("Commands:",700,40);
    
    manageButton(800 + (35 * 0),50, 160 * (commands[0] - 1), 0);
    manageButton(800 + (35 * 1),50, 160 * (commands[1] - 1), 0);
    manageButton(800 + (35 * 2),50, 160 * (commands[2] - 1), 0);
    manageButton(800 + (35 * 3),50, 160 * (commands[3] - 1), 0);
    manageButton(800 + (35 * 4),50, 160 * (commands[4] - 1), 0);

    context.strokeText("Inputs:",720,120);
    context.fillText("Inputs:",720,120);
    manageButton(800 + (35 * 0),100, 160 * (inputs[0] - 1), 0);
    manageButton(800 + (35 * 1),100, 160 * (inputs[1] - 1), 0);
    manageButton(800 + (35 * 2),100, 160 * (inputs[2] - 1), 0);
    manageButton(800 + (35 * 3),100, 160 * (inputs[3] - 1), 0);
    manageButton(800 + (35 * 4),100, 160 * (inputs[4] - 1), 0);
}

function draw() {
    context.clearRect(0,0, canvas.width, canvas.height);
    context.drawImage(blockSprite,400,0,blockWidthHeight,blockWidthHeight);
	context.drawImage(backgroundSprite,0,0,1000,600);
    manageButton(button.x,button.y, 0, 0);
    manageButton(button2.x,button2.y, 160, 0);
    manageButton(button3.x,button3.y, 160 * 2, 0);
	if (maxInputs >= 4)
    {
		manageButton(button4.x,button4.y, 160 * 3, 0);
	}
	if (maxInputs >= 5)
    {
		manageButton(button5.x,button5.y, 160 * 4, 0);
	}
	manageButton(reset.x,reset.y, 160 * 5, 0);
    manageBlock();
    animate();
    drawTimer();
    manageCommands();
    context.strokeText(("Wave " + waveCount.toString()),30,80);
	context.fillText(("Wave " + waveCount.toString()),30,80);
    
}

function gameOverDraw()
{
    context.clearRect(0,0, canvas.width, canvas.height);
    context.fillStyle = "black";
    context.fillRect(0,0,1000,500);
    animateBoom();
    context.drawImage(boom.spritesheet,
        currentBoomIndex, boomRow, 100, 100,
        boom.x, boom.y, 1000, 500);

    context.fillStyle = "red";
    context.strokeStyle = "black";
    context.font = "100px Arial";
    context.strokeText("GAME OVER",150,200);
    context.fillText("GAME OVER",150,200);

    context.font = "30px Arial";
    context.fillStyle = "white";
    context.strokeText("The timer ran out!",350,250);
    context.fillText("The timer ran out!",350,250);
    
    context.strokeText("Press to retry!",370,300);
    context.fillText("Press to retry!",370,300);
}

function gameloop() {
    update();
    if (gameOver === false)
    {
        draw();
    }
    else
    {
        gameOverDraw();
    }
    window.requestAnimationFrame(gameloop);
}


function drawTimer() {

    // Draw the background
    context.fillStyle = "blue";
    context.fillRect(0, 0, TimerWidth, TimerHeight);
  
    // Draw the fill 
    context.fillStyle = "#00FF00";
    let fillVal = Math.min(Math.max(val / max, 0), 1);
    context.fillRect(0, 0, fillVal * TimerWidth, TimerHeight);

    context.fillStyle = "pink";
  }

  setInterval(function(){
    //console.log("decreasing val");
    val = val - valDecrease;
    drawTimer();
  }, 1);

  function mousePress(event)
{
    if (gameOver)
    {
        gameOver = false;
        valDecrease = 0.01;
        waveCount = 0;
        maxInputs = 3;
        endInput = 2;
        commands[3] = 0;
        commands[4] = 0;
        resetButtons();
        player.x = 400;
        player.y = 200;
        currentDirection = 0;
        currentBoomIndex = 0;
        boomRow = 0;
        updateSession();
    }
}

// Handle Active Browser Tag Animation
window.requestAnimationFrame(gameloop);

// https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame

window.addEventListener('click', mousePress);
window.addEventListener('keydown', input);
// disable the second event listener if you want continuous movement
window.addEventListener('keyup', input);