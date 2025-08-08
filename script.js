let currentUser = null;
let marks = [];

function login() {
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    if (!name || !phone) {
        alert('Please enter both name and phone number.');
        return;
    }
    currentUser = { name, phone };
    saveName();
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('marks-section').style.display = 'block';
    loadMarks();
    renderMarks();
    renderChart();
    updateLeaderboard();
}

function logout() {
    currentUser = null;
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('marks-section').style.display = 'none';
    document.getElementById('name').value = '';
    document.getElementById('phone').value = '';
}

function addMark() {
    const year = parseInt(document.getElementById('paper-year').value);
    const essay = parseFloat(document.getElementById('essay-mark').value);
    const mcq = parseFloat(document.getElementById('mcq-mark').value);
    if (isNaN(year) || year < 2000 || year > 2025) {
        alert('Please enter a valid past paper year between 2000 and 2025.');
        return;
    }
    if (isNaN(essay) || isNaN(mcq)) {
        alert('Please enter valid marks.');
        return;
    }
    if (essay < 1 || essay > 50 || mcq < 1 || mcq > 50) {
        alert('Marks must be between 1 and 50.');
        return;
    }
    marks.push({ year, essay, mcq });
    saveMarks();
    renderMarks();
    renderChart();
    updateLeaderboard();
    document.getElementById('paper-year').value = '';
    document.getElementById('essay-mark').value = '';
    document.getElementById('mcq-mark').value = '';
}

function renderMarks() {
    const list = document.getElementById('marks-list');
    list.innerHTML = '';
    marks.forEach((mark, idx) => {
        const li = document.createElement('li');
        li.textContent = `Entry ${idx + 1}: Essay = ${mark.essay}, MCQ = ${mark.mcq}`;
        list.appendChild(li);
    });
}

function saveMarks() {
    if (currentUser) {
        localStorage.setItem('marks_' + currentUser.phone, JSON.stringify(marks));
    }
}

function loadMarks() {
    if (currentUser) {
        const data = localStorage.getItem('marks_' + currentUser.phone);
        marks = data ? JSON.parse(data) : [];
    }
}

function renderChart() {
    if (!window.Chart) return;
    const ctx = document.getElementById('marksChart').getContext('2d');
    if (window.marksChartInstance) {
        window.marksChartInstance.destroy();
    }
    const labels = marks.map((_, idx) => `Entry ${idx + 1}`);
    const essayData = marks.map(m => m.essay);
    const mcqData = marks.map(m => m.mcq);
    window.marksChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                {
                    label: 'Essay',
                    data: essayData,
                    backgroundColor: 'rgba(54, 162, 235, 0.6)'
                },
                {
                    label: 'MCQ',
                    data: mcqData,
                    backgroundColor: 'rgba(255, 206, 86, 0.6)'
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function updateLeaderboard() {
    // Gather all students' marks from localStorage
    let leaderboardData = [];
    let mcqData = [];
    let essayData = [];
    for (let key in localStorage) {
        if (key.startsWith('marks_')) {
            const marksArr = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(marksArr) && marksArr.length > 0) {
                const phone = key.replace('marks_', '');
                let name = localStorage.getItem('name_' + phone) || phone;
                // Combined average
                const total = marksArr.reduce((sum, m) => sum + (m.essay || 0) + (m.mcq || 0), 0);
                const count = marksArr.length * 2;
                const average = count > 0 ? (total / count) : 0;
                leaderboardData.push({ name, phone, average });
                // MCQ average
                const mcqTotal = marksArr.reduce((sum, m) => sum + (m.mcq || 0), 0);
                const mcqAvg = marksArr.length > 0 ? (mcqTotal / marksArr.length) : 0;
                mcqData.push({ name, average: mcqAvg });
                // Essay average
                const essayTotal = marksArr.reduce((sum, m) => sum + (m.essay || 0), 0);
                const essayAvg = marksArr.length > 0 ? (essayTotal / marksArr.length) : 0;
                essayData.push({ name, average: essayAvg });
            }
        }
    }
    // Combined leaderboard
    leaderboardData.sort((a, b) => b.average - a.average);
    const leaderboard = document.getElementById('leaderboard');
    leaderboard.innerHTML = '';
    leaderboardData.slice(0, 10).forEach((entry, idx) => {
        const li = document.createElement('li');
        li.textContent = `${entry.name}: Average = ${entry.average.toFixed(2)}`;
        leaderboard.appendChild(li);
    });
    // MCQ leaderboard
    mcqData.sort((a, b) => b.average - a.average);
    const mcqLeaderboard = document.getElementById('mcq-leaderboard');
    mcqLeaderboard.innerHTML = '';
    mcqData.slice(0, 10).forEach((entry, idx) => {
        const li = document.createElement('li');
        li.textContent = `${entry.name}: MCQ Avg = ${entry.average.toFixed(2)}`;
        mcqLeaderboard.appendChild(li);
    });
    // Essay leaderboard
    essayData.sort((a, b) => b.average - a.average);
    const essayLeaderboard = document.getElementById('essay-leaderboard');
    essayLeaderboard.innerHTML = '';
    essayData.slice(0, 10).forEach((entry, idx) => {
        const li = document.createElement('li');
        li.textContent = `${entry.name}: Essay Avg = ${entry.average.toFixed(2)}`;
        essayLeaderboard.appendChild(li);
    });
    // Show feedback section if current user is in top 10
    const feedbackSection = document.getElementById('feedback-section');
    if (currentUser) {
        const isTop10 = leaderboardData.slice(0, 10).some(entry => entry.phone === currentUser.phone);
        feedbackSection.style.display = isTop10 ? 'block' : 'none';
    } else {
        feedbackSection.style.display = 'none';
    }
    renderFeedbackList();
}

// Feedback logic
function renderFeedbackList() {
    const feedbackList = document.getElementById('feedback-list');
    if (!feedbackList) return;
    const feedbacks = JSON.parse(localStorage.getItem('site_feedback') || '[]');
    feedbackList.innerHTML = '';
    feedbacks.forEach(fb => {
        const li = document.createElement('li');
        li.textContent = `"${fb.text}" – ${fb.name}`;
        feedbackList.appendChild(li);
    });
}

// Save name for leaderboard
function saveName() {
    if (currentUser) {
        localStorage.setItem('name_' + currentUser.phone, currentUser.name);
    }
}

// Load Chart.js from CDN
(function() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    script.onload = () => { if (currentUser) renderChart(); };
    document.head.appendChild(script);
})();

