let gameMode = "";
const menu = document.getElementById("menu");
const game = document.getElementById("game");
const questionEl = document.getElementById("question");

const correctSound = { play() {} };
const wrongSound = { play() {} };
const gameOverSound = { play() {} };

let timerId = null;
let fallIntervalId = null; // Neu: Um das Fallen kontrollieren zu können

const cidrBtn = document.getElementById("cidrBtn");
const networkBtn = document.getElementById("networkBtn");
const broadcastBtn = document.getElementById("broadcastBtn");

const btnA = document.getElementById("btnA");
const btnB = document.getElementById("btnB");
const btnC = document.getElementById("btnC");
const btnD = document.getElementById("btnD");

const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const resultEl = document.getElementById("result");

let score = 0;
let time = 60;
let correctAnswer = "";

const cidrPairs = [
    {mask:"255.255.255.0", cidr:"/24"},
    {mask:"255.255.255.128", cidr:"/25"},
    {mask:"255.255.255.192", cidr:"/26"},
    {mask:"255.255.255.224", cidr:"/27"},
    {mask:"255.255.255.240", cidr:"/28"},
    {mask:"255.255.255.248", cidr:"/29"},
    {mask:"255.255.255.252", cidr:"/30"}
];

function shuffle(array){
    return array.sort(() => Math.random() - 0.5);
}

function createCIDRQuestion() {
    const pair = cidrPairs[Math.floor(Math.random() * cidrPairs.length)];
    questionEl.textContent = `Welche CIDR entspricht der Subnetzmaske ${pair.mask}?`;
    correctAnswer = pair.cidr;

    const answers = [pair.cidr];
    while (answers.length < 4) {
        const candidate = cidrPairs[Math.floor(Math.random() * cidrPairs.length)].cidr;
        if (!answers.includes(candidate)) {
            answers.push(candidate);
        }
    }

    const shuffled = shuffle(answers);
    btnA.textContent = shuffled[0];
    btnB.textContent = shuffled[1];
    btnC.textContent = shuffled[2];
    btnD.textContent = shuffled[3];
}

function newQuestion() {
    if (resultEl) resultEl.textContent = "";

    if (gameMode === "cidr") {
        createCIDRQuestion();
    } else if (gameMode === "network") {
        createNetworkQuestion();
    } else if (gameMode === "broadcast") {
        createBroadcastQuestion();
    } else if (gameMode === "binary") {
        createBinaryQuestion();
    } else if (gameMode === "decimal") {
        createDecimalQuestion();
    } else {
        createCIDRQuestion();
    }

    questionY = 100;
    if (questionEl) questionEl.style.top = questionY + "px";
}

function checkAnswer(answer){
    if (answer === correctAnswer) {
        combo++;
        const points = 10 * combo;
        score += points;
        if (resultEl) {
            resultEl.textContent = "✔ Richtig";
            resultEl.style.color = "lime";
        }
        if (explanation) explanation.textContent = "Gut gemacht!";
        correctSound.play();
    } else {
        combo = 0;
        score = Math.max(0, score - 5);
        if (resultEl) {
            resultEl.textContent = "✖ Falsch";
            resultEl.style.color = "red";
        }
        if (explanation) explanation.textContent = "Falsch! Richtige Antwort: " + correctAnswer;
        wrongSound.play();
    }

    if (scoreEl) scoreEl.textContent = score;
    if (comboEl) comboEl.textContent = combo;

    if (score > highscore) {
        highscore = score;
        localStorage.setItem("highscore", highscore);
        if (highscoreEl) highscoreEl.textContent = highscore;
    }

    setTimeout(newQuestion, 300);
}

