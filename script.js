document.addEventListener("DOMContentLoaded", () => {
  // ===== 役職＆登録用コード設定（最大5人分） =====
  // 1. ページURLの末尾に ?mode=code（または ?mode=hash）を付けて開く
  // 2. それぞれの役職用の合言葉から64文字の登録用コードを生成する
  // 3. 下の passHash に貼り付ける（使わない役職は空欄 "" のままでOK）
  const AUTH_SALT = "uwa-league-stamp-v1:";
  const STORAGE_KEY = "uwa_league_stamp_auth_hash";

  const ROLE_CONFIG = [
    {
      id: "chairperson",
      name: "実行委員長",
      passHash: "38bbfafbe555f8c8318c42824e14f58663dd98be4611a671ce55c6c0fa61d713",
      defaultTop: "承認",
      defaultBottom: "実行委員長",
      defaultCols: ["UWAリーグ", "実行委員長", "之印"],
      datePresets: [
        { label: "承認 / 実行委員長", top: "承認", bottom: "実行委員長" },
        { label: "承認 / 実行委員会", top: "承認", bottom: "実行委員会" },
        { label: "決裁 / 実行委員長", top: "決裁", bottom: "実行委員長" }
      ],
      squarePresets: [
        { label: "実行委員長之印", c1: "UWAリーグ", c2: "実行委員長", c3: "之印" },
        { label: "実行委員会之印", c1: "UWAリーグ", c2: "実行委員会", c3: "之印" }
      ]
    },
    {
      id: "auditor",
      name: "会計監査",
      passHash: "ここに会計監査用のコードを貼り付け",
      defaultTop: "監査済",
      defaultBottom: "会計監査",
      defaultCols: ["UWAリーグ", "会計監査", "之印"],
      datePresets: [
        { label: "監査済 / 会計監査", top: "監査済", bottom: "会計監査" },
        { label: "承認 / 会計監査", top: "承認", bottom: "会計監査" },
        { label: "確認済 / 監査", top: "確認済", bottom: "監査" }
      ],
      squarePresets: [
        { label: "会計監査之印", c1: "UWAリーグ", c2: "会計監査", c3: "之印" },
        { label: "監査役之印", c1: "UWAリーグ", c2: "監査役", c3: "之印" }
      ]
    },
    {
      id: "accounting",
      name: "会計担当",
      passHash: "ここに会計担当用のコードを貼り付け",
      defaultTop: "UWAリーグ",
      defaultBottom: "会計担当",
      defaultCols: ["UWAリーグ", "会計担当", "之印"],
      datePresets: [
        { label: "UWA / 会計担当", top: "UWAリーグ", bottom: "会計担当" },
        { label: "領収 / UWA会計", top: "領収", bottom: "UWA会計" },
        { label: "確認済 / 会計", top: "確認済", bottom: "会計" }
      ],
      squarePresets: [
        { label: "会計担当之印", c1: "UWAリーグ", c2: "会計担当", c3: "之印" },
        { label: "実行委員会之印", c1: "UWAリーグ", c2: "実行委員会", c3: "之印" }
      ]
    },
    {
      id: "checker",
      name: "確認",
      passHash: "ここに確認担当用のコードを貼り付け",
      defaultTop: "確認済",
      defaultBottom: "UWA会計",
      defaultCols: ["UWAリーグ", "会計確認", "之印"],
      datePresets: [
        { label: "確認済 / UWA会計", top: "確認済", bottom: "UWA会計" },
        { label: "確認 / 会計担当", top: "確認", bottom: "会計担当" },
        { label: "確認済 / 事務局", top: "確認済", bottom: "事務局" }
      ],
      squarePresets: [
        { label: "会計確認之印", c1: "UWAリーグ", c2: "会計確認", c3: "之印" },
        { label: "事務局之印", c1: "UWAリーグ", c2: "事務局", c3: "之印" }
      ]
    },
    {
      id: "creator",
      name: "作成",
      passHash: "fe8ac903deb5794dac4fa5be06815b3c992caab040607f045025c9d15accc233",
      defaultTop: "作成",
      defaultBottom: "UWA会計",
      defaultCols: ["UWAリーグ", "会計作成", "之印"],
      datePresets: [
        { label: "作成 / UWA会計", top: "作成", bottom: "UWA会計" },
        { label: "作成 / 会計担当", top: "作成", bottom: "会計担当" },
        { label: "起票 / 事務局", top: "起票", bottom: "事務局" }
      ],
      squarePresets: [
        { label: "会計作成之印", c1: "UWAリーグ", c2: "会計作成", c3: "之印" },
        { label: "会計担当之印", c1: "UWAリーグ", c2: "会計担当", c3: "之印" }
      ]
    }
  ];

  // ===== DOM要素 =====
  const roleBar = document.getElementById("roleBar");
  const roleBadge = document.getElementById("roleBadge");
  const lockBtn = document.getElementById("lockBtn");

  const lockSection = document.getElementById("lockSection");
  const unlockForm = document.getElementById("unlockForm");
  const passphraseInput = document.getElementById("passphraseInput");
  const showPassCheck = document.getElementById("showPassCheck");
  const lockMessage = document.getElementById("lockMessage");

  const hashToolSection = document.getElementById("hashToolSection");
  const hashForm = document.getElementById("hashForm");
  const rawPassInput = document.getElementById("rawPassInput");
  const hashOutput = document.getElementById("hashOutput");
  const copyHashBtn = document.getElementById("copyHashBtn");
  const backToNormalBtn = document.getElementById("backToNormalBtn");
  const hashMessage = document.getElementById("hashMessage");

  const appMain = document.getElementById("appMain");
  const canvas = document.getElementById("stampCanvas");
  const ctx = canvas.getContext("2d");

  const canvasCopyTrigger = document.getElementById("canvasCopyTrigger");
  const statusMessage = document.getElementById("statusMessage");
  const downloadBtn = document.getElementById("downloadBtn");

  const infoBtn = document.getElementById("infoBtn");
  const infoModal = document.getElementById("infoModal");
  const closeInfoModalBtn = document.getElementById("closeInfoModalBtn");
  const closeInfoFooterBtn = document.getElementById("closeInfoFooterBtn");

  const typeRadios = document.querySelectorAll('input[name="stampType"]');
  const dateSettings = document.getElementById("dateSettings");
  const squareSettings = document.getElementById("squareSettings");
  const datePresetGroup = document.getElementById("datePresetGroup");
  const squarePresetGroup = document.getElementById("squarePresetGroup");

  const topTextInput = document.getElementById("topText");
  const stampDateInput = document.getElementById("stampDate");
  const bottomTextInput = document.getElementById("bottomText");

  const col1Input = document.getElementById("col1Text");
  const col2Input = document.getElementById("col2Text");
  const col3Input = document.getElementById("col3Text");

  const colorSelect = document.getElementById("stampColor");
  const fontSelect = document.getElementById("stampFont");
  const wearRange = document.getElementById("wearRange");
  const wearValue = document.getElementById("wearValue");

  let currentRole = null;
  const noiseSeed = Math.floor(Math.random() * 100000);
  const messageTimers = new WeakMap();

  // ===== 共通ヘルパー =====
  const showMessage = (element, text, isError = false, autoClear = true) => {
    element.textContent = text;
    element.classList.toggle("is-success", !isError);
    element.classList.toggle("is-error", isError);

    const prevTimer = messageTimers.get(element);
    if (prevTimer) clearTimeout(prevTimer);

    if (autoClear) {
      const timer = setTimeout(() => {
        element.textContent = "";
        element.classList.remove("is-success", "is-error");
      }, 3500);
      messageTimers.set(element, timer);
    }
  };

  // SHA-256ハッシュ生成（Web Crypto API）
  const hashPassphrase = async (rawText) => {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("SECURE_CONTEXT_REQUIRED");
    }
    const encoder = new TextEncoder();
    const data = encoder.encode(`${AUTH_SALT}${rawText}`);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const findRoleByHash = (hash) => {
    if (!hash) return null;
    const normalized = hash.trim().toLowerCase();
    return ROLE_CONFIG.find((role) => {
      const configured = (role.passHash || "").trim().toLowerCase();
      return configured.length === 64 && configured === normalized;
    }) || null;
  };

  // localStorageの安全読み書き
  const saveAuthHash = (hash) => {
    try {
      localStorage.setItem(STORAGE_KEY, hash);
    } catch (err) {
      console.warn("localStorage保存に失敗しました:", err);
    }
  };

  const loadAuthHash = () => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  };

  const clearAuthHash = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn("localStorage削除に失敗しました:", err);
    }
  };

  // CSSカスタムプロパティを style.css から取得
  const getCssVar = (varName) => {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  };

  const getStampColor = () => {
    return getCssVar(`--stamp-color-${colorSelect.value}`) || getCssVar("--stamp-color-vermilion");
  };

  const getFontConfig = () => {
    const key = fontSelect.value;
    return {
      family: getCssVar(`--stamp-font-${key}`) || getCssVar("--stamp-font-mincho"),
      weight: getCssVar(`--stamp-weight-${key}`) || "700",
      strokeBoost: Number(getCssVar(`--stamp-stroke-${key}`)) || 0
    };
  };

  const createRng = (seed) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };

  const strokeRoundedRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.stroke();
  };

  const setToday = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    stampDateInput.value = `${yyyy}-${mm}-${dd}`;
  };

  const getStampType = () => {
    const checked = document.querySelector('input[name="stampType"]:checked');
    return checked ? checked.value : "date";
  };

  const formatDate = (value) => {
    if (!value) return "";
    return value.replaceAll("-", ".");
  };

  // ===== モーダル開閉 =====
  const openInfoModal = () => {
    infoModal.classList.remove("is-hidden");
  };

  const closeInfoModal = () => {
    infoModal.classList.add("is-hidden");
  };

  // ===== 役職の反映・ロック切替 =====
  const renderRolePresets = (role) => {
    datePresetGroup.innerHTML = "";
    role.datePresets.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-preset";
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        topTextInput.value = preset.top;
        bottomTextInput.value = preset.bottom;
        renderStamp(true);
      });
      datePresetGroup.appendChild(btn);
    });

    squarePresetGroup.innerHTML = "";
    role.squarePresets.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-square-preset";
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        col1Input.value = preset.c1;
        col2Input.value = preset.c2;
        col3Input.value = preset.c3;
        renderStamp(true);
      });
      squarePresetGroup.appendChild(btn);
    });
  };

  const activateRole = (role) => {
    currentRole = role;
    roleBadge.textContent = `認証中：${role.name}`;
    roleBar.classList.remove("is-hidden");
    lockSection.classList.add("is-hidden");
    hashToolSection.classList.add("is-hidden");
    appMain.classList.remove("is-hidden");

    topTextInput.value = role.defaultTop;
    bottomTextInput.value = role.defaultBottom;
    col1Input.value = role.defaultCols[0] || "";
    col2Input.value = role.defaultCols[1] || "";
    col3Input.value = role.defaultCols[2] || "";

    renderRolePresets(role);
    renderStamp(true);
  };

  const lockApp = () => {
    currentRole = null;
    clearAuthHash();
    closeInfoModal();
    roleBar.classList.add("is-hidden");
    appMain.classList.add("is-hidden");
    lockSection.classList.remove("is-hidden");
    passphraseInput.value = "";
    showPassCheck.checked = false;
    passphraseInput.type = "password";
    showMessage(lockMessage, "ロックしました。", false);
  };

  // ===== スタンプ描画 =====
  const drawStampedText = (text, x, y, fontConfig, maxWidth = null) => {
    if (fontConfig.strokeBoost > 0) {
      ctx.lineWidth = fontConfig.strokeBoost;
      ctx.lineJoin = "round";
      if (maxWidth) {
        ctx.strokeText(text, x, y, maxWidth);
      } else {
        ctx.strokeText(text, x, y);
      }
    }
    if (maxWidth) {
      ctx.fillText(text, x, y, maxWidth);
    } else {
      ctx.fillText(text, x, y);
    }
  };

  const drawDateStamp = (color, fontConfig) => {
    const cx = 200;
    const cy = 200;
    const radius = 172;
    const lineOffset = 46;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    const halfChord = Math.sqrt(radius * radius - lineOffset * lineOffset);
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(cx - halfChord, cy - lineOffset);
    ctx.lineTo(cx + halfChord, cy - lineOffset);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - halfChord, cy + lineOffset);
    ctx.lineTo(cx + halfChord, cy + lineOffset);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const topText = topTextInput.value.trim();
    const topFontSize = topText.length <= 3 ? 58 : topText.length <= 5 ? 46 : 36;
    ctx.font = `${fontConfig.weight} ${topFontSize}px ${fontConfig.family}`;
    drawStampedText(topText, cx, cy - 100, fontConfig, 215);

    const dateText = formatDate(stampDateInput.value);
    ctx.font = `${fontConfig.weight} 46px ${fontConfig.family}`;
    drawStampedText(dateText, cx, cy + 2, fontConfig, 300);

    const bottomText = bottomTextInput.value.trim();
    const bottomFontSize = bottomText.length <= 3 ? 58 : bottomText.length <= 5 ? 46 : 36;
    ctx.font = `${fontConfig.weight} ${bottomFontSize}px ${fontConfig.family}`;
    drawStampedText(bottomText, cx, cy + 100, fontConfig, 215);
  };

  const drawSquareStamp = (color, fontConfig) => {
    const pad = 28;
    const size = 400 - pad * 2;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    ctx.lineWidth = 14;
    strokeRoundedRect(pad, pad, size, size, 18);

    const cols = [
      col1Input.value.trim(),
      col2Input.value.trim(),
      col3Input.value.trim()
    ].filter((text) => text.length > 0);

    if (cols.length === 0) return;

    const innerPadX = 20;
    const innerPadY = 18;
    const innerLeft = pad + innerPadX;
    const innerRight = 400 - pad - innerPadX;
    const innerTop = pad + innerPadY;
    const innerBottom = 400 - pad - innerPadY;
    const innerWidth = innerRight - innerLeft;
    const innerHeight = innerBottom - innerTop;

    const colWidth = innerWidth / cols.length;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    cols.forEach((colText, colIndex) => {
      const x = innerRight - colWidth * (colIndex + 0.5);
      const chars = Array.from(colText);
      const charStep = innerHeight / chars.length;

      const baseSize = Math.min(colWidth * 0.92, charStep * 0.96, 118);
      const scaleX = (colWidth * 0.88) / baseSize;
      const scaleY = Math.min((charStep * 0.92) / baseSize, 1.38);

      ctx.font = `${fontConfig.weight} ${baseSize}px ${fontConfig.family}`;

      chars.forEach((ch, charIndex) => {
        const y = innerTop + charStep * (charIndex + 0.5);

        ctx.save();
        ctx.translate(x, y);

        if (ch === "ー" || ch === "−" || ch === "-") {
          ctx.scale(Math.min(scaleX, 1.15), Math.min(scaleY, 1.25));
          ctx.rotate(Math.PI / 2);
          drawStampedText(ch, 0, 0, fontConfig);
        } else {
          ctx.scale(Math.min(scaleX, 1.12), Math.max(scaleY, 0.92));
          drawStampedText(ch, 0, 0, fontConfig);
        }

        ctx.restore();
      });
    });
  };

  const applyShachihataTexture = (intensity) => {
    if (intensity <= 0) return;

    const rng = createRng(noiseSeed);
    const ratio = intensity / 100;
    const power = Math.pow(ratio, 1.15);

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";

    const fineGrainCount = Math.floor(3800 * power);
    for (let i = 0; i < fineGrainCount; i++) {
      const x = rng() * canvas.width;
      const y = rng() * canvas.height;
      const r = 0.7 + rng() * 2.4;
      const alpha = 0.25 + rng() * 0.7 * ratio;
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(alpha, 0.95)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const coarseSpotCount = Math.floor(260 * power);
    for (let i = 0; i < coarseSpotCount; i++) {
      const x = 20 + rng() * 360;
      const y = 20 + rng() * 360;
      const rx = 1.5 + rng() * 4.5 * ratio;
      const ry = 1.0 + rng() * 3.5 * ratio;
      const rot = rng() * Math.PI;
      ctx.fillStyle = `rgba(0, 0, 0, ${0.4 + rng() * 0.55 * ratio})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }

    const patchCount = Math.floor(8 * ratio) + 2;
    for (let i = 0; i < patchCount; i++) {
      const x = 45 + rng() * 310;
      const y = 45 + rng() * 310;
      const radius = 28 + rng() * 68;
      const grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
      grad.addColorStop(0, `rgba(0, 0, 0, ${0.42 * power})`);
      grad.addColorStop(0.6, `rgba(0, 0, 0, ${0.18 * power})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const scratchCount = Math.floor(140 * power);
    ctx.lineCap = "round";
    for (let i = 0; i < scratchCount; i++) {
      const x = rng() * canvas.width;
      const y = rng() * canvas.height;
      const len = 8 + rng() * 28;
      const angle = rng() * Math.PI * 2;
      ctx.strokeStyle = `rgba(0, 0, 0, ${0.35 + rng() * 0.6 * ratio})`;
      ctx.lineWidth = 0.9 + rng() * 2.0;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
      ctx.stroke();
    }

    ctx.restore();
  };

  const renderStamp = (animate = false) => {
    if (!currentRole) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const color = getStampColor();
    const fontConfig = getFontConfig();
    const wear = Number(wearRange.value);
    const shadowBlur = Number(getCssVar("--stamp-shadow-blur")) || 1.4;
    const baseAlpha = Number(getCssVar("--stamp-base-alpha")) || 0.95;

    ctx.save();
    if (wear > 0) {
      ctx.shadowColor = color;
      ctx.shadowBlur = shadowBlur;
      ctx.globalAlpha = baseAlpha;
    }

    if (getStampType() === "date") {
      drawDateStamp(color, fontConfig);
    } else {
      drawSquareStamp(color, fontConfig);
    }
    ctx.restore();

    applyShachihataTexture(wear);

    if (animate) {
      canvas.classList.remove("is-stamped");
      void canvas.offsetWidth;
      canvas.classList.add("is-stamped");
    }
  };

  const copyStampToClipboard = async () => {
    if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
      showMessage(statusMessage, "コピーに対応していないブラウザです。「透過PNGで保存」を使ってください。", true);
      return;
    }

    try {
      const pngBlobPromise = new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("PNG生成に失敗しました"));
        }, "image/png");
      });

      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": pngBlobPromise })
      ]);

      renderStamp(true);
      showMessage(statusMessage, "スタンプをコピーしました！そのまま貼り付けられます。");
    } catch (err) {
      console.error(err);
      showMessage(statusMessage, "コピーできませんでした。「透過PNGで保存」を使ってください。", true);
    }
  };

  const updatePanelVisibility = () => {
    const isDate = getStampType() === "date";
    dateSettings.classList.toggle("is-hidden", !isDate);
    squareSettings.classList.toggle("is-hidden", isDate);
    renderStamp(true);
  };

  // ===== イベント登録 =====
  showPassCheck.addEventListener("change", () => {
    passphraseInput.type = showPassCheck.checked ? "text" : "password";
  });

  unlockForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawPass = passphraseInput.value.trim();
    if (!rawPass) return;

    try {
      const hash = await hashPassphrase(rawPass);
      const matchedRole = findRoleByHash(hash);

      if (matchedRole) {
        saveAuthHash(hash);
        activateRole(matchedRole);
      } else {
        showMessage(lockMessage, "合言葉が違います。もう一度確認してください。", true, false);
      }
    } catch (err) {
      if (err.message === "SECURE_CONTEXT_REQUIRED") {
        showMessage(lockMessage, "この環境ではロック解除ができません。公開ページから開いてください。", true, false);
      } else {
        showMessage(lockMessage, "認証処理でエラーが発生しました。", true, false);
      }
    }
  });

  lockBtn.addEventListener("click", lockApp);

  // 合言葉の登録用コード作成フォーム
  hashForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawPass = rawPassInput.value.trim();
    if (!rawPass) return;

    try {
      const hash = await hashPassphrase(rawPass);
      hashOutput.value = hash;
      showMessage(hashMessage, "コードを生成しました！下のボタンでコピーして管理者に送ってください。");
    } catch (err) {
      if (err.message === "SECURE_CONTEXT_REQUIRED") {
        showMessage(hashMessage, "この環境ではコード生成ができません。公開ページから開いてください。", true, false);
      } else {
        showMessage(hashMessage, "コードの生成に失敗しました。", true, false);
      }
    }
  });

  copyHashBtn.addEventListener("click", async () => {
    if (!hashOutput.value) {
      showMessage(hashMessage, "先にコードを生成してください。", true);
      return;
    }
    try {
      await navigator.clipboard.writeText(hashOutput.value);
      showMessage(hashMessage, "コードをコピーしました！そのまま管理者に送ってください。");
    } catch (err) {
      hashOutput.select();
      showMessage(hashMessage, "選択状態にしたので手動でコピーしてください。", false);
    }
  });

  backToNormalBtn.addEventListener("click", () => {
    window.location.href = window.location.pathname;
  });

  // モーダル開閉イベント
  infoBtn.addEventListener("click", openInfoModal);
  closeInfoModalBtn.addEventListener("click", closeInfoModal);
  closeInfoFooterBtn.addEventListener("click", closeInfoModal);
  infoModal.addEventListener("click", (e) => {
    if (e.target === infoModal) closeInfoModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !infoModal.classList.contains("is-hidden")) {
      closeInfoModal();
    }
  });

  typeRadios.forEach((radio) => {
    radio.addEventListener("change", updatePanelVisibility);
  });

  [
    topTextInput,
    stampDateInput,
    bottomTextInput,
    col1Input,
    col2Input,
    col3Input,
    colorSelect,
    fontSelect
  ].forEach((el) => {
    el.addEventListener("input", () => renderStamp(false));
    el.addEventListener("change", () => renderStamp(false));
  });

  wearRange.addEventListener("input", () => {
    wearValue.textContent = `${wearRange.value}%`;
    renderStamp(false);
  });

  canvasCopyTrigger.addEventListener("click", copyStampToClipboard);

  downloadBtn.addEventListener("click", () => {
    const type = getStampType();
    const roleId = currentRole ? currentRole.id : "uwa";
    const datePart = stampDateInput.value ? stampDateInput.value.replaceAll("-", "") : "stamp";
    const fileName = type === "date"
      ? `uwa_${roleId}_date_${datePart}.png`
      : `uwa_${roleId}_square.png`;

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = fileName;
    link.click();
    showMessage(statusMessage, "透過PNGを保存しました！");
  });

  // ===== 初期化処理 =====
  setToday();

  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");
  if (mode === "hash" || mode === "code") {
    lockSection.classList.add("is-hidden");
    appMain.classList.add("is-hidden");
    hashToolSection.classList.remove("is-hidden");
  } else {
    const savedHash = loadAuthHash();
    const savedRole = findRoleByHash(savedHash);
    if (savedRole) {
      activateRole(savedRole);
    } else if (savedHash) {
      clearAuthHash();
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (currentRole) renderStamp(false);
    });
  }
});
