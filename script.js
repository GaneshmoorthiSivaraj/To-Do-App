  let tasks = JSON.parse(localStorage.getItem('doto-tasks') || '[]');
  let filter = 'all';

  function save() { localStorage.setItem('doto-tasks', JSON.stringify(tasks)); }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning ☀️';
    if (h < 17) return 'Good afternoon 🌤️';
    return 'Good evening 🌙';
  }

  function formatTime(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function addTask() {
    const input = document.getElementById('task-input');
    const text = input.value.trim();
    if (!text) { input.focus(); shake(input); return; }
    const priority = document.getElementById('priority-select').value;
    tasks.unshift({ id: Date.now(), text, priority, done: false, ts: Date.now() });
    save(); render();
    input.value = '';
    input.focus();
  }

  function shake(el) {
    el.style.animation = 'none';
    el.offsetHeight;
    el.style.animation = 'shakeX 0.4s ease';
    el.addEventListener('animationend', () => el.style.animation = '', { once: true });
  }

  function toggleDone(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    task.done = !task.done;
    save(); render();
    if (task.done) launchConfetti();
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    save(); render();
  }

  function clearDone() {
    tasks = tasks.filter(t => !t.done);
    save(); render();
  }

  function setFilter(f, btn) {
    filter = f;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  }

  function getFiltered() {
    if (filter === 'all') return tasks;
    if (filter === 'pending') return tasks.filter(t => !t.done);
    if (filter === 'done') return tasks.filter(t => t.done);
    return tasks.filter(t => t.priority === filter);
  }

  function render() {
    document.getElementById('greeting').textContent = getGreeting();

    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const pending = total - done;
    const pct = total ? Math.round((done / total) * 100) : 0;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-done').textContent = done;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('progress-fill').style.width = pct + '%';
    document.getElementById('progress-text').textContent = `${done} of ${total} tasks complete`;
    document.getElementById('progress-pct').textContent = pct + '%';

    const list = document.getElementById('task-list');
    const empty = document.getElementById('empty-state');
    const filtered = getFiltered();

    if (filtered.length === 0) {
      list.innerHTML = '';
      empty.classList.add('visible');
      empty.querySelector('.empty-icon').textContent = filter === 'done' ? '✅' : filter === 'pending' ? '🎉' : '🌿';
      empty.querySelector('.empty-title').textContent = filter === 'pending' ? 'All caught up!' : 'Nothing here yet';
      empty.querySelector('.empty-sub').textContent = filter === 'pending' ? 'Every task is done — great work!' : 'Add a task above to get started';
    } else {
      empty.classList.remove('visible');
      list.innerHTML = filtered.map(t => `
        <div class="task-card ${t.done ? 'done' : ''} p-${t.priority}" data-id="${t.id}">
          <button class="check-btn" onclick="toggleDone(${t.id})" title="Toggle complete">
            <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
              <path d="M1 5L4.5 8.5L11 1.5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="task-body">
            <div class="task-text">${escHtml(t.text)}</div>
            <div class="task-meta">
              <span class="priority-badge badge-${t.priority}">${t.priority}</span>
              <span class="task-time">${formatTime(t.ts)}</span>
            </div>
          </div>
          <button class="delete-btn" onclick="deleteTask(${t.id})" title="Delete task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>
      `).join('');
    }
  }

  function escHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function launchConfetti() {
    const colors = ['#7C3AED','#34D399','#FBBF24','#F87171','#60A5FA','#A78BFA'];
    for (let i = 0; i < 18; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-particle';
      el.style.cssText = `
        left: ${30 + Math.random() * 40}%;
        top: ${40 + Math.random() * 20}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-delay: ${Math.random() * 0.3}s;
        animation-duration: ${0.7 + Math.random() * 0.5}s;
      `;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }
  }

  // Enter key
  document.getElementById('task-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
  });

  // Shake keyframe injection
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shakeX {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-6px)}
      40%{transform:translateX(6px)}
      60%{transform:translateX(-4px)}
      80%{transform:translateX(4px)}
    }
  `;
  document.head.appendChild(style);

  // Seed with sample tasks if empty
  if (tasks.length === 0) {
    tasks = [      ];
    save();
  }

  render();