function startGame(){
    score = 0;
    combo = 0;

    if (difficulty === "easy") {
        time = 90;
        fallSpeed = 1;
    } else if (difficulty === "medium") {
        time = 60;
        fallSpeed = 2;
    } else if (difficulty === "hard") {
        time = 30;
        fallSpeed = 3;
    }

    if (scoreEl) scoreEl.textContent = score;
    if (comboEl) comboEl.textContent = combo;
    if (timeEl) timeEl.textContent = time;

    if (menu) menu.classList.add("hidden");
    if (game) game.classList.remove("hidden");
    newQuestion();

    if (timerId !== null) clearInterval(timerId);
    if (fallIntervalId !== null) clearInterval(fallIntervalId); // Altes Fallen stoppen

    // Fallen erst hier beim Start aktivieren!
    fallIntervalId = setInterval(updateQuestionPosition, 16);

    timerId = setInterval(() => {
        time--;
        if (timeEl) timeEl.textContent = time;

        if (time <= 0) {
            clearInterval(timerId);
            clearInterval(fallIntervalId); // Fallen stoppen bei Game Over
            timerId = null;
            
            if (document.getElementById("finalScore")) {
                document.getElementById("finalScore").textContent = "Punkte: " + score;
            }
            if (document.getElementById("gameOver")) {
                document.getElementById("gameOver").classList.remove("hidden");
            }
            if (game) game.classList.add("hidden");
            gameOverSound.play();

            if (score > highscore) {
                highscore = score;
                localStorage.setItem("highscore", highscore);
                if (highscoreEl) highscoreEl.textContent = highscore;
            }

            // Optional: location.reload() wirft dich sofort wieder ins Hauptmenü. 
            // Wenn du willst, dass man den Game-Over-Bildschirm sieht, kommentiere es aus.
            // location.reload();
        }
    }, 1000);
}

/* Maus Events */
if (btnA) btnA.addEventListener("click", () => checkAnswer(btnA.textContent));
if (btnB) btnB.addEventListener("click", () => checkAnswer(btnB.textContent));
if (btnC) btnC.addEventListener("click", () => checkAnswer(btnC.textContent));
if (btnD) btnD.addEventListener("click", () => checkAnswer(btnD.textContent));

/* Tastatur */
document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "a" && btnA) checkAnswer(btnA.textContent);
    if (key === "b" && btnB) checkAnswer(btnB.textContent);
    if (key === "c" && btnC) checkAnswer(btnC.textContent);
    if (key === "d" && btnD) checkAnswer(btnD.textContent);
});

if (cidrBtn) cidrBtn.addEventListener("click", () => { gameMode = "cidr"; startGame(); });
if (networkBtn) networkBtn.addEventListener("click", () => { gameMode = "network"; startGame(); });
if (broadcastBtn) broadcastBtn.addEventListener("click", () => { gameMode = "broadcast"; startGame(); });

function randomIP() {
    return {
        a: 192,
        b: 168,
        c: Math.floor(Math.random() * 10),
        d: Math.floor(Math.random() * 256)
    };
}

function createNetworkQuestion() {
    const ip = randomIP();
    const mask = 27;
    const network = Math.floor(ip.d / 32) * 32; 
    questionEl.textContent = `${ip.a}.${ip.b}.${ip.c}.${ip.d}/${mask}`;
    correctAnswer = `${ip.a}.${ip.b}.${ip.c}.${network}`;
    createIPAnswers(correctAnswer);
}

function createBroadcastQuestion() {
    const ip = randomIP();
    const mask = 27;
    const network = Math.floor(ip.d / 32) * 32; 
    const broadcast = network + 31; 
    questionEl.textContent = `${ip.a}.${ip.b}.${ip.c}.${ip.d}/${mask}`;
    correctAnswer = `${ip.a}.${ip.b}.${ip.c}.${broadcast}`;
    createIPAnswers(correctAnswer);
}

function createIPAnswers(correct) {
    let answers = [correct];
    while (answers.length < 4) {
        const parts = correct.split('.');
        const last = Math.floor(Math.random() * 256);
        const fake = `${parts[0]}.${parts[1]}.${parts[2]}.${last}`;
        if (!answers.includes(fake)) {
            answers.push(fake);
        }
    }
    answers = shuffle(answers);
    if (btnA) btnA.textContent = answers[0];
    if (btnB) btnB.textContent = answers[1];
    if (btnC) btnC.textContent = answers[2];
    if (btnD) btnD.textContent = answers[3];
}

