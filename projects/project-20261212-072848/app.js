const startScreen = document.getElementById('start-screen');
const appUi = document.getElementById('app-ui');
const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const targetBox = document.getElementById('target-box');
const commandLog = document.getElementById('command-log');

let recognition = null;
let isActive = false;
let posX = 50;
let posY = 50;

try {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.lang = 'ar-SA';
        recognition.continuous = true;
        recognition.interimResults = false;
    }
} catch (e) {
    console.error("Speech API error", e);
}

function logCommand(msg) {
    const div = document.createElement('div');
    div.textContent = `> ${msg}`;
    commandLog.prepend(div);
}

function updateBox() {
    targetBox.style.left = `${posX}%`;
    targetBox.style.top = `${posY}%`;
}

function processCommand(text) {
    const cmd = text.toLowerCase();
    logCommand(cmd);

    if (cmd.includes('يمين')) {
        posX = Math.min(90, posX + 15);
    } else if (cmd.includes('شمال') || cmd.includes('يسار')) {
        posX = Math.max(10, posX - 15);
    } else if (cmd.includes('فوق') || cmd.includes('أعلى')) {
        let speed = cmd.includes('بسرعة') ? 25 : 10;
        posY = Math.max(10, posY - speed);
    } else if (cmd.includes('تحت') || cmd.includes('أسفل')) {
        let speed = cmd.includes('بسرعة') ? 25 : 10;
        posY = Math.min(90, posY + speed);
    } else if (cmd.includes('اضغط') || cmd.includes('تعديل')) {
        targetBox.style.backgroundColor = '#e91e63';
        targetBox.textContent = 'تم الضغط';
        setTimeout(() => {
            targetBox.style.backgroundColor = '#2196F3';
            targetBox.textContent = 'اسحبني بالصوت';
        }, 500);
    }
    updateBox();
}

function startListening() {
    if (!recognition) {
        alert('عذراً، متصفحك لا يدعم التعرف على الصوت.');
        return;
    }

    try {
        isActive = true;
        recognition.start();
        statusDot.classList.add('active');
        statusText.textContent = 'جاري الاستماع...';
        startScreen.classList.add('hidden');
        appUi.classList.remove('hidden');
    } catch (e) {
        console.error(e);
    }
}

if (recognition) {
    recognition.onresult = (event) => {
        const last = event.results.length - 1;
        const text = event.results[last][0].transcript;
        processCommand(text);
    };

    recognition.onend = () => {
        if (isActive) {
            try { recognition.start(); } catch(e) {}
        }
    };

    recognition.onerror = (event) => {
        console.error("Recognition Error", event.error);
        if (event.error === 'not-allowed') {
            alert('يرجى السماح بالوصول للميكروفون');
            resetApp();
        }
    };
}

function resetApp() {
    isActive = false;
    try {
        if (recognition) recognition.stop();
    } catch (e) {}
    
    posX = 50;
    posY = 50;
    updateBox();
    commandLog.innerHTML = '';
    statusDot.classList.remove('active');
    appUi.classList.add('hidden');
    startScreen.classList.remove('hidden');
}

btnStart.addEventListener('click', () => {
    // Interaction required for Audio Context / Recognition
    startListening();
});

btnReset.addEventListener('click', () => {
    resetApp();
});