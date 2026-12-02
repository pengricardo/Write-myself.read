// Telex 输入法：在普通键盘上输入越南语
// aa→â  aw→ă  ee→ê  oo→ô  ow→ơ  uw/w→ư  dd→đ
// 声调键（词尾）：s 锐  f 玄  r 问  x 跌  j 重  z 去掉声调
(function () {
  const TONE_MARKS = { s: "́", f: "̀", r: "̉", x: "̃", j: "̣" };
  const TONE_RE = /[̣̀́̃̉]/g;
  const VOWELS = "aăâeêioôơuưy";

  const nfd = (s) => s.normalize("NFD");
  const nfc = (s) => s.normalize("NFC");
  const stripTone = (s) => nfc(nfd(s).replace(TONE_RE, ""));
  const getTone = (s) => { const m = nfd(s).match(TONE_RE); return m ? m[0] : ""; };
  const isVowel = (ch) => VOWELS.includes(ch.toLowerCase());
  const isLetter = (ch) => /\p{L}/u.test(ch);

  // 找到声调应标注的元音位置（输入为不带声调的词）
  function tonePosition(word) {
    const lower = word.toLowerCase();
    let start = -1, end = -1;
    for (let i = 0; i < lower.length; i++) {
      if (isVowel(lower[i])) { if (start < 0) start = i; end = i; }
      else if (start >= 0) break;
    }
    if (start < 0) return -1;
    // qu / gi：u、i 视为辅音的一部分
    if (start > 0 && ((lower[start - 1] === "q" && lower[start] === "u") ||
        (lower[start - 1] === "g" && lower[start] === "i")) && end > start) start++;
    const cluster = lower.slice(start, end + 1);
    const hasFinal = end + 1 < lower.length;
    // 带帽/带钩元音优先（ươ 标在 ơ 上）
    for (let i = cluster.length - 1; i >= 0; i--) {
      if ("ăâêôơư".includes(cluster[i])) {
        if (cluster[i] === "ư" && cluster[i + 1] === "ơ") return start + i + 1;
        return start + i;
      }
    }
    if (cluster.length === 1) return start;
    if (hasFinal) return end;
    if (cluster.length === 3) return start + 1;
    return start;
  }

  function applyTone(word, tone) {
    const base = stripTone(word);
    if (!tone) return base;
    const pos = tonePosition(base);
    if (pos < 0) return null;
    const chars = [...base];
    chars[pos] = nfc(chars[pos] + tone);
    return chars.join("");
  }

  const HAT = { a: "â", e: "ê", o: "ô" };
  const HORN = { a: "ă", o: "ơ", u: "ư" };
  function keepCase(src, dst) { return src === src.toUpperCase() ? dst.toUpperCase() : dst; }

  // 输入一个按键后，返回转换后的词；无法转换返回 null
  function transform(word, key) {
    const k = key.toLowerCase();
    const tone = getTone(word);
    const base = stripTone(word);
    const lowerBase = base.toLowerCase();

    if (TONE_MARKS[k] && [...lowerBase].some(isVowel)) {
      if (tone === TONE_MARKS[k]) return base + key; // 重复按键 = 撤销声调并输出字母
      return applyTone(base, TONE_MARKS[k]);
    }
    if (k === "z" && tone) return base;

    if (k === "d") {
      const i = lowerBase.lastIndexOf("d");
      if (i === 0) return applyTone(keepCase(base[0], "đ") + base.slice(1), tone);
    }

    if (HAT[k]) {
      for (let i = lowerBase.length - 1; i >= 0; i--) {
        const c = lowerBase[i];
        if (c === k || (k === "a" && c === "ă") || (k === "o" && c === "ơ")) {
          const chars = [...base];
          chars[i] = keepCase(base[i], HAT[k]);
          return applyTone(chars.join(""), tone);
        }
        if (isVowel(c) && c !== k) continue;
        if (!isVowel(c)) continue;
      }
    }

    if (k === "w") {
      const chars = [...base];
      const uo = lowerBase.lastIndexOf("uo");
      if (uo >= 0) {
        chars[uo] = keepCase(base[uo], "ư");
        chars[uo + 1] = keepCase(base[uo + 1], "ơ");
        return applyTone(chars.join(""), tone);
      }
      for (let i = lowerBase.length - 1; i >= 0; i--) {
        const c = lowerBase[i];
        const plain = c === "â" ? "a" : c === "ô" ? "o" : c;
        if (HORN[plain]) {
          chars[i] = keepCase(base[i], HORN[plain]);
          return applyTone(chars.join(""), tone);
        }
      }
      return applyTone(base + keepCase(key, "ư"), tone);
    }

    // 普通字母：追加后重新放置声调（例如 hoa + n → hoan）
    if (tone && isLetter(key)) return applyTone(base + key, tone);
    return null;
  }

  // 绑定到输入框
  function attach(el, isEnabled) {
    el.addEventListener("beforeinput", (e) => {
      if (!isEnabled() || e.inputType !== "insertText" || !e.data || e.data.length !== 1) return;
      const pos = el.selectionStart;
      if (pos !== el.selectionEnd) return;
      const before = el.value.slice(0, pos);
      const m = before.match(/[\p{L}]+$/u);
      if (!m) return;
      const word = m[0];
      const out = transform(word, e.data);
      if (out == null) return;
      e.preventDefault();
      const startPos = pos - word.length;
      el.value = el.value.slice(0, startPos) + out + el.value.slice(pos);
      const caret = startPos + out.length;
      el.setSelectionRange(caret, caret);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }

  // 整段文本转换（供测试与“一键转换”使用）
  function convertText(text) {
    return text.replace(/[A-Za-z]+/g, (raw) => {
      let w = "";
      for (const ch of raw) {
        const out = w ? transform(w, ch) : (ch.toLowerCase() === "w" ? keepCase(ch, "ư") : null);
        w = out == null ? w + ch : out;
      }
      return w;
    });
  }

  window.Telex = { attach, transform, convertText, stripTone };
})();