const binaryBtn = document.getElementById("binaryBtn");
const decimalBtn = document.getElementById("decimalBtn");

if (binaryBtn) binaryBtn.addEventListener("click", () => { gameMode = "binary"; startGame(); });
if (decimalBtn) decimalBtn.addEventListener("click", () => { gameMode = "decimal"; startGame(); });

function randomByte() {
    return Math.floor(Math.random() * 256);
}

function decimalToBinary(number) {
    return number.toString(2).padStart(8, '0');
}

function createBinaryQuestion() {
    let number = randomByte();
    let binary = decimalToBinary(number);
    questionEl.textContent = binary;
    correctAnswer = number.toString();
    createNumberAnswers(correctAnswer);
}

function createDecimalQuestion() {
    let number = randomByte();
    questionEl.textContent = number;
    correctAnswer = decimalToBinary(number);
    createBinaryAnswers(correctAnswer);
}

function createNumberAnswers(correct) {
    let answers = [correct];
    while (answers.length < 4) {
        let fake = randomByte().toString();
        if (!answers.includes(fake)) {
            answers.push(fake);
        }
    }

    if (comboEl) {
        comboEl.classList.add("combo-fire");
        setTimeout(() => {
            comboEl.classList.remove("combo-fire");
        }, 400);
    }

    answers = shuffle(answers);
    if (btnA) btnA.textContent = answers[0];
    if (btnB) btnB.textContent = answers[1];
    if (btnC) btnC.textContent = answers[2];
    if (btnD) btnD.textContent = answers[3];
}

function createBinaryAnswers(correct) {
    let answers = [correct];
    while (answers.length < 4) {
        let fake = decimalToBinary(randomByte());
        if (!answers.includes(fake)) {
            answers.push(fake);
        }
    }
    answers = shuffle(answers);
    if (btnA) btnA.textContent = answers[0];
    if (btnB) btnB.textContent = answers[1];
    if (btnC) btnC.textContent = answers[2];
    if (btnD) btnD.textContent = answers[3];
}

let difficulty = "easy";
let combo = 0;
let highscore = parseInt(localStorage.getItem("highscore"), 10) || 0;

const comboEl = document.getElementById("combo");
const highscoreEl = document.getElementById("highscore");
const explanation = document.getElementById("explanation");
const restartBtn = document.getElementById("restartBtn");

if (comboEl) comboEl.textContent = combo;
if (highscoreEl) highscoreEl.textContent = highscore;
if (explanation) explanation.textContent = "";

const easyBtn = document.getElementById("easyBtn");
const mediumBtn = document.getElementById("mediumBtn");
const hardBtn = document.getElementById("hardBtn");

if (easyBtn) {
    easyBtn.onclick = () => {
        difficulty = "easy";
        easyBtn.style.backgroundColor = "pink";
        if (mediumBtn) mediumBtn.style.backgroundColor = "purple";
        if (hardBtn) hardBtn.style.backgroundColor = "blue";
    }
}
if (mediumBtn) {
    mediumBtn.onclick = () => {
        difficulty = "medium";
        if (easyBtn) easyBtn.style.backgroundColor = "pink";
        mediumBtn.style.backgroundColor = "purple";
        if (hardBtn) hardBtn.style.backgroundColor = "blue";
    }
}
if (hardBtn) {
    hardBtn.onclick = () => {
        difficulty = "hard";
        if (easyBtn) easyBtn.style.backgroundColor = "pink";
        if (mediumBtn) mediumBtn.style.backgroundColor = "purple";
        hardBtn.style.backgroundColor = "blue";
    }
}

if (restartBtn) {
    restartBtn.addEventListener("click", () => {
        location.reload();
    });
}

let questionY = 100;
let fallSpeed = 1;

function updateQuestionPosition() {
    questionY += fallSpeed;
    if (questionEl) questionEl.style.top = questionY + "px";
    if (questionY > 400) {
        combo = 0;
        if (comboEl) comboEl.textContent = combo;
        newQuestion();
    }
}