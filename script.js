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

// 2. THE BRIDGE (Attaching functions to the window so HTML buttons work)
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
    { id: 'q1', question: "My favorite local dish?", options: [{name:'Jollof', img:'https://images.unsplash.com/photo-1567103472667-6898f3a99ee2?w=200'}, {name:'Banku', img:'https://images.unsplash.com/photo-1512058560366-cd242945863e?w=200'}, {name:'Fufu', img:'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200'}, {name:'Waakye', img:'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=200'}]},
    { id: 'q2', question: "Morning or Night person?", options: [{name:'Morning', img:'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=200'}, {name:'Night', img:'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=200'}]},
    { id: 'q3', question: "My Dream Vacation?", options: [{name:'Beach', img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200'}, {name:'Mountain', img:'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=200'}]},
    { id: 'q4', question: "Ideal Superpower?", options: [{name:'Flight', img:'https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=200'}, {name:'Time Control', img:'https://images.unsplash.com/photo-1508921334182-f274bbfe3f1d?w=200'}]},
    { id: 'q5', question: "Best Pet?", options: [{name:'Dog', img:'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200'}, {name:'Cat', img:'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200'}]},
    { id: 'q6', question: "Gaming or Sports?", options: [{name:'Gaming', img:'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=200'}, {name:'Sports', img:'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=200'}]},
    { id: 'q7', question: "Introvert or Extrovert?", options: [{name:'Introvert', img:'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=200'}, {name:'Extrovert', img:'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=200'}]},
    { id: 'q8', question: "Movies or Music?", options: [{name:'Movies', img:'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=200'}, {name:'Music', img:'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200'}]},
    { id: 'q9', question: "Coffee or Tea?", options: [{name:'Coffee', img:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200'}, {name:'Tea', img:'https://images.unsplash.com/photo-1544787210-22bb840c5d6f?w=200'}]},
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
    wrapper.innerHTML = QUIZ_CONFIG.map((q, i) => `
        <div class="glass-card">
            <h3>${i+1}. ${q.question}</h3>
            <div class="image-grid">
                ${q.options.map(opt => `
                    <label class="option-card">
                        <img src="${opt.img}">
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
    let complete = true;
    QUIZ_CONFIG.forEach(q => {
        const val = document.querySelector(`input[name="create_${q.id}"]:checked`)?.value;
        if(val) answers[q.id] = val; else complete = false;
    });

    if(!complete) return alert("Please answer all 10 questions!");

    try {
        await setDoc(doc(db, "quizzes", currentUser), {
            creator: currentUser,
            answers: answers,
            timestamp: new Date().toISOString()
        });
        alert("Quiz Live!");
        updateDashboard();
        showView('dashboard-view');
    } catch (e) { alert("Error: " + e.message); }
}

async function updateDashboard() {
    document.getElementById('dash-user-name').textContent = currentUser;
    const link = `${window.location.origin}${window.location.pathname}?quizId=${currentUser}`;
    document.getElementById('share-link-input').value = link;

    const q = query(collection(db, "attempts"), where("target", "==", currentUser));
    const snap = await getDocs(q);
    const historyDiv = document.getElementById('quiz-history');
    
    let html = "";
    snap.forEach(doc => {
        const data = doc.data();
        html += `<div class="history-item"><span><b>${data.player}</b></span><span class="history-score">${data.score}/10</span></div>`;
    });
    historyDiv.innerHTML = html || "<p>No plays yet. Share your link!</p>";
}

async function startPlay(quizId) {
    const docRef = doc(db, "quizzes", quizId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return alert("Quiz not found!");

    const quiz = docSnap.data();
    document.getElementById('playing-title').textContent = `${quiz.creator}'s Vibe`;
    const wrapper = document.getElementById('play-wrapper');
    wrapper.innerHTML = QUIZ_CONFIG.map(q => `
        <div class="glass-card">
            <h3>${q.question}</h3>
            <div class="image-grid">
                ${q.options.map(opt => `
                    <label class="option-card">
                        <img src="${opt.img}">
                        <input type="radio" name="play_${q.id}" value="${opt.name}">
                        <span>${opt.name}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('');
    wrapper.dataset.quizId = quizId;
    showView('play-view');
}

async function submitQuiz() {
    const quizId = document.getElementById('play-wrapper').dataset.quizId;
    const quizSnap = await getDoc(doc(db, "quizzes", quizId));
    const quiz = quizSnap.data();
    
    let score = 0;
    QUIZ_CONFIG.forEach(q => {
        if(document.querySelector(`input[name="play_${q.id}"]:checked`)?.value === quiz.answers[q.id]) score++;
    });

    await addDoc(collection(db, "attempts"), {
        player: currentUser || "A Guest",
        target: quizId,
        score: score,
        timestamp: new Date().toISOString()
    });

    document.getElementById('score-circle').textContent = (score * 10) + "%";
    document.getElementById('result-msg').textContent = score > 6 ? "Wow! You really know them!" : "You need to hang out more!";
    showView('result-view');
}

function showView(id) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    const target = document.getElementById(id);
    if(target) target.classList.remove('hidden');
}

function copyLink() {
    const input = document.getElementById("share-link-input");
    input.select();
    input.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(input.value);
    alert("Link Copied!");
}

function shareToWhatsApp() {
    const link = document.getElementById('share-link-input').value;
    const text = `Think you know me? Prove it! Take my Vibe Test 🎯\n${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

// 5. AUTO-LOADER
window.onload = () => {
    const params = new URLSearchParams(window.location.search);
    if(params.has('quizId')) {
        startPlay(params.get('quizId'));
    } else if(currentUser) {
        updateDashboard();
        showView('dashboard-view');
    }
};