document.addEventListener('DOMContentLoaded', function() {
    const landing = document.getElementById('landing-page');
    const mainApp = document.getElementById('main-app');
    const getStartedBtn = document.getElementById('get-started-btn');
    if (getStartedBtn) {
        getStartedBtn.onclick = function() {
            landing.style.display = 'none';
            mainApp.style.display = 'block';
        };
    }
    // Feedback submit logic
    const submitBtn = document.getElementById('submit-feedback');
    if (submitBtn) {
        submitBtn.onclick = function() {
            const text = document.getElementById('feedback-text').value.trim();
            if (!text) {
                alert('Please enter your feedback.');
                return;
            }
            if (!currentUser) {
                alert('You must be logged in to submit feedback.');
                return;
            }
            // Only allow top 10 students (enforced by UI, but double-check)
            let leaderboardData = [];
            for (let key in localStorage) {
                if (key.startsWith('marks_')) {
                    const marksArr = JSON.parse(localStorage.getItem(key));
                    if (Array.isArray(marksArr) && marksArr.length > 0) {
                        const phone = key.replace('marks_', '');
                        let name = localStorage.getItem('name_' + phone) || phone;
                        const total = marksArr.reduce((sum, m) => sum + (m.essay || 0) + (m.mcq || 0), 0);
                        const count = marksArr.length * 2;
                        const average = count > 0 ? (total / count) : 0;
                        leaderboardData.push({ name, phone, average });
                    }
                }
            }
            leaderboardData.sort((a, b) => b.average - a.average);
            const isTop10 = leaderboardData.slice(0, 10).some(entry => entry.phone === currentUser.phone);
            if (!isTop10) {
                alert('Only top 10 students can submit feedback.');
                return;
            }
            // Save feedback
            const feedbacks = JSON.parse(localStorage.getItem('site_feedback') || '[]');
            feedbacks.push({ text, name: currentUser.name });
            localStorage.setItem('site_feedback', JSON.stringify(feedbacks));
            document.getElementById('feedback-text').value = '';
            renderFeedbackList();
            alert('Thank you for your feedback!');
        };
    }
    renderFeedbackList();
});