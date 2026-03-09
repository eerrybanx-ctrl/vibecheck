import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc, addDoc, collection, query, where, getDocs } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 1. FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDFP1oSo59ZAQulpOVGABA4IcjqLv2MrWk",
  authDomain: "vibecheck-b65ed.firebaseapp.com",
  projectId: "vibecheck-b65ed",
  storageBucket: "vibecheck-b65ed.firebasestorage.app",
  messagingSenderId: "33781613146",
  appId: "1:33781613146:web:7a7ce100a9949aa61fce63",
  measurementId: "G-GVJNF0BCF7"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 2. THE BRIDGE
window.login = login;
window.logout = logout;
window.saveQuiz = saveQuiz;
window.submitQuiz = submitQuiz;
window.showView = showView;
window.copyLink = copyLink;
window.shareToWhatsApp = shareToWhatsApp;
window.renderEditor = renderEditor;
window.startPlay = startPlay;

// 3. APP VARIABLES
let currentUser = localStorage.getItem('vibe_user');

const QUIZ_CONFIG = [
    { id: 'q1', question: "My favorite music vibe?", options: [{name:'Afrobeats', img:'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300'}, {name:'Hip Hop', img:'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300'}]},
    { id: 'q2', question: "Morning or Night person?", options: [{name:'Morning', img:'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=200'}, {name:'Night', img:'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=200'}]},
    { id: 'q3', question: "My Dream Vacation?", options: [{name:'Beach', img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200'}, {name:'Mountain', img:'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=200'}]},
    { id: 'q4', question: "Ideal Superpower?", options: [{name:'Flight', img:'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=200'}, {name:'Super Strength', img:'https://images.unsplash.com/photo-1471180625745-944903837c22?w=200'}]},
    { id: 'q5', question: "Best Pet?", options: [{name:'Dog', img:'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200'}, {name:'Cat', img:'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=200'}]},
    { id: 'q6', question: "Gaming or Sports?", options: [{name:'Gaming', img:'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=200'}, {name:'Sports', img:'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=200'}]},
    { id: 'q7', question: "Introvert or Extrovert?", options: [{name:'Introvert', img:'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=200'}, {name:'Extrovert', img:'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=200'}]},
    { id: 'q8', question: "Movies or Music?", options: [{name:'Movies', img:'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=200'}, {name:'Music', img:'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200'}]},
    { id: 'q9', question: "Coffee or Tea?", options: [{name:'Coffee', img:'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300'}, {name:'Tea', img:'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=300'}]},
    { id: 'q10', question: "Spend or Save?", options: [{name:'Spend', img:'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=200'}, {name:'Save', img:'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=200'}]}
];

// 4. CORE FUNCTIONS
async function login() {
    const user = document.getElementById('username').value.trim();
    if(user) {
        currentUser = user;
        localStorage.setItem('vibe_user', user);
        await updateDashboard();
        showView('dashboard-view');
    }
}

function logout() {
    localStorage.removeItem('vibe_user');
    location.reload();
}

function renderEditor() {
    const wrapper = document.getElementById('questions-wrapper');
    if(!wrapper) return;
    wrapper.innerHTML = QUIZ_CONFIG.map((q, i) => `
        <div class="glass-card">
            <h3>${i+1}. ${q.question}</h3>
            <div class="image-grid">
                ${q.options.map(opt => `
                    <label class="option-card">
                        <img src="${opt.img}" alt="${opt.name}">
                        <input type="radio" name="create_${q.id}" value="${opt.name}">
                        <span>${opt.name}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('');
}

async function saveQuiz() {
    const answers = {};
    QUIZ_CONFIG.forEach(q => {
        const val = document.querySelector(`input[name="create_${q.id}"]:checked`)?.value;
        if(val) answers[q.id] = val;
    });

    if(Object.keys(answers).length === 0) return alert("Select at least one answer!");

    try {
        await setDoc(doc(db, "quizzes", currentUser), {
            creator: currentUser,
            answers: answers,
            timestamp: new Date().toISOString()
        });
        alert("Quiz Live!");
        await updateDashboard();
        showView('dashboard-view');
    } catch (e) { alert("Error: " + e.message); }
}

async function updateDashboard() {
    const nameSpan = document.getElementById('dash-user-name');
    if(nameSpan) nameSpan.textContent = currentUser;
    
    const linkInput = document.getElementById('share-link-input');
    const link = `${window.location.origin}${window.location.pathname}?quizId=${currentUser}`;
    if(linkInput) linkInput.value = link;

    const q = query(collection(db, "attempts"), where("target", "==", currentUser));
    const snap = await getDocs(q);
    const historyDiv = document.getElementById('quiz-history');
    
    if(historyDiv) {
        let attempts = [];
        snap.forEach(doc => attempts.push(doc.data()));

        // SORTING: Putting highest scores at the top (The Leaderboard)
        attempts.sort((a, b) => b.score - a.score);

        let html = "<h4>🏆 Leaderboard</h4>";
        attempts.forEach((data, index) => {
            const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "👤";
            html += `
                <div class="history-item">
                    <span>${medal} <b>${data.player}</b></span>
                    <span class="history-score">${data.score} Points</span>
                </div>`;
        });
        historyDiv.innerHTML = html || "<p>No plays yet. Share your link!</p>";
        
        const countDisplay = document.getElementById('total-plays-count');
        if(countDisplay) countDisplay.textContent = attempts.length;
    }
}

async function startPlay(quizId) {
    const docRef = doc(db, "quizzes", quizId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return alert("Quiz not found!");

    const quiz = docSnap.data();
    const title = document.getElementById('playing-title');
    if(title) title.textContent = `${quiz.creator}'s Vibe`;
    
    const wrapper = document.getElementById('play-wrapper');
    if(wrapper) {
        const activeQuestions = QUIZ_CONFIG.filter(q => quiz.answers[q.id]);
        wrapper.innerHTML = activeQuestions.map(q => `
            <div class="glass-card">
                <h3>${q.question}</h3>
                <div class="image-grid">
                    ${q.options.map(opt => `
                        <label class="option-card">
                            <img src="${opt.img}" alt="${opt.name}">
                            <input type="radio" name="play_${q.id}" value="${opt.name}">
                            <span>${opt.name}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
        `).join('');
        wrapper.dataset.quizId = quizId;
        wrapper.dataset.totalActive = activeQuestions.length;
    }
    showView('play-view');
}

async function submitQuiz() {
    const wrapper = document.getElementById('play-wrapper');
    const quizId = wrapper.dataset.quizId;
    const totalActive = parseInt(wrapper.dataset.totalActive);
    
    const quizSnap = await getDoc(doc(db, "quizzes", quizId));
    const quiz = quizSnap.data();
    
    let score = 0;
    Object.keys(quiz.answers).forEach(qId => {
        if(document.querySelector(`input[name="play_${qId}"]:checked`)?.value === quiz.answers[qId]) score++;
    });

    await addDoc(collection(db, "attempts"), {
        player: currentUser || "A Guest",
        target: quizId,
        score: score,
        timestamp: new Date().toISOString()
    });

    // VIBE METER LOGIC: Funny messages based on percentage
    const percent = (score / totalActive) * 100;
    let vibeMsg = "";
    if (percent === 100) vibeMsg = "Twin where have you been? 🧬";
    else if (percent >= 70) vibeMsg = "Real recognized real! 🤝";
    else if (percent >= 40) vibeMsg = "You know the basics, but we need to hang out... 🥤";
    else vibeMsg = "Are we even friends? 💀";

    const circle = document.getElementById('score-circle');
    const msg = document.getElementById('result-msg');
    
    if(circle) circle.textContent = `${score}/${totalActive}`;
    if(msg) msg.textContent = vibeMsg;

    showView('result-view');
}

function showView(id) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    const target = document.getElementById(id);
    if(target) target.classList.remove('hidden');
}

function copyLink() {
    const input = document.getElementById("share-link-input");
    if(input) {
        input.select();
        navigator.clipboard.writeText(input.value);
        alert("Link Copied!");
    }
}

function shareToWhatsApp() {
    const input = document.getElementById('share-link-input');
    if(input) {
        const text = `Think you know me? Prove it! Take my Vibe Test 🎯\n${input.value}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
}

window.onload = () => {
    const params = new URLSearchParams(window.location.search);
    if(params.has('quizId')) {
        startPlay(params.get('quizId'));
    } else if(currentUser) {
        updateDashboard();
        showView('dashboard-view');
    }
};
