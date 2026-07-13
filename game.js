const startBtn = document.getElementById("startBtn");

const menu = document.getElementById("menu");
const game = document.getElementById("game");

const questionEl = document.getElementById("question");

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

function newQuestion(){

    resultEl.textContent = "";

    const correct =
        cidrPairs[Math.floor(Math.random() * cidrPairs.length)];

    correctAnswer = correct.cidr;

    questionEl.textContent = correct.mask;

    let answers = [correct.cidr];

    while(answers.length < 4){

        const random =
            cidrPairs[Math.floor(Math.random() * cidrPairs.length)].cidr;

        if(!answers.includes(random)){
            answers.push(random);
        }
    }

    answers = shuffle(answers);

    btnA.textContent = answers[0];
    btnB.textContent = answers[1];
    btnC.textContent = answers[2];
    btnD.textContent = answers[3];
}

function checkAnswer(answer){

    if(answer === correctAnswer){

        score += 10;

        resultEl.textContent = "✔ Richtig";
        resultEl.style.color = "lime";

    }else{

        score -= 5;

        resultEl.textContent = "✖ Falsch";
        resultEl.style.color = "red";
    }

    scoreEl.textContent = score;

    setTimeout(newQuestion,300);
}

function startGame(){

    score = 0;
    time = 60;

    scoreEl.textContent = score;
    timeEl.textContent = time;

    menu.classList.add("hidden");
    game.classList.remove("hidden");

    newQuestion();

    const timer = setInterval(() => {

        time--;
        timeEl.textContent = time;

        if(time <= 0){

            clearInterval(timer);

            alert(
                "Spiel beendet!\n\nPunkte: " + score
            );

            location.reload();
        }

    },1000);
}

/* Maus */

btnA.addEventListener("click", () =>
    checkAnswer(btnA.textContent)
);

btnB.addEventListener("click", () =>
    checkAnswer(btnB.textContent)
);

btnC.addEventListener("click", () =>
    checkAnswer(btnC.textContent)
);

btnD.addEventListener("click", () =>
    checkAnswer(btnD.textContent)
);

/* Tastatur */

document.addEventListener("keydown",(e)=>{

    const key = e.key.toLowerCase();

    if(key === "a"){
        checkAnswer(btnA.textContent);
    }

    if(key === "b"){
        checkAnswer(btnS.textContent);
    }

    if(key === "c"){
        checkAnswer(btnC.textContent);
    }

    if(key === "d"){
        checkAnswer(btnD.textContent);
    }

   
});

startBtn.addEventListener("click", startGame);
































