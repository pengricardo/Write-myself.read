// 翻译引擎：
//  1) 免费引擎（MyMemory 公共接口，无需密钥，适合短句）
//  2) Claude AI（需自备 Anthropic API Key，提供逐词拆解、发音提示、语气说明）
(function () {
  const LANG_NAME = { zh: "中文", en: "English", vi: "越南语" };
  const MYMEMORY_CODE = { zh: "zh-CN", en: "en-GB", vi: "vi-VN" };

  function detectLang(text) {
    if (/[一-鿿]/.test(text)) return "zh";
    if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(text)) return "vi";
    return "en";
  }

  async function freeTranslate(text, src, tgt) {
    const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text) +
      "&langpair=" + MYMEMORY_CODE[src] + "|" + MYMEMORY_CODE[tgt];
    const res = await fetch(url);
    if (!res.ok) throw new Error("免费引擎请求失败（HTTP " + res.status + "）");
    const data = await res.json();
    if (data.responseStatus !== 200 && data.responseStatus !== "200") {
      throw new Error("免费引擎返回错误：" + (data.responseDetails || data.responseStatus));
    }
    return { translation: data.responseData.translatedText };
  }

  // ---------- Claude ----------
  const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.10.0/+esm";
  let sdkPromise = null;
  function loadSdk() {
    if (!sdkPromise) sdkPromise = import(SDK_URL).then((m) => m.default || m.Anthropic);
    return sdkPromise;
  }

  const SYSTEM_PROMPT = `你是一名专业的越南语翻译兼教师，用户是以中文为母语、正在学习越南语的人。
任务：把用户提供的文本准确、自然地翻译成目标语言，并给出帮助学习的讲解。
要求：
- 译文要地道自然，符合越南人的实际说法；越南语译文必须带完整的声调符号。
- 涉及人称代词时，根据语境选择合适的称谓（anh/chị/em/tôi/bạn 等），并在 notes 中说明选择理由。
- breakdown：对越南语一侧（原文或译文中的越南语）逐词或逐短语拆解，给出中文释义；汉越词请标出对应汉字。
- pronunciation：用中文简要提示越南语一侧中容易读错的音和声调（北方标准音，南方差异可补充）。
- alternatives：如有更口语、更正式或南北不同的说法，列出 1-3 个，否则返回空数组。
- notes：语法点、文化或语气提示，简洁，最多 3 条。
- 所有讲解使用简体中文。`;

  const SCHEMA = {
    type: "object",
    additionalProperties: false,
    required: ["translation", "pronunciation", "breakdown", "alternatives", "notes"],
    properties: {
      translation: { type: "string" },
      pronunciation: { type: "string" },
      breakdown: {
        type: "array",
        items: {
          type: "object", additionalProperties: false,
          required: ["vi", "zh"],
          properties: { vi: { type: "string" }, zh: { type: "string" } }
        }
      },
      alternatives: {
        type: "array",
        items: {
          type: "object", additionalProperties: false,
          required: ["text", "label"],
          properties: { text: { type: "string" }, label: { type: "string" } }
        }
      },
      notes: { type: "array", items: { type: "string" } }
    }
  };

  async function claudeTranslate(text, src, tgt, settings) {
    if (!settings.apiKey) throw new Error("请先在「设置」中填写 Anthropic API Key");
    const Anthropic = await loadSdk();
    const client = new Anthropic({ apiKey: settings.apiKey, dangerouslyAllowBrowser: true });
    const model = settings.model || "claude-opus-5-5";
    const params = {
      model,
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      output_config: {
        effort: settings.effort || "low",
        format: { type: "json_schema", schema: SCHEMA }
      },
      messages: [{
        role: "user",
        content: `源语言：${LANG_NAME[src]}\n目标语言：${LANG_NAME[tgt]}\n\n待翻译文本：\n${text}`
      }]
    };
    let response;
    try {
      // 若模型因安全策略拒答，服务端会自动换用后备模型重试
      response = await client.beta.messages.create({
        ...params,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default"
      });
    } catch (err) {
      throw new Error(describeError(err, Anthropic));
    }
    if (response.stop_reason === "refusal") throw new Error("模型拒绝了此请求，请换一种说法再试。");
    if (response.stop_reason === "max_tokens") throw new Error("文本过长，输出被截断，请分段翻译。");
    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock) throw new Error("未收到翻译结果");
    return JSON.parse(textBlock.text);
  }

  function describeError(err, Anthropic) {
    if (Anthropic.AuthenticationError && err instanceof Anthropic.AuthenticationError) return "API Key 无效，请在设置中检查。";
    if (Anthropic.PermissionDeniedError && err instanceof Anthropic.PermissionDeniedError) return "该 API Key 无权使用所选模型。";
    if (Anthropic.RateLimitError && err instanceof Anthropic.RateLimitError) return "请求过于频繁，请稍后再试。";
    if (Anthropic.APIConnectionError && err instanceof Anthropic.APIConnectionError) return "无法连接 Claude 服务，请检查网络。";
    if (Anthropic.APIError && err instanceof Anthropic.APIError) return "Claude 服务返回错误（" + (err.status || "") + "）：" + err.message;
    return err && err.message ? err.message : String(err);
  }

  async function translate(text, src, tgt, engine, settings) {
    if (src === "auto") src = detectLang(text);
    if (src === tgt) tgt = src === "vi" ? "zh" : "vi";
    const result = engine === "claude"
      ? await claudeTranslate(text, src, tgt, settings)
      : await freeTranslate(text, src, tgt);
    return { ...result, src, tgt };
  }

  window.Translator = { translate, detectLang, LANG_NAME };
})();
