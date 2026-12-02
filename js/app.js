(function () {
  const D = window.VN_DATA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------------- 存储 ----------------
  const STORE_KEY = "vnlearn.v1";
  const defaults = {
    words: [], history: [],
    settings: { engine: "free", apiKey: "", model: "claude-opus-5-5", effort: "low", telex: true, rate: 0.85 },
    stats: { reviews: 0, quizCorrect: 0, quizTotal: 0, days: {} }
  };
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (!raw) return structuredClone(defaults);
      return { ...structuredClone(defaults), ...raw, settings: { ...defaults.settings, ...raw.settings }, stats: { ...defaults.stats, ...raw.stats } };
    } catch { return structuredClone(defaults); }
  }
  let state = load();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* 隐私模式下忽略 */ } }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 1800);
  }

  // ---------------- 发音 ----------------
  let viVoice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const voices = speechSynthesis.getVoices();
    viVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("vi")) || null;
    const hint = $("#voiceHint");
    if (hint) hint.textContent = viVoice ? "已找到越南语语音：" + viVoice.name : "未检测到系统越南语语音，将使用在线语音（需联网）。";
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  function speak(text) {
    text = String(text).replace(/\.\.\./g, " ").trim();
    if (!text) return;
    if (viVoice) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = viVoice; u.lang = viVoice.lang; u.rate = state.settings.rate;
      speechSynthesis.speak(u);
      return;
    }
    const audio = new Audio("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=" + encodeURIComponent(text.slice(0, 190)));
    audio.playbackRate = Math.max(0.5, state.settings.rate);
    audio.play().catch(() => toast("无法播放语音：请在系统中安装越南语语音包"));
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-speak]");
    if (b) { e.stopPropagation(); speak(b.dataset.speak); }
  });
  const speakBtn = (text) => `<button class="icon-btn" data-speak="${esc(text)}" title="朗读" aria-label="朗读">🔊</button>`;

  // ---------------- 生词本 / SRS ----------------
  const norm = (s) => s.trim().toLowerCase();
  function hasWord(vi) { return state.words.some((w) => norm(w.vi) === norm(vi)); }
  function addWord(vi, zh, note = "") {
    if (!vi || !zh) return false;
    if (hasWord(vi)) { toast("已在生词本中"); return false; }
    state.words.push({ id: Date.now() + Math.random().toString(36).slice(2, 6), vi: vi.trim(), zh: zh.trim(), note, added: Date.now(), srs: { due: Date.now(), interval: 0, ease: 2.5, reps: 0 } });
    save(); updateBadges(); toast("已加入生词本：" + vi);
    return true;
  }
  const DAY = 86400000;
  function schedule(word, grade) {
    const s = word.srs;
    if (grade === 0) { s.reps = 0; s.interval = 0; s.ease = Math.max(1.3, s.ease - 0.2); s.due = Date.now() + 60000; }
    else {
      if (grade === 1) { s.interval = Math.max(1, Math.round(s.interval * 1.2)); s.ease = Math.max(1.3, s.ease - 0.15); }
      else if (s.reps === 0) s.interval = grade === 3 ? 3 : 1;
      else if (s.reps === 1) s.interval = grade === 3 ? 6 : 3;
      else s.interval = Math.round(s.interval * s.ease * (grade === 3 ? 1.3 : 1));
      if (grade === 3) s.ease += 0.15;
      s.reps++;
      s.due = Date.now() + s.interval * DAY;
    }
    const today = new Date().toISOString().slice(0, 10);
    state.stats.days[today] = (state.stats.days[today] || 0) + 1;
    state.stats.reviews++;
    save();
  }
  const dueWords = () => state.words.filter((w) => w.srs.due <= Date.now());

  function updateBadges() {
    const due = dueWords().length;
    $("#badgeReview").textContent = due || "";
    $("#badgeBook").textContent = state.words.length || "";
  }

  // ---------------- 标签页 ----------------
  function showTab(id) {
    $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === id));
    $$(".panel").forEach((p) => p.hidden = p.id !== "panel-" + id);
    try { localStorage.setItem("vnlearn.tab", id); } catch {}
    if (id === "review") renderReview();
    if (id === "book") renderBook();
    if (id === "quiz") renderQuizSetup();
    if (id === "home") renderHome();
  }
  $$(".tab").forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]");
    if (g) showTab(g.dataset.goto);
  });

  // ---------------- 首页 ----------------
  function renderHome() {
    const days = Object.keys(state.stats.days).sort();
    let streak = 0;
    for (let d = new Date(); ; d.setDate(d.getDate() - 1)) {
      const key = d.toISOString().slice(0, 10);
      if (state.stats.days[key]) streak++;
      else if (streak > 0 || key !== new Date().toISOString().slice(0, 10)) break;
    }
    const acc = state.stats.quizTotal ? Math.round(state.stats.quizCorrect / state.stats.quizTotal * 100) + "%" : "—";
    $("#homeStats").innerHTML = `
      <div class="stat"><b>${state.words.length}</b><span>生词本词数</span></div>
      <div class="stat"><b>${dueWords().length}</b><span>今日待复习</span></div>
      <div class="stat"><b>${streak}</b><span>连续学习天数</span></div>
      <div class="stat"><b>${acc}</b><span>测验正确率</span></div>`;
    void days;
  }

  // ---------------- 翻译 ----------------
  const srcSel = $("#srcLang"), tgtSel = $("#tgtLang"), input = $("#srcText");
  // Telex 只在源语言为越南语/自动检测时生效，避免误改英文
  Telex.attach(input, () => state.settings.telex && (srcSel.value === "vi" || srcSel.value === "auto"));
  $("#telexToggle").checked = state.settings.telex;
  $("#telexToggle").addEventListener("change", (e) => { state.settings.telex = e.target.checked; save(); });
  $("#swapLang").addEventListener("click", () => {
    if (srcSel.value === "auto") srcSel.value = Translator.detectLang(input.value || "a");
    [srcSel.value, tgtSel.value] = [tgtSel.value, srcSel.value];
    const out = $("#result").dataset.translation;
    if (out) input.value = out;
  });
  $$("input[name=engine]").forEach((r) => {
    r.checked = r.value === state.settings.engine;
    r.addEventListener("change", () => { state.settings.engine = r.value; save(); });
  });
  input.addEventListener("input", () => { $("#charCount").textContent = input.value.length; });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) doTranslate(); });
  $("#btnTranslate").addEventListener("click", doTranslate);
  $("#btnClear").addEventListener("click", () => { input.value = ""; $("#result").innerHTML = ""; $("#result").dataset.translation = ""; input.focus(); });
  $$(".dia-bar button").forEach((b) => b.addEventListener("click", () => {
    const pos = input.selectionStart;
    input.setRangeText(b.textContent, pos, input.selectionEnd, "end");
    input.focus();
  }));

  async function doTranslate() {
    const text = input.value.trim();
    if (!text) { toast("请输入要翻译的内容"); return; }
    const engine = state.settings.engine;
    const btn = $("#btnTranslate");
    btn.disabled = true; btn.textContent = engine === "claude" ? "Claude 翻译中…" : "翻译中…";
    $("#result").innerHTML = `<div class="loading">正在翻译…</div>`;
    try {
      const r = await Translator.translate(text, srcSel.value, tgtSel.value, engine, state.settings);
      renderResult(text, r, engine);
      state.history.unshift({ text, translation: r.translation, src: r.src, tgt: r.tgt, at: Date.now() });
      state.history = state.history.slice(0, 50);
      save(); renderHistory();
    } catch (err) {
      $("#result").innerHTML = `<div class="error">${esc(err.message)}</div>`;
    } finally {
      btn.disabled = false; btn.textContent = "翻译";
    }
  }

  function renderResult(text, r, engine) {
    const viText = r.tgt === "vi" ? r.translation : r.src === "vi" ? text : "";
    const zhText = r.tgt === "vi" ? text : r.translation;
    const box = $("#result");
    box.dataset.translation = r.translation;
    let html = `<div class="result-main">
      <div class="result-lang">${Translator.LANG_NAME[r.src]} → ${Translator.LANG_NAME[r.tgt]}</div>
      <div class="result-text">${esc(r.translation)}</div>
      <div class="result-actions">
        ${viText ? `<button class="btn small" data-speak="${esc(viText)}">🔊 朗读越南语</button>` : ""}
        <button class="btn small" id="btnCopy">📋 复制</button>
        ${viText && r.src !== "en" && r.tgt !== "en" ? `<button class="btn small" id="btnAddResult">＋ 加入生词本</button>` : ""}
      </div></div>`;
    if (engine === "claude") {
      if (r.pronunciation) html += `<div class="result-sec"><h4>发音提示</h4><p>${esc(r.pronunciation)}</p></div>`;
      if (r.breakdown && r.breakdown.length) html += `<div class="result-sec"><h4>逐词拆解</h4><div class="chips">${r.breakdown.map((b) =>
        `<span class="chip"><button class="linkish" data-speak="${esc(b.vi)}">${esc(b.vi)}</button><small>${esc(b.zh)}</small><button class="mini-add" data-add-vi="${esc(b.vi)}" data-add-zh="${esc(b.zh)}" title="加入生词本">＋</button></span>`).join("")}</div></div>`;
      if (r.alternatives && r.alternatives.length) html += `<div class="result-sec"><h4>其他说法</h4><ul>${r.alternatives.map((a) =>
        `<li>${esc(a.text)} <span class="tag">${esc(a.label)}</span> ${/[a-zà-ỹđ]/i.test(a.text) ? speakBtn(a.text) : ""}</li>`).join("")}</ul></div>`;
      if (r.notes && r.notes.length) html += `<div class="result-sec"><h4>学习笔记</h4><ul>${r.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`;
    } else {
      html += `<p class="muted small">提示：切换到「Claude AI」引擎可获得逐词拆解、发音提示和语法讲解。</p>`;
    }
    box.innerHTML = html;
    $("#btnCopy").addEventListener("click", () => navigator.clipboard.writeText(r.translation).then(() => toast("已复制")));
    const addBtn = $("#btnAddResult");
    if (addBtn) addBtn.addEventListener("click", () => addWord(viText, zhText));
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add-vi]");
    if (b) { addWord(b.dataset.addVi, b.dataset.addZh, b.dataset.addNote || ""); b.classList.add("done"); b.textContent = "✓"; }
  });

  function renderHistory() {
    const ul = $("#historyList");
    if (!state.history.length) { ul.innerHTML = `<li class="muted">暂无记录</li>`; return; }
    ul.innerHTML = state.history.slice(0, 15).map((h, i) =>
      `<li data-hist="${i}"><span>${esc(h.text)}</span><span class="arrow">→</span><span>${esc(h.translation)}</span></li>`).join("");
  }
  $("#historyList").addEventListener("click", (e) => {
    const li = e.target.closest("[data-hist]");
    if (!li) return;
    const h = state.history[+li.dataset.hist];
    input.value = h.text; srcSel.value = h.src; tgtSel.value = h.tgt;
    renderResult(h.text, { translation: h.translation, src: h.src, tgt: h.tgt }, "free");
  });
  $("#btnClearHistory").addEventListener("click", () => { state.history = []; save(); renderHistory(); });

  // ---------------- 发音 ----------------
  function renderPronounce() {
    $("#toneGrid").innerHTML = D.tones.map((t) => `
      <div class="tone-card">
        <div class="tone-ex">${esc(t.example)} ${speakBtn(t.example)}</div>
        <div class="tone-name">${esc(t.name)} · ${esc(t.zh)}</div>
        <div class="tone-mark">符号：${esc(t.mark)}　意思：${esc(t.meaning)}</div>
        <p>${esc(t.desc)}</p>
      </div>`).join("");
    $("#letterGrid").innerHTML = D.letters.map((l) => `
      <button class="letter" data-speak="${esc(l.l)}" title="${esc(l.tip)}">
        <b>${esc(l.l.toUpperCase())} ${esc(l.l)}</b><small>[${esc(l.ipa)}]</small><span>${esc(l.tip)}</span>
      </button>`).join("");
    $("#clusterTable").innerHTML = D.clusters.map((c) => `
      <tr><td><b>${esc(c.l)}</b></td><td>[${esc(c.ipa)}]</td><td>${esc(c.tip)}</td><td>${esc(c.ex)} ${speakBtn(c.ex.split("（")[0])}</td></tr>`).join("");
  }
  // 声调练习：听音选调
  let toneQ = null;
  const TONE_SETS = [["ma", "mà", "má", "mả", "mã", "mạ"], ["ba", "bà", "bá", "bả", "bã", "bạ"], ["ca", "cà", "cá", "cả", "cã", "cạ"], ["la", "là", "lá", "lả", "lã", "lạ"], ["co", "cò", "có", "cỏ", "cõ", "cọ"], ["mai", "mài", "mái", "mải", "mãi", "mại"]];
  function newToneQ() {
    const set = TONE_SETS[Math.floor(Math.random() * TONE_SETS.length)];
    const ans = Math.floor(Math.random() * 6);
    toneQ = { set, ans };
    $("#toneOptions").innerHTML = set.map((w, i) => `<button class="btn" data-tone-opt="${i}">${esc(w)}<small>${esc(D.tones[i].zh)}</small></button>`).join("");
    $("#toneFeedback").textContent = "点击 🔊 听音，然后选择你听到的声调";
    speak(set[ans]);
  }
  $("#btnToneNew").addEventListener("click", newToneQ);
  $("#btnTonePlay").addEventListener("click", () => toneQ ? speak(toneQ.set[toneQ.ans]) : newToneQ());
  $("#toneOptions").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tone-opt]");
    if (!b || !toneQ) return;
    const i = +b.dataset.toneOpt;
    if (i === toneQ.ans) { b.classList.add("right"); $("#toneFeedback").textContent = "✅ 正确！是 " + toneQ.set[i] + "（" + D.tones[i].zh + "）"; setTimeout(newToneQ, 1200); }
    else { b.classList.add("wrong"); $("#toneFeedback").textContent = "❌ 再听一次试试"; speak(toneQ.set[toneQ.ans]); }
  });

  // ---------------- 词汇 ----------------
  function renderTopics() {
    $("#topicList").innerHTML = D.topics.map((t) =>
      `<button class="topic" data-topic="${t.id}"><span class="ti">${t.icon}</span>${esc(t.name)}<small>${t.words.length} 个</small></button>`).join("");
  }
  $("#topicList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-topic]");
    if (b) openTopic(b.dataset.topic);
  });
  function openTopic(id) {
    const t = D.topics.find((x) => x.id === id);
    $$(".topic").forEach((b) => b.classList.toggle("active", b.dataset.topic === id));
    $("#topicWords").innerHTML = `
      <div class="row between"><h3>${t.icon} ${esc(t.name)}</h3>
        <div class="row gap"><button class="btn small" id="btnAddTopic">全部加入生词本</button>
        <button class="btn small" data-quiz-topic="${t.id}">测验本主题</button></div></div>
      <div class="word-list">${t.words.map((w) => `
        <div class="word-row">
          ${speakBtn(w.vi)}
          <div class="w-vi">${esc(w.vi)}</div>
          <div class="w-zh">${esc(w.zh)}${w.note ? `<small>${esc(w.note)}</small>` : ""}</div>
          <button class="mini-add ${hasWord(w.vi) ? "done" : ""}" data-add-vi="${esc(w.vi)}" data-add-zh="${esc(w.zh)}" data-add-note="${esc(w.note || "")}" title="加入生词本">${hasWord(w.vi) ? "✓" : "＋"}</button>
        </div>`).join("")}</div>`;
    $("#btnAddTopic").addEventListener("click", () => {
      let n = 0;
      t.words.forEach((w) => { if (!hasWord(w.vi)) { state.words.push({ id: Date.now() + Math.random().toString(36).slice(2, 6), vi: w.vi, zh: w.zh, note: w.note || "", added: Date.now(), srs: { due: Date.now(), interval: 0, ease: 2.5, reps: 0 } }); n++; } });
      save(); updateBadges(); toast(`已加入 ${n} 个新词`); openTopic(id);
    });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-quiz-topic]");
    if (b) { showTab("quiz"); $("#quizSource").value = "topic:" + b.dataset.quizTopic; }
  });

  // ---------------- 语法 ----------------
  function renderGrammar() {
    $("#grammarList").innerHTML = D.grammar.map((g, i) => `
      <details class="card" ${i === 0 ? "open" : ""}>
        <summary>${esc(g.title)}</summary>
        <p>${esc(g.body)}</p>
        <ul class="examples">${g.examples.map(([vi, zh]) => `<li>${speakBtn(vi)}<b>${esc(vi)}</b><span>${esc(zh)}</span></li>`).join("")}</ul>
      </details>`).join("");
  }

  // ---------------- 复习（闪卡） ----------------
  let reviewQueue = [], reviewCur = null, reviewDir = "vi";
  function renderReview() {
    reviewQueue = dueWords().sort(() => Math.random() - 0.5);
    nextCard();
  }
  $("#reviewDir").addEventListener("change", (e) => { reviewDir = e.target.value; showCard(); });
  function nextCard() {
    reviewCur = reviewQueue.shift() || null;
    showCard();
  }
  function showCard() {
    const area = $("#cardArea");
    if (!reviewCur) {
      const next = state.words.length ? Math.min(...state.words.map((w) => w.srs.due)) : 0;
      area.innerHTML = `<div class="empty">
        ${state.words.length ? `🎉 今天的复习完成了！<br><small>下次复习：${new Date(next).toLocaleString("zh-CN")}</small>`
          : `生词本还是空的。<br><small>去「词汇」或「翻译」页把单词加入生词本吧。</small>`}
        <div class="row gap center"><button class="btn" data-goto="vocab">去学新词</button></div></div>`;
      updateBadges(); return;
    }
    const front = reviewDir === "vi" ? `<div class="card-vi">${esc(reviewCur.vi)}</div>${speakBtn(reviewCur.vi)}` : `<div class="card-zh">${esc(reviewCur.zh)}</div>`;
    const back = reviewDir === "vi" ? `<div class="card-zh">${esc(reviewCur.zh)}</div>` : `<div class="card-vi">${esc(reviewCur.vi)}</div>${speakBtn(reviewCur.vi)}`;
    area.innerHTML = `
      <div class="remaining">剩余 ${reviewQueue.length + 1} 张</div>
      <div class="flashcard" id="flash">
        <div class="front">${front}</div>
        <div class="back" hidden>${back}${reviewCur.note ? `<small class="muted">${esc(reviewCur.note)}</small>` : ""}</div>
      </div>
      <div id="cardBtns"><button class="btn primary wide" id="btnShow">显示答案（空格）</button></div>`;
    if (reviewDir === "vi") speak(reviewCur.vi);
    $("#btnShow").addEventListener("click", reveal);
  }
  function reveal() {
    if (!reviewCur || !$(".back")) return;
    $(".back").hidden = false;
    if (reviewDir === "zh") speak(reviewCur.vi);
    $("#cardBtns").innerHTML = `<div class="grade-row">
      <button class="btn g0" data-grade="0">忘了<small>1</small></button>
      <button class="btn g1" data-grade="1">模糊<small>2</small></button>
      <button class="btn g2" data-grade="2">记得<small>3</small></button>
      <button class="btn g3" data-grade="3">简单<small>4</small></button></div>`;
  }
  $("#cardArea").addEventListener("click", (e) => {
    const g = e.target.closest("[data-grade]");
    if (g && reviewCur) grade(+g.dataset.grade);
    else if (e.target.closest("#flash") && !e.target.closest("[data-speak]")) reveal();
  });
  function grade(g) {
    schedule(reviewCur, g);
    if (g === 0) reviewQueue.push(reviewCur);
    nextCard();
  }
  document.addEventListener("keydown", (e) => {
    if ($("#panel-review").hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.code === "Space") { e.preventDefault(); reveal(); }
    if (["1", "2", "3", "4"].includes(e.key) && $("[data-grade]")) grade(+e.key - 1);
  });

  // ---------------- 测验 ----------------
  function quizPool(src) {
    if (src === "book") return state.words.map((w) => ({ vi: w.vi, zh: w.zh }));
    if (src === "all") return D.topics.flatMap((t) => t.words);
    const id = src.split(":")[1];
    return (D.topics.find((t) => t.id === id) || D.topics[0]).words;
  }
  function renderQuizSetup() {
    const sel = $("#quizSource");
    if (!sel.options.length) {
      sel.innerHTML = `<option value="all">全部内置词汇</option><option value="book">我的生词本</option>` +
        D.topics.map((t) => `<option value="topic:${t.id}">${t.icon} ${esc(t.name)}</option>`).join("");
    }
  }
  let quiz = null;
  $("#btnQuizStart").addEventListener("click", () => {
    const pool = quizPool($("#quizSource").value).filter((w) => !w.vi.includes("..."));
    if (pool.length < 4) { toast("词数不足 4 个，无法生成测验"); return; }
    const n = Math.min(10, pool.length);
    const qs = [...pool].sort(() => Math.random() - 0.5).slice(0, n);
    quiz = { mode: $("#quizMode").value, pool, qs, i: 0, score: 0, wrong: [] };
    askQuiz();
  });
  function askQuiz() {
    const area = $("#quizArea");
    if (quiz.i >= quiz.qs.length) {
      state.stats.quizCorrect += quiz.score; state.stats.quizTotal += quiz.qs.length; save();
      area.innerHTML = `<div class="empty"><div class="big">${quiz.score} / ${quiz.qs.length}</div>
        ${quiz.wrong.length ? `<p>需要加强：</p><div class="word-list">${quiz.wrong.map((w) => `
          <div class="word-row">${speakBtn(w.vi)}<div class="w-vi">${esc(w.vi)}</div><div class="w-zh">${esc(w.zh)}</div>
          <button class="mini-add ${hasWord(w.vi) ? "done" : ""}" data-add-vi="${esc(w.vi)}" data-add-zh="${esc(w.zh)}">${hasWord(w.vi) ? "✓" : "＋"}</button></div>`).join("")}</div>` : "<p>全部正确，太棒了！</p>"}
        <button class="btn primary" id="btnQuizAgain">再来一轮</button></div>`;
      $("#btnQuizAgain").addEventListener("click", () => $("#btnQuizStart").click());
      return;
    }
    const q = quiz.qs[quiz.i];
    const distract = quiz.pool.filter((w) => w.vi !== q.vi && w.zh !== q.zh).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [...distract, q].sort(() => Math.random() - 0.5);
    const mode = quiz.mode;
    const prompt = mode === "zh2vi" ? `<div class="card-zh">${esc(q.zh)}</div>`
      : mode === "listen" ? `<button class="btn big-speak" data-speak="${esc(q.vi)}">🔊 再听一次</button>`
      : `<div class="card-vi">${esc(q.vi)}</div>${speakBtn(q.vi)}`;
    const label = (w) => mode === "zh2vi" ? w.vi : w.zh;
    area.innerHTML = `<div class="remaining">第 ${quiz.i + 1} / ${quiz.qs.length} 题 · 得分 ${quiz.score}</div>
      <div class="quiz-prompt">${prompt}</div>
      <div class="quiz-opts">${opts.map((o) => `<button class="btn opt" data-opt="${esc(o.vi)}">${esc(label(o))}</button>`).join("")}</div>`;
    if (mode !== "zh2vi") speak(q.vi);
  }
  $("#quizArea").addEventListener("click", (e) => {
    const b = e.target.closest("[data-opt]");
    if (!b || !quiz || b.disabled) return;
    const q = quiz.qs[quiz.i];
    $$("[data-opt]").forEach((x) => { x.disabled = true; if (x.dataset.opt === q.vi) x.classList.add("right"); });
    if (b.dataset.opt === q.vi) quiz.score++;
    else { b.classList.add("wrong"); quiz.wrong.push(q); }
    if (quiz.mode === "zh2vi") speak(q.vi);
    quiz.i++;
    setTimeout(askQuiz, 1100);
  });

  // ---------------- 生词本 ----------------
  function renderBook() {
    const q = norm($("#bookSearch").value || "");
    const list = state.words.filter((w) => !q || norm(w.vi).includes(q) || Telex.stripTone(norm(w.vi)).includes(q) || w.zh.includes(q))
      .sort((a, b) => b.added - a.added);
    $("#bookCount").textContent = `共 ${state.words.length} 个，待复习 ${dueWords().length} 个`;
    $("#bookList").innerHTML = list.length ? list.map((w) => `
      <div class="word-row">
        ${speakBtn(w.vi)}
        <div class="w-vi">${esc(w.vi)}</div>
        <div class="w-zh">${esc(w.zh)}${w.note ? `<small>${esc(w.note)}</small>` : ""}</div>
        <span class="tag" title="下次复习">${w.srs.due <= Date.now() ? "待复习" : Math.ceil((w.srs.due - Date.now()) / DAY) + " 天后"}</span>
        <button class="icon-btn" data-del="${w.id}" title="删除">🗑</button>
      </div>`).join("") : `<p class="muted">没有找到单词。</p>`;
  }
  $("#bookSearch").addEventListener("input", renderBook);
  $("#bookList").addEventListener("click", (e) => {
    const d = e.target.closest("[data-del]");
    if (!d) return;
    state.words = state.words.filter((w) => w.id !== d.dataset.del);
    save(); renderBook(); updateBadges();
  });
  const newVi = $("#newVi");
  Telex.attach(newVi, () => state.settings.telex);
  $("#formAdd").addEventListener("submit", (e) => {
    e.preventDefault();
    if (addWord(newVi.value, $("#newZh").value)) { newVi.value = ""; $("#newZh").value = ""; renderBook(); }
  });
  $("#btnExport").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state.words, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "vietnamese-words.json"; a.click();
    URL.revokeObjectURL(a.href);
  });
  $("#fileImport").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const arr = JSON.parse(await f.text());
      let n = 0;
      for (const w of arr) {
        if (w && w.vi && w.zh && !hasWord(w.vi)) {
          state.words.push({ id: w.id || Date.now() + Math.random().toString(36).slice(2, 6), vi: w.vi, zh: w.zh, note: w.note || "", added: w.added || Date.now(), srs: w.srs || { due: Date.now(), interval: 0, ease: 2.5, reps: 0 } });
          n++;
        }
      }
      save(); renderBook(); updateBadges(); toast(`导入了 ${n} 个单词`);
    } catch { toast("文件格式不正确"); }
    e.target.value = "";
  });

  // ---------------- 设置 ----------------
  function renderSettings() {
    $("#setKey").value = state.settings.apiKey;
    $("#setModel").value = state.settings.model;
    $("#setEffort").value = state.settings.effort;
    $("#setRate").value = state.settings.rate;
    $("#rateVal").textContent = state.settings.rate;
  }
  $("#formSettings").addEventListener("submit", (e) => {
    e.preventDefault();
    state.settings.apiKey = $("#setKey").value.trim();
    state.settings.model = $("#setModel").value;
    state.settings.effort = $("#setEffort").value;
    save(); toast("设置已保存");
  });
  $("#setRate").addEventListener("input", (e) => { state.settings.rate = +e.target.value; $("#rateVal").textContent = e.target.value; save(); });
  $("#btnTestVoice").addEventListener("click", () => speak("Xin chào, rất vui được gặp bạn"));
  $("#btnReset").addEventListener("click", () => {
    if (!confirm("确定清空所有学习记录和生词本吗？此操作无法撤销。")) return;
    const s = state.settings; state = structuredClone(defaults); state.settings = s; save(); updateBadges(); toast("已清空");
  });

  // ---------------- 初始化 ----------------
  renderPronounce(); renderTopics(); openTopic(D.topics[0].id); renderGrammar(); renderHistory(); renderSettings(); updateBadges();
  let startTab = "home";
  try { startTab = localStorage.getItem("vnlearn.tab") || "home"; } catch {}
  showTab($("#panel-" + startTab) ? startTab : "home");
})();
