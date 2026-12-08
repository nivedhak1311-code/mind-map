document.addEventListener('DOMContentLoaded', () => {
    // --- MOCK DATABASE & APPLICATION STATE ---
    const DEFAULT_STATE = {
        user: {
            name: "Sruthi",
            email: "sruthi@mindmap.well",
            loggedIn: false,
            streak: 5,
            journalsCount: 15
        },
        checklist: {
            journal: false,
            mood: false,
            breathing: false
        },
        moods: [
            { date: "2026-07-09T18:00:00Z", mood: "Calm", emoji: "😌", notes: "After reading a book in the evening", trigger: "Hobbies" },
            { date: "2026-07-09T12:00:00Z", mood: "Tired", emoji: "😴", notes: "Heavy lunch and screen fatigue", trigger: "Sleep" },
            { date: "2026-07-08T16:00:00Z", mood: "Stressed", emoji: "😔", notes: "Production deploy delay issues", trigger: "Work" },
            { date: "2026-07-08T09:00:00Z", mood: "Calm", emoji: "😌", notes: "Morning green tea reflection", trigger: "Health" },
            { date: "2026-07-07T17:00:00Z", mood: "Happy", emoji: "😊", notes: "Finished major presentation deck", trigger: "Work" },
            { date: "2026-07-06T15:00:00Z", mood: "Anxious", emoji: "😰", notes: "Upcoming project review", trigger: "Work" },
            { date: "2026-07-05T20:00:00Z", mood: "Calm", emoji: "😌", notes: "Dinner with old friends", trigger: "Social" }
        ],
        journals: [
            {
                date: "2026-07-09T20:30:00Z",
                text: "Had a productive day but feeling physically drained. Spent time organizing my room which made me feel much calmer. Looking forward to coding some fun layout features tomorrow.",
                sentiment: "Balanced & Reflective",
                score: 70,
                keywords: ["Productive", "Drained", "Calmer"],
                coping: "Try a brief quiet rest before sleeping to release the residual tension."
            },
            {
                date: "2026-07-08T17:30:00Z",
                text: "Feeling overwhelmed at work. The deadlines are tight and I feel like I'm running in circles. Trying to stay calm through the stress but it is tough.",
                sentiment: "Anxiety/Stress Markers Detected",
                score: 25,
                keywords: ["Overwhelmed", "Deadlines", "Stress"],
                coping: "Take 5 minutes to stretch, step away from screens, and take a few slow deep breaths."
            }
        ]
    };

    let appState = {};

    function loadState() {
        const saved = localStorage.getItem('mindmap_app_state');
        if (saved) {
            try {
                appState = JSON.parse(saved);
            } catch (e) {
                console.error("Error loading localStorage state, resetting...", e);
                appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
            }
        } else {
            appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
        }
        syncUI();
    }

    function saveState() {
        localStorage.setItem('mindmap_app_state', JSON.stringify(appState));
        syncUI();
    }

    // --- DOM ELEMENT BINDINGS ---
    const authGate = document.getElementById('auth-gate');
    const appShell = document.getElementById('app-shell');
    const loginFormContainer = document.getElementById('login-form-container');
    const registerFormContainer = document.getElementById('register-form-container');
    const linkToRegister = document.getElementById('link-to-register');
    const linkToLogin = document.getElementById('link-to-login');

    const sidebarItems = document.querySelectorAll('.sidebar-item');
    const uiPanels = document.querySelectorAll('.ui-panel');
    const activePanelTitle = document.getElementById('active-panel-title');
    const mobileNavToggle = document.getElementById('mobile-nav-toggle');
    const appSidebar = document.querySelector('.app-sidebar');

    const loginSubmitBtn = document.getElementById('login-submit-btn');
    const regSubmitBtn = document.getElementById('reg-submit-btn');
    const logoutBtn = document.getElementById('logout-btn');

    // --- AUTHENTICATION ROUTINES ---
    if (linkToRegister) {
        linkToRegister.addEventListener('click', (e) => {
            e.preventDefault();
            loginFormContainer.style.display = 'none';
            registerFormContainer.style.display = 'block';
            document.getElementById('auth-title').innerText = "Portal Registration";
            document.getElementById('auth-subtitle').innerText = "Register your personalized wellness profile";
        });
    }

    if (linkToLogin) {
        linkToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            registerFormContainer.style.display = 'none';
            loginFormContainer.style.display = 'block';
            document.getElementById('auth-title').innerText = "Welcome Portal";
            document.getElementById('auth-subtitle').innerText = "Login to access your wellness dashboard";
        });
    }

    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener('click', () => {
            const email = document.getElementById('login-email').value.trim();
            if (!email || !email.includes('@')) {
                alert("Please enter a valid email address.");
                return;
            }
            appState.user.loggedIn = true;
            appState.user.email = email;
            appState.user.name = email.split('@')[0];
            appState.user.name = appState.user.name.charAt(0).toUpperCase() + appState.user.name.slice(1);
            saveState();
        });
    }

    if (regSubmitBtn) {
        regSubmitBtn.addEventListener('click', () => {
            const name = document.getElementById('reg-name').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const pass = document.getElementById('reg-pass').value.trim();

            if (!name || !email || !pass) {
                alert("Please fill in all registration fields.");
                return;
            }
            appState.user.loggedIn = true;
            appState.user.email = email;
            appState.user.name = name;
            appState.user.streak = 1;
            appState.user.journalsCount = 0;
            appState.journals = [];
            appState.moods = [];
            appState.checklist = { journal: false, mood: false, breathing: false };
            saveState();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm("Are you sure you want to log out?")) {
                appState.user.loggedIn = false;
                saveState();
            }
        });
    }

    // --- NAVIGATION / ROUTING ENGINE ---
    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            switchPanel(target);
        });
    });

    function switchPanel(panelId) {
        const currentActive = document.querySelector('.ui-panel.active');
        const targetPanel = document.getElementById(`panel-${panelId}`);

        // Breadcrumb updates
        const formatTitle = panelId.charAt(0).toUpperCase() + panelId.slice(1);
        if (panelId === 'profile') {
            activePanelTitle.innerText = "Profile & Goals";
        } else {
            activePanelTitle.innerText = formatTitle;
        }

        if (appSidebar.classList.contains('show-sidebar')) {
            appSidebar.classList.remove('show-sidebar');
        }

        if (currentActive && targetPanel && currentActive !== targetPanel) {
            currentActive.classList.add('fading-out');
            
            setTimeout(() => {
                currentActive.classList.remove('active', 'fading-out');
                targetPanel.classList.add('active');
                
                sidebarItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('data-target') === panelId) {
                        item.classList.add('active');
                    }
                });
            }, 180);
        } else {
            sidebarItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('data-target') === panelId) {
                    item.classList.add('active');
                }
            });

            uiPanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.getAttribute('id') === `panel-${panelId}`) {
                    panel.classList.add('active');
                }
            });
        }
    }

    // Mobile nav hamburger toggle
    if (mobileNavToggle) {
        mobileNavToggle.addEventListener('click', () => {
            appSidebar.classList.toggle('show-sidebar');
        });
    }

    // Redirect dashboard advice button to journal editor
    document.getElementById('advice-action-btn').addEventListener('click', () => switchPanel('journal'));
    
    // Breadcrumb log redirects
    document.getElementById('header-quick-log-btn').addEventListener('click', () => switchPanel('mood'));

    // --- SYNCHRONIZE STATE & USER INTERFACE ---
    function syncUI() {
        if (appState.user.loggedIn) {
            authGate.style.display = 'none';
            appShell.style.display = 'grid';

            // Sync user labels
            const names = document.querySelectorAll('.user-name-placeholder');
            names.forEach(el => el.innerText = appState.user.name);
            document.getElementById('user-name-badge').innerText = appState.user.name;
            document.getElementById('profile-display-name').innerText = appState.user.name;
            document.getElementById('profile-display-email').innerText = appState.user.email;
            document.getElementById('pref-username').value = appState.user.name;
            document.getElementById('pref-email').value = appState.user.email;

            // Initials avatar
            const initChar = appState.user.name.charAt(0).toUpperCase();
            document.getElementById('user-avatar-char').innerText = initChar;
            document.getElementById('profile-avatar-char').innerText = initChar;

            // Streaks & metrics dashboard
            document.getElementById('db-streak-val').innerText = `${appState.user.streak} Days`;
            document.getElementById('header-streak-val').innerText = `${appState.user.streak} Days`;
            document.getElementById('db-journals-val').innerText = `${appState.journals.length} Entries`;

            // Last Logged Mood widget
            if (appState.moods && appState.moods.length > 0) {
                const lastMood = appState.moods[0];
                document.getElementById('db-mood-val').innerText = `${lastMood.mood} ${lastMood.emoji}`;
                const diffTime = calculateRelativeTime(new Date(lastMood.date));
                document.getElementById('db-mood-time').innerText = `Logged ${diffTime}`;
            } else {
                document.getElementById('db-mood-val').innerText = "None";
                document.getElementById('db-mood-time').innerText = "No entries today";
            }

            // Sync checklists
            document.getElementById('goal-journal').checked = appState.checklist.journal;
            document.getElementById('goal-mood').checked = appState.checklist.mood;
            document.getElementById('goal-breathing').checked = appState.checklist.breathing;

            // Self care checklist completion calculations
            let checkedCount = 0;
            if (appState.checklist.journal) checkedCount++;
            if (appState.checklist.mood) checkedCount++;
            if (appState.checklist.breathing) checkedCount++;

            const completionPercent = Math.round((checkedCount / 3) * 100);
            document.getElementById('db-progress-val').innerText = `${completionPercent}%`;
            document.getElementById('db-progress-bar-fill').style.width = `${completionPercent}%`;

            // Draw lists
            renderRecentLogsList();
            renderJournalHistoryList();
            renderMoodHistoryList();
            updateDailyAdviceQuote();
        } else {
            authGate.style.display = 'flex';
            appShell.style.display = 'none';
        }
    }

    // Toggle checklist states updates state
    document.querySelectorAll('.goal-checkbox').forEach(box => {
        box.addEventListener('change', (e) => {
            const key = e.target.id.replace('goal-', '');
            appState.checklist[key] = e.target.checked;
            saveState();
        });
    });

    function calculateRelativeTime(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        if (seconds < 60) return "just now";
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours/24)}d ago`;
    }

    // Update Daily Quote depending on active mood log
    function updateDailyAdviceQuote() {
        const adviceBox = document.getElementById('advice-quote');
        if (!adviceBox) return;

        const defaultQuotes = [
            `"Your feelings are valid, and sharing them with yourself is the first step of self-care. Take a brief pause today to notice what makes you smile."`,
            `"Streaks are built one day at a time. Do not stress about perfection; aim for consistency."`,
            `"Wellness is not a race. You're doing fine by just showing up here today."`
        ];

        const stressQuotes = [
            `"Work is what you do, not who you are. Step back, take four slow deep breaths, and let go of the urge to control everything."`,
            `"Remember: You don't have to carry the weight of all your projects at once. Pick one thread, lay down the rest."`
        ];

        const anxiousQuotes = [
            `"Anxiety is a wave that builds, peaks, and always crashes. Ground yourself in this room: touch something wooden, look at a bright color, and slowly exhale."`,
            `"You are safe here in this moment. The future has not happened yet. Breathe in calmness, breathe out anticipation."`
        ];

        if (appState.moods && appState.moods.length > 0) {
            const lastM = appState.moods[0].mood;
            if (lastM === 'Stressed') {
                adviceBox.innerText = stressQuotes[Math.floor(Math.random() * stressQuotes.length)];
            } else if (lastM === 'Anxious') {
                adviceBox.innerText = anxiousQuotes[Math.floor(Math.random() * anxiousQuotes.length)];
            } else {
                adviceBox.innerText = defaultQuotes[Math.floor(Math.random() * defaultQuotes.length)];
            }
        } else {
            adviceBox.innerText = defaultQuotes[0];
        }
    }

    // --- RECENT LOGS WIDGET ---
    function renderRecentLogsList() {
        const container = document.getElementById('db-recent-list');
        if (!container) return;
        container.innerHTML = '';

        const logs = [];
        appState.moods.forEach(m => {
            logs.push({
                text: m.notes ? `Logged mood: "${m.notes}"` : `Logged feeling ${m.mood.toLowerCase()}`,
                badge: `${m.mood} ${m.emoji}`,
                date: new Date(m.date)
            });
        });

        appState.journals.forEach(j => {
            logs.push({
                text: `Saved Journal: "${j.text.substring(0, 35)}..."`,
                badge: j.sentiment,
                date: new Date(j.date)
            });
        });

        // Sort chronologically reverse
        logs.sort((a,b) => b.date - a.date);

        if (logs.length === 0) {
            container.innerHTML = `<div style="text-align: center; color: var(--text-dim); font-size: 0.8rem; padding: 1rem 0;">No activities recorded yet.</div>`;
            return;
        }

        // Limit to 4 elements
        logs.slice(0, 4).forEach(log => {
            const item = document.createElement('div');
            item.className = 'recent-item';
            
            let style = "background: rgba(236, 72, 153, 0.08); color: var(--primary);";
            if (log.badge.includes("Stressed") || log.badge.includes("Anxious")) {
                style = "background: rgba(244, 63, 94, 0.08); color: var(--secondary);";
            } else if (log.badge.includes("Happy") || log.badge.includes("Optimistic")) {
                style = "background: rgba(16, 185, 129, 0.08); color: #10b981;";
            } else if (log.badge.includes("Calm")) {
                style = "background: rgba(244, 114, 182, 0.08); color: var(--accent);";
            }

            item.innerHTML = `
                <span>${log.text}</span>
                <span class="recent-mood-badge" style="${style}">${log.badge}</span>
            `;
            container.appendChild(item);
        });
    }

    // --- SIMULATED NLP JOURNAL LOGIC ---
    const journalTextarea = document.getElementById('journal-text');
    const journalWordCount = document.getElementById('journal-word-count');
    const journalAnalyzeBtn = document.getElementById('journal-analyze-btn');

    if (journalTextarea) {
        journalTextarea.addEventListener('input', () => {
            const text = journalTextarea.value.trim();
            const count = text === '' ? 0 : text.split(/\s+/).length;
            journalWordCount.innerText = `${count} word${count === 1 ? '' : 's'}`;
        });
    }

    if (journalAnalyzeBtn) {
        journalAnalyzeBtn.addEventListener('click', () => {
            const text = journalTextarea.value.trim();
            if (!text) {
                alert("Please write something in your journal editor first.");
                return;
            }

            if (text.split(/\s+/).length < 5) {
                alert("Please express a bit more context (at least 5 words) so we can analyze the sentiment markers.");
                return;
            }

            triggerSunflowerLoader("Analyzing cognitive journal sentiment...", () => {
                const normalizedText = text.toLowerCase();
                const positiveWords = ['happy', 'excited', 'grateful', 'peace', 'love', 'success', 'proud', 'accomplished', 'smile', 'joy', 'blessed', 'good', 'great', 'calm', 'hopeful'];
                const negativeWords = ['stressed', 'sad', 'lonely', 'heavy', 'anxious', 'panic', 'fatigue', 'headache', 'fail', 'hard', 'tired', 'down', 'exhausted', 'angry', 'scared'];

                let posMatches = 0;
                let negMatches = 0;
                let extractedTriggers = [];

                positiveWords.forEach(w => { if (normalizedText.includes(w)) posMatches++; });
                negativeWords.forEach(w => { if (normalizedText.includes(w)) negMatches++; });

                if (normalizedText.includes("work") || normalizedText.includes("office") || normalizedText.includes("deadline") || normalizedText.includes("code")) {
                    extractedTriggers.push("Work/Productivity");
                }
                if (normalizedText.includes("sleep") || normalizedText.includes("night") || normalizedText.includes("bed") || normalizedText.includes("tired")) {
                    extractedTriggers.push("Sleep/Fatigue");
                }
                if (normalizedText.includes("friend") || normalizedText.includes("family") || normalizedText.includes("call") || normalizedText.includes("talked")) {
                    extractedTriggers.push("Social/Relationships");
                }
                if (normalizedText.includes("food") || normalizedText.includes("coffee") || normalizedText.includes("eat") || normalizedText.includes("gym")) {
                    extractedTriggers.push("Physical Health");
                }

                let sentiment = "Balanced & Reflective";
                let score = 55;
                let coping = "Keep logging! Noticing your daily routine builds great self-reflection habits.";

                if (posMatches > negMatches) {
                    sentiment = "Grateful & Optimistic";
                    score = 85;
                    coping = "Celebrate this positive spike! Writing down positive emotions strengthens happy cognitive pathways.";
                } else if (negMatches > posMatches) {
                    if (normalizedText.includes("anxious") || normalizedText.includes("panic") || normalizedText.includes("scared")) {
                        sentiment = "High Anxiety Exposure Detected";
                        score = 15;
                        coping = "Try grounding yourself with slow, deep breaths (4 seconds in, 4 seconds hold, 4 seconds out) to ease tension.";
                    } else {
                        sentiment = "Anxiety/Stress Markers Detected";
                        score = 30;
                        coping = "Take a short screen break. Remember: It's okay to feel overwhelmed. Focus on what you can control next.";
                    }
                }

                if (extractedTriggers.length === 0) {
                    extractedTriggers.push("General Introspection");
                }

                // Sync visual results on panel
                document.getElementById('analysis-sentiment-label').innerText = sentiment;
                document.getElementById('sentiment-bar').style.width = `${score}%`;

                const badgeBox = document.getElementById('keywords-badges');
                badgeBox.innerHTML = '';
                extractedTriggers.forEach(t => {
                    const badge = document.createElement('span');
                    badge.className = 'keyword-badge';
                    badge.innerText = t;
                    badgeBox.appendChild(badge);
                });

                document.getElementById('coping-suggestion-box').innerText = coping;

                // Add journal to list
                appState.journals.unshift({
                    date: new Date().toISOString(),
                    text: text,
                    sentiment: sentiment,
                    score: score,
                    keywords: extractedTriggers,
                    coping: coping
                });

                // Adjust goals and counts
                appState.user.journalsCount++;
                appState.checklist.journal = true;
                appState.user.streak = Math.min(30, appState.user.streak + 1);

                saveState();

                setTimeout(() => {
                    alert("Journal Entry processed and saved successfully!");
                    journalTextarea.value = '';
                    journalWordCount.innerText = "0 words";
                    switchPanel('dashboard');
                }, 400);
            });
        });
    }

    function renderJournalHistoryList() {
        const container = document.getElementById('journal-history-list');
        if (!container) return;
        container.innerHTML = '';

        if (appState.journals.length === 0) {
            container.innerHTML = `<div style="text-align: center; color: var(--text-dim); padding: 1.5rem 0;">No journal logs stored yet.</div>`;
            return;
        }

        appState.journals.forEach((j, index) => {
            const item = document.createElement('div');
            item.className = 'journal-history-item';
            item.setAttribute('id', `history-j-${index}`);
            
            const localDate = new Date(j.date).toLocaleString(undefined, {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            item.innerHTML = `
                <div class="history-item-header">
                    <span class="history-item-date">${localDate}</span>
                    <span class="history-item-sentiment">${j.sentiment} (${j.score}%)</span>
                </div>
                <div class="history-item-text" id="history-text-${index}">${j.text}</div>
                <div class="history-expand-details" id="history-details-${index}" style="display: none; margin-top: 1rem; border-top: 1px dashed var(--border-glass); padding-top: 0.75rem; font-size: 0.85rem; color: var(--text-muted);">
                    <p style="margin-bottom: 0.5rem;"><strong>Triggers:</strong> ${j.keywords.join(', ')}</p>
                    <p><strong>Coping Guide:</strong> ${j.coping}</p>
                </div>
            `;

            item.addEventListener('click', () => {
                const details = document.getElementById(`history-details-${index}`);
                const txt = document.getElementById(`history-text-${index}`);
                if (details.style.display === 'none') {
                    details.style.display = 'block';
                    txt.style.whiteSpace = 'normal';
                } else {
                    details.style.display = 'none';
                    txt.style.whiteSpace = 'nowrap';
                }
            });

            container.appendChild(item);
        });
    }

    // --- MOOD REGISTRATION CENTER ---
    const moodOptions = document.querySelectorAll('.mood-option');
    const triggerButtons = document.querySelectorAll('.trigger-opt-btn');
    const moodSubmitBtn = document.getElementById('mood-submit-btn');
    
    let selectedMood = "";
    let selectedEmoji = "";
    let selectedTrigger = "";

    moodOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            moodOptions.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            selectedMood = opt.getAttribute('data-mood');
            selectedEmoji = opt.getAttribute('data-emoji');
        });
    });

    triggerButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            triggerButtons.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedTrigger = btn.getAttribute('data-trigger');
        });
    });

    if (moodSubmitBtn) {
        moodSubmitBtn.addEventListener('click', () => {
            if (!selectedMood) {
                alert("Please select a mood emoji option first.");
                return;
            }
            if (!selectedTrigger) {
                alert("Please select what trigger category matches this state.");
                return;
            }

            const notes = document.getElementById('mood-notes').value.trim();

            triggerSunflowerLoader("Logging emotional state markers...", () => {
                appState.moods.unshift({
                    date: new Date().toISOString(),
                    mood: selectedMood,
                    emoji: selectedEmoji,
                    notes: notes,
                    trigger: selectedTrigger
                });

                appState.checklist.mood = true;
                saveState();

                alert("Daily mood logged successfully! Returning to dashboard.");
                
                moodOptions.forEach(o => o.classList.remove('selected'));
                triggerButtons.forEach(b => b.classList.remove('selected'));
                document.getElementById('mood-notes').value = '';
                selectedMood = "";
                selectedEmoji = "";
                selectedTrigger = "";

                switchPanel('dashboard');
            });
        });
    }

    document.querySelectorAll('.quick-mood-opt').forEach(btn => {
        btn.addEventListener('click', () => {
            const mood = btn.getAttribute('data-mood');
            const emoji = btn.getAttribute('data-emoji');
            
            appState.moods.unshift({
                date: new Date().toISOString(),
                mood: mood,
                emoji: emoji,
                notes: "Logged via Dashboard Quick Check-in",
                trigger: "Hobbies"
            });
            appState.checklist.mood = true;
            saveState();
            alert(`Logged feeling ${mood.toLowerCase()}! Streak updated.`);
        });
    });

    function renderMoodHistoryList() {
        const container = document.getElementById('mood-history-list');
        if (!container) return;
        container.innerHTML = '';

        if (appState.moods.length === 0) {
            container.innerHTML = `<div style="text-align: center; color: var(--text-dim); padding: 1.5rem 0;">No mood logs stored yet.</div>`;
            return;
        }

        appState.moods.forEach(m => {
            const item = document.createElement('div');
            item.className = 'mood-history-item';
            
            const localDate = new Date(m.date).toLocaleString(undefined, {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            item.innerHTML = `
                <div class="mood-history-details">
                    <span class="mood-history-main">${m.mood} ${m.emoji} <span style="font-size: 0.75rem; color: var(--text-dim); font-weight: normal;">${localDate}</span></span>
                    <span class="mood-history-trigger">Trigger: ${m.trigger}</span>
                </div>
                <div class="mood-history-note">${m.notes || ''}</div>
            `;
            container.appendChild(item);
        });
    }

    // --- SUNFLOWER LOADING ANIMATIONS HELPER ---
    function triggerSunflowerLoader(loadingText, callback) {
        const loaderModal = document.getElementById('sunflower-action-loader');
        const loaderText = document.getElementById('sunflower-loader-text');
        if (loaderModal && loaderText) {
            loaderText.innerText = loadingText;
            loaderModal.style.display = 'flex';
            setTimeout(() => {
                loaderModal.style.display = 'none';
                if (callback) callback();
            }, 2000);
        } else {
            if (callback) callback();
        }
    }

    // --- PROFILE SETTINGS HUB ---
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const resetStorageBtn = document.getElementById('reset-storage-btn');

    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', () => {
            const newName = document.getElementById('pref-username').value.trim();
            const newEmail = document.getElementById('pref-email').value.trim();

            if (!newName || !newEmail) {
                alert("Please fill in a valid name and email address.");
                return;
            }

            appState.user.name = newName;
            appState.user.email = newEmail;
            saveState();
            alert("Settings updated successfully!");
            switchPanel('dashboard');
        });
    }

    if (resetStorageBtn) {
        resetStorageBtn.addEventListener('click', () => {
            if (confirm("⚠️ WARNING: This will permanently erase all your streak histories, journal records, and settings. Are you absolutely sure?")) {
                localStorage.removeItem('mindmap_app_state');
                appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
                saveState();
                location.reload();
            }
        });
    }

    // --- CORE INITIALIZATION ---
    loadState();

    // Timed Initial Page Splash Screen Fadeout
    setTimeout(() => {
        const splash = document.getElementById('page-splash-overlay');
        if (splash) {
            splash.classList.add('fade-out');
            setTimeout(() => {
                splash.remove();
            }, 600);
        }
    }, 2500);

    // --- CUSTOM MAGIC WAND CURSOR & PARTICLE EFFECTS ---
    const wand = document.getElementById('magic-wand');
    let lastX = 0;
    let lastY = 0;
    let particleThrottle = 0;

    window.addEventListener('mousemove', (e) => {
        if (!wand) return;

        wand.style.left = `${e.clientX}px`;
        wand.style.top = `${e.clientY}px`;

        const distance = Math.hypot(e.pageX - lastX, e.pageY - lastY);
        const currentTime = Date.now();

        if (distance > 24 && currentTime - particleThrottle > 35) {
            spawnSparkle(e.pageX, e.pageY);
            lastX = e.pageX;
            lastY = e.pageY;
            particleThrottle = currentTime;
        }
    });

    const sparkleSymbols = ['✦', '★', '✧', '•'];
    function spawnSparkle(x, y) {
        const sparkle = document.createElement('div');
        sparkle.className = 'magic-sparkle';
        sparkle.innerText = sparkleSymbols[Math.floor(Math.random() * sparkleSymbols.length)];
        sparkle.style.left = `${x}px`;
        sparkle.style.top = `${y}px`;

        const dx = (Math.random() * 50 - 25) + 'px';
        const dy = (Math.random() * 30 + 15) + 'px';
        const rot = (Math.random() * 360 - 180) + 'deg';
        
        sparkle.style.setProperty('--dx', dx);
        sparkle.style.setProperty('--dy', dy);
        sparkle.style.setProperty('--rot', rot);

        document.body.appendChild(sparkle);

        setTimeout(() => {
            sparkle.remove();
        }, 1100);
    }

    function attachCursorHovers() {
        const interactiveElements = document.querySelectorAll('button, a, input, select, textarea, .quick-mood-opt, .trigger-opt-btn, .check-container, .mood-option, .journal-history-item');
        interactiveElements.forEach(el => {
            if (el.getAttribute('data-has-hover') === 'true') return;
            el.setAttribute('data-has-hover', 'true');
            
            el.addEventListener('mouseenter', () => {
                if (wand) wand.classList.add('hovering');
            });
            el.addEventListener('mouseleave', () => {
                if (wand) wand.classList.remove('hovering');
            });
        });
    }

    attachCursorHovers();

    const observer = new MutationObserver(() => {
        attachCursorHovers();
    });
    observer.observe(document.body, { childList: true, subtree: true });
});