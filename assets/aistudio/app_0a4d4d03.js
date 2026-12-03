// Interactive Quiz Logic, Randomization, Auto-Grading, PDF Export & Google Drive Submission

(function () {
  const cfg = window.QUIZ_CONFIG;
  const bank = window.QUIZ_BANK;

  const state = {
    attemptId: 'ME-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    partA: {
      slots: [], // 5 expected panels
      trayPanels: [], // 8 shuffled panels
      placed: {}, // slotNumber (1..5) -> panel object
      selectedTrayPanelId: null
    },
    partB: {
      questions: [], // 2 randomly chosen questions
      answers: {} // questionId -> emotion string
    },
    partC: {
      questions: [], // 3 randomly chosen questions
      answers: {}, // questionId -> adverb string
      rotations: {} // questionId -> current wheel rotation deg
    },
    isLocked: false,
    isSubmitting: false
  };

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickRandom(arr, count) {
    return shuffle(arr).slice(0, count);
  }

  function getActiveScriptUrl() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('script');
    if (fromQuery && fromQuery.trim()) return fromQuery.trim();

    const fromStorage = localStorage.getItem(cfg.SCRIPT_URL_STORAGE_KEY);
    if (fromStorage && fromStorage.trim()) return fromStorage.trim();

    return (cfg.APPS_SCRIPT_URL || '').trim();
  }

  function initQuizData() {
    // Part A: 1 random Panel-1 starter + 1 random 4-panel branch
    const p1 = pickRandom(bank.partA.panel1Options, 1)[0];
    const branch = pickRandom(bank.partA.branches, 1)[0];

    const targetPanels = [
      { slot: 1, ...p1 },
      ...branch.panels
    ];
    state.partA.slots = targetPanels;

    // Build 3 distinct distractors from other Panel-1 options & other branches
    const otherP1 = bank.partA.panel1Options
      .filter((o) => o.id !== p1.id)
      .map((o) => ({ slot: 1, ...o }));

    const otherBranchPanels = bank.partA.branches
      .filter((b) => b.id !== branch.id)
      .flatMap((b) => b.panels)
      .filter((p) => p.slot === 2 || p.slot === 4); // visually distinct character/action distractors

    const distractors = pickRandom([...otherP1, ...otherBranchPanels], 3);
    state.partA.trayPanels = shuffle([...targetPanels, ...distractors]);
    state.partA.placed = {};
    state.partA.selectedTrayPanelId = null;

    // Part B: 2 random emotion questions in random order
    state.partB.questions = pickRandom(bank.partB.questions, 2);
    state.partB.answers = {};
    state.partB.questions.forEach((q) => {
      // Pick an initial face (randomized so students must actively choose)
      const others = bank.partB.emotions.filter((e) => e !== q.correctEmotion);
      state.partB.answers[q.id] = pickRandom(others, 1)[0];
    });

    // Part C: 3 random adverb questions in random order (making 5 + 2 + 3 = 10 marks)
    state.partC.questions = pickRandom(bank.partC.questions, 3);
    state.partC.answers = {};
    state.partC.rotations = {};
    state.partC.questions.forEach((q) => {
      state.partC.answers[q.id] = '';
      state.partC.rotations[q.id] = 0;
    });
  }

  // ---------------- PART A RENDER & INTERACTIONS ----------------
  function renderPartA() {
    const slotsGrid = document.getElementById('comicSlotsGrid');
    const trayEl = document.getElementById('comicTray');
    slotsGrid.innerHTML = '';
    trayEl.innerHTML = '';

    const placedIds = new Set(Object.values(state.partA.placed).map((p) => p.id));

    state.partA.slots.forEach((slotObj) => {
      const card = document.createElement('div');
      card.className = 'comic-slot-card';

      const header = document.createElement('div');
      header.className = 'comic-slot-number';
      header.innerHTML = `<span>Panel ${slotObj.slot}</span><span>1 pt</span>`;

      const dropzone = document.createElement('div');
      dropzone.className = 'slot-dropzone';
      dropzone.dataset.slot = String(slotObj.slot);

      if (state.partA.selectedTrayPanelId && !state.isLocked) {
        dropzone.classList.add('ready-target');
      }

      const placedPanel = state.partA.placed[slotObj.slot];
      if (placedPanel) {
        const tile = createComicTile(placedPanel, true, slotObj.slot);
        dropzone.appendChild(tile);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'slot-placeholder';
        placeholder.textContent = state.partA.selectedTrayPanelId
          ? 'Tap here to place!'
          : 'Drag panel here';
        dropzone.appendChild(placeholder);
      }

      dropzone.addEventListener('dragover', (e) => {
        if (state.isLocked) return;
        e.preventDefault();
        dropzone.classList.add('drag-over');
      });
      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('drag-over');
      });
      dropzone.addEventListener('drop', (e) => {
        if (state.isLocked) return;
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        const panelId = e.dataTransfer.getData('text/plain');
        if (panelId) placePanelInSlot(panelId, slotObj.slot);
      });
      dropzone.addEventListener('click', () => {
        if (state.isLocked) return;
        if (state.partA.selectedTrayPanelId) {
          placePanelInSlot(state.partA.selectedTrayPanelId, slotObj.slot);
        }
      });

      const caption = document.createElement('div');
      caption.className = 'slot-caption';
      caption.textContent = slotObj.sentence;

      card.append(header, dropzone, caption);
      slotsGrid.appendChild(card);
    });

    // Tray panels (only those not currently placed)
    state.partA.trayPanels.forEach((panel) => {
      if (placedIds.has(panel.id)) return;
      const tile = createComicTile(panel, false, null);
      trayEl.appendChild(tile);
    });
  }

  function createComicTile(panel, isPlaced, slotNum) {
    const tile = document.createElement('div');
    tile.className = 'comic-tile' + (isPlaced ? ' placed-in-slot' : '');
    if (!isPlaced && state.partA.selectedTrayPanelId === panel.id) {
      tile.classList.add('selected');
    }
    tile.draggable = !state.isLocked;
    tile.setAttribute('aria-label', panel.label);

    const img = document.createElement('img');
    img.src = `assets/part_a_${panel.artId}.png`;
    img.alt = panel.label;
    img.draggable = false;
    img.onerror = () => {
      img.remove();
      tile.insertAdjacentHTML('afterbegin', window.SVG_ART.renderComicPanel(panel.artId));
    };
    tile.appendChild(img);

    tile.addEventListener('dragstart', (e) => {
      if (state.isLocked) {
        e.preventDefault();
        return;
      }
      e.dataTransfer.setData('text/plain', panel.id);
      state.partA.selectedTrayPanelId = panel.id;
    });

    if (!isPlaced) {
      tile.addEventListener('click', (e) => {
        if (state.isLocked) return;
        e.stopPropagation();
        state.partA.selectedTrayPanelId =
          state.partA.selectedTrayPanelId === panel.id ? null : panel.id;
        renderPartA();
      });
    } else if (!state.isLocked) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-panel-badge';
      removeBtn.title = 'Return panel to tray';
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        delete state.partA.placed[slotNum];
        renderPartA();
      });
      tile.appendChild(removeBtn);
    }

    return tile;
  }

  function placePanelInSlot(panelId, targetSlot) {
    const panel = state.partA.trayPanels.find((p) => p.id === panelId);
    if (!panel) return;

    // Remove from any previous slot
    Object.keys(state.partA.placed).forEach((s) => {
      if (state.partA.placed[s] && state.partA.placed[s].id === panelId) {
        delete state.partA.placed[s];
      }
    });

    state.partA.placed[targetSlot] = panel;
    state.partA.selectedTrayPanelId = null;
    renderPartA();
  }

  // ---------------- PART B RENDER & INTERACTIONS ----------------
  function renderPartB() {
    const grid = document.getElementById('partBGrid');
    grid.innerHTML = '';
    const emotions = bank.partB.emotions;

    state.partB.questions.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'emotion-card';

      const tag = document.createElement('div');
      tag.className = 'question-num-tag';
      tag.textContent = `Question ${idx + 1} · 1 Mark`;

      const stageRow = document.createElement('div');
      stageRow.className = 'face-carousel-stage';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'carousel-arrow-btn';
      prevBtn.setAttribute('aria-label', 'Previous face');
      prevBtn.textContent = '‹';
      prevBtn.disabled = state.isLocked;
      prevBtn.addEventListener('click', () => cycleEmotion(q.id, -1));

      const faceStage = document.createElement('div');
      faceStage.className = 'mr-emoji-stage';
      const currentEmotion = state.partB.answers[q.id];
      faceStage.innerHTML = window.SVG_ART.renderPartBCharacter(currentEmotion);

      // Swipe support (pointerdown -> pointerup)
      let startX = null;
      faceStage.addEventListener('pointerdown', (e) => {
        if (state.isLocked) return;
        startX = e.clientX;
      });
      faceStage.addEventListener('pointerup', (e) => {
        if (state.isLocked || startX === null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 26) {
          cycleEmotion(q.id, dx < 0 ? 1 : -1);
        }
      });

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'carousel-arrow-btn';
      nextBtn.setAttribute('aria-label', 'Next face');
      nextBtn.textContent = '›';
      nextBtn.disabled = state.isLocked;
      nextBtn.addEventListener('click', () => cycleEmotion(q.id, 1));

      stageRow.append(prevBtn, faceStage, nextBtn);

      const dots = document.createElement('div');
      dots.className = 'carousel-dots';
      emotions.forEach((em) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot' + (em === currentEmotion ? ' active' : '');
        dot.setAttribute('aria-label', `Select face ${em}`);
        dot.disabled = state.isLocked;
        dot.addEventListener('click', () => {
          state.partB.answers[q.id] = em;
          renderPartB();
        });
        dots.appendChild(dot);
      });

      const hint = document.createElement('div');
      hint.className = 'swipe-hint';
      hint.textContent = 'Swipe left/right or tap arrows to change Mr. Emoji’s face';

      const bubble = document.createElement('div');
      bubble.className = 'speech-bubble';
      bubble.textContent = q.speech;

      card.append(tag, stageRow, dots, hint, bubble);
      grid.appendChild(card);
    });
  }

  function cycleEmotion(questionId, delta) {
    if (state.isLocked) return;
    const emotions = bank.partB.emotions;
    const current = state.partB.answers[questionId];
    const idx = emotions.indexOf(current);
    const nextIdx = (idx + delta + emotions.length) % emotions.length;
    state.partB.answers[questionId] = emotions[nextIdx];
    renderPartB();
  }

  // ---------------- PART C RENDER & ADVERB WHEEL ----------------
  function renderPartC() {
    const list = document.getElementById('partCList');
    list.innerHTML = '';
    const adverbs = bank.partC.adverbs;

    state.partC.questions.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'adverb-question-card';

      // Image frame with graceful 1920s SVG fallback
      const frame = document.createElement('div');
      frame.className = 'adverb-scene-frame';
      const img = document.createElement('img');
      img.src = q.image;
      img.alt = q.alt;
      img.onerror = () => {
        frame.innerHTML = window.SVG_ART.renderPartCFallback(q.id);
      };
      frame.appendChild(img);

      // Sentence + Quick pills
      const sentenceBox = document.createElement('div');
      sentenceBox.className = 'adverb-sentence-box';

      const tag = document.createElement('div');
      tag.className = 'question-num-tag';
      tag.textContent = `Question ${idx + 1} · 1 Mark`;

      const selectedAdverb = state.partC.answers[q.id];
      const p = document.createElement('p');
      p.className = 'adverb-sentence-text';
      p.innerHTML = `
        ${q.beforeBlank}
        <span class="adverb-blank ${selectedAdverb ? '' : 'empty'}">${selectedAdverb || '_______'}</span>
        ${q.afterBlank}
      `;

      const pillsRow = document.createElement('div');
      pillsRow.className = 'wheel-quick-pills';
      adverbs.forEach((adv, advIdx) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'adverb-mini-pill' + (selectedAdverb === adv ? ' active' : '');
        pill.textContent = adv;
        pill.disabled = state.isLocked;
        pill.addEventListener('click', () => selectAdverbOnWheel(q.id, advIdx));
        pillsRow.appendChild(pill);
      });

      sentenceBox.append(tag, p, pillsRow);

      // Interactive 1920s Brass Adverb Wheel
      const wheelWrap = document.createElement('div');
      wheelWrap.className = 'wheel-wrapper';

      const wheelStage = document.createElement('div');
      wheelStage.className = 'wheel-stage';

      const pointer = document.createElement('div');
      pointer.className = 'wheel-pointer';

      const wheelSvg = buildAdverbWheelSvg(q.id, adverbs, selectedAdverb);
      wheelSvg.style.transform = `rotate(${state.partC.rotations[q.id] || 0}deg)`;

      wheelStage.append(pointer, wheelSvg);

      const controls = document.createElement('div');
      controls.className = 'wheel-controls-row';

      const turnLeftBtn = document.createElement('button');
      turnLeftBtn.type = 'button';
      turnLeftBtn.className = 'secondary-mini-btn';
      turnLeftBtn.textContent = '↺ Turn';
      turnLeftBtn.disabled = state.isLocked;
      turnLeftBtn.addEventListener('click', () => stepAdverbWheel(q.id, -1));

      const spinBtn = document.createElement('button');
      spinBtn.type = 'button';
      spinBtn.className = 'secondary-mini-btn';
      spinBtn.textContent = '✦ Spin';
      spinBtn.disabled = state.isLocked;
      spinBtn.addEventListener('click', () => spinAdverbWheel(q.id));

      const turnRightBtn = document.createElement('button');
      turnRightBtn.type = 'button';
      turnRightBtn.className = 'secondary-mini-btn';
      turnRightBtn.textContent = 'Turn ↻';
      turnRightBtn.disabled = state.isLocked;
      turnRightBtn.addEventListener('click', () => stepAdverbWheel(q.id, 1));

      controls.append(turnLeftBtn, spinBtn, turnRightBtn);
      wheelWrap.append(wheelStage, controls);

      card.append(frame, sentenceBox, wheelWrap);
      list.appendChild(card);
    });
  }

  function buildAdverbWheelSvg(questionId, adverbs, selectedAdverb) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 220 220');
    svg.setAttribute('class', 'wheel-svg');

    const cx = 110;
    const cy = 110;
    const r = 98;
    const n = adverbs.length;
    const sliceDeg = 360 / n;
    const colors = ['#f3e8cf', '#d5e2df', '#ebd18d', '#e8d0c9', '#dfe5cf'];

    adverbs.forEach((adv, i) => {
      // Wedge i is centered at angle i * sliceDeg (0 deg = top 12 o'clock)
      const startAngleDeg = i * sliceDeg - sliceDeg / 2 - 90;
      const endAngleDeg = startAngleDeg + sliceDeg;
      const startRad = (startAngleDeg * Math.PI) / 180;
      const endRad = (endAngleDeg * Math.PI) / 180;

      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);

      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute(
        'd',
        `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`
      );
      path.setAttribute('fill', selectedAdverb === adv ? '#2e5d5e' : colors[i % colors.length]);
      path.setAttribute('stroke', '#231a14');
      path.setAttribute('stroke-width', '2.4');
      path.setAttribute('class', 'wheel-wedge');

      path.addEventListener('click', () => {
        if (!state.isLocked) selectAdverbOnWheel(questionId, i);
      });

      const labelAngleDeg = i * sliceDeg;
      const labelRad = ((labelAngleDeg - 90) * Math.PI) / 180;
      const tx = cx + 62 * Math.cos(labelRad);
      const ty = cy + 62 * Math.sin(labelRad);

      const text = document.createElementNS(svgNS, 'text');
      text.setAttribute('x', tx);
      text.setAttribute('y', ty);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('transform', `rotate(${labelAngleDeg}, ${tx}, ${ty})`);
      text.setAttribute('font-family', 'Playfair Display, Georgia, serif');
      text.setAttribute('font-size', '13');
      text.setAttribute('font-weight', '700');
      text.setAttribute('fill', selectedAdverb === adv ? '#fffaf0' : '#231a14');
      text.setAttribute('pointer-events', 'none');
      text.textContent = adv;

      svg.append(path, text);
    });

    // Brass center hub
    const outerRim = document.createElementNS(svgNS, 'circle');
    outerRim.setAttribute('cx', cx);
    outerRim.setAttribute('cy', cy);
    outerRim.setAttribute('r', r);
    outerRim.setAttribute('fill', 'none');
    outerRim.setAttribute('stroke', '#231a14');
    outerRim.setAttribute('stroke-width', '4');

    const hub = document.createElementNS(svgNS, 'circle');
    hub.setAttribute('cx', cx);
    hub.setAttribute('cy', cy);
    hub.setAttribute('r', '20');
    hub.setAttribute('fill', '#c49234');
    hub.setAttribute('stroke', '#231a14');
    hub.setAttribute('stroke-width', '3');

    const hubDot = document.createElementNS(svgNS, 'circle');
    hubDot.setAttribute('cx', cx);
    hubDot.setAttribute('cy', cy);
    hubDot.setAttribute('r', '6');
    hubDot.setAttribute('fill', '#faf4e6');

    svg.append(outerRim, hub, hubDot);
    return svg;
  }

  function selectAdverbOnWheel(questionId, targetIdx, extraTurns = 0) {
    if (state.isLocked) return;
    const adverbs = bank.partC.adverbs;
    const sliceDeg = 360 / adverbs.length;
    const targetMod = ((-targetIdx * sliceDeg) % 360 + 360) % 360;
    const currentRot = state.partC.rotations[questionId] || 0;
    const currentMod = ((currentRot % 360) + 360) % 360;
    let delta = targetMod - currentMod;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    state.partC.rotations[questionId] = currentRot + delta + extraTurns * 360;
    state.partC.answers[questionId] = adverbs[targetIdx];
    renderPartC();
  }

  function stepAdverbWheel(questionId, step) {
    const adverbs = bank.partC.adverbs;
    const current = state.partC.answers[questionId];
    const currentIdx = adverbs.indexOf(current);
    const nextIdx =
      currentIdx === -1
        ? step > 0
          ? 0
          : adverbs.length - 1
        : (currentIdx + step + adverbs.length) % adverbs.length;
    selectAdverbOnWheel(questionId, nextIdx);
  }

  function spinAdverbWheel(questionId) {
    const adverbs = bank.partC.adverbs;
    const randomIdx = Math.floor(Math.random() * adverbs.length);
    selectAdverbOnWheel(questionId, randomIdx, 1);
  }

  // ---------------- GRADING ----------------
  function gradeQuiz() {
    const studentName = (document.getElementById('studentName').value || '').trim() || 'Unnamed Student';
    const studentClass = (document.getElementById('studentClass').value || '').trim() || '—';

    let partAScore = 0;
    const partADetails = state.partA.slots.map((slotObj) => {
      const placed = state.partA.placed[slotObj.slot];
      const isCorrect = Boolean(placed && placed.artId === slotObj.artId);
      if (isCorrect) partAScore += 1;
      return {
        slot: slotObj.slot,
        sentence: slotObj.sentence,
        chosen: placed ? placed.label : '(No panel placed)',
        expected: slotObj.label,
        isCorrect
      };
    });

    let partBScore = 0;
    const partBDetails = state.partB.questions.map((q, idx) => {
      const chosen = state.partB.answers[q.id] || '(None)';
      const isCorrect = chosen === q.correctEmotion;
      if (isCorrect) partBScore += 1;
      return {
        num: idx + 1,
        speech: q.speech,
        chosen,
        expected: q.correctEmotion,
        isCorrect
      };
    });

    let partCScore = 0;
    const partCDetails = state.partC.questions.map((q, idx) => {
      const chosen = state.partC.answers[q.id] || '(Blank)';
      const isCorrect = chosen === q.correctAdverb;
      if (isCorrect) partCScore += 1;
      return {
        num: idx + 1,
        sentence: `${q.beforeBlank} [ ${chosen} ] ${q.afterBlank}`,
        chosen,
        expected: q.correctAdverb,
        isCorrect
      };
    });

    const total = partAScore + partBScore + partCScore;

    return {
      studentName,
      studentClass,
      attemptId: state.attemptId,
      submittedAt: new Date().toLocaleString(),
      total,
      maxTotal: 10,
      partAScore,
      partBScore,
      partCScore,
      partADetails,
      partBDetails,
      partCDetails
    };
  }

  // ---------------- PDF EXPORT (jsPDF) ----------------
  function buildGradedPdf(report) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error('PDF library (jsPDF) did not load. Please check internet connection.');
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    let y = 44;

    const ensureSpace = (needed = 40) => {
      if (y + needed > 790) {
        doc.addPage();
        y = 44;
      }
    };

    // Title Banner
    doc.setFillColor(243, 232, 207);
    doc.setDrawColor(35, 26, 20);
    doc.setLineWidth(1.5);
    doc.rect(36, 28, pageW - 72, 66, 'FD');

    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(35, 26, 20);
    doc.text("Mr. Emoji's 1920s Storybook Quiz — Graded Report", 50, 54);

    doc.setFont('times', 'normal');
    doc.setFontSize(11);
    doc.text(`Student: ${report.studentName}   |   Class: ${report.studentClass}`, 50, 74);
    doc.text(`Attempt: ${report.attemptId}   |   Date: ${report.submittedAt}`, 50, 88);

    y = 114;

    // Score Summary Box
    doc.setFillColor(46, 93, 94);
    doc.rect(36, y, pageW - 72, 34, 'F');
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 250, 240);
    doc.text(
      `TOTAL SCORE: ${report.total} / ${report.maxTotal}   (Part A: ${report.partAScore}/5  |  Part B: ${report.partBScore}/2  |  Part C: ${report.partCScore}/3)`,
      50,
      y + 22
    );

    y += 54;
    doc.setTextColor(35, 26, 20);

    // Part A
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text(`Part A — The Comic Strip Story (${report.partAScore} / 5)`, 40, y);
    y += 18;
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);

    report.partADetails.forEach((item) => {
      ensureSpace(44);
      const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
      doc.setFont('times', 'bold');
      doc.text(`${status} Panel ${item.slot}: ${item.sentence}`, 44, y, { maxWidth: pageW - 88 });
      y += 14;
      doc.setFont('times', 'normal');
      doc.text(`Chosen: ${item.chosen}  |  Expected: ${item.expected}`, 56, y, { maxWidth: pageW - 100 });
      y += 18;
    });

    y += 8;
    ensureSpace(50);

    // Part B
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text(`Part B — Read Mr. Emoji's Face (${report.partBScore} / 2)`, 40, y);
    y += 18;
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);

    report.partBDetails.forEach((item) => {
      ensureSpace(40);
      const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
      doc.setFont('times', 'bold');
      doc.text(`${status} Q${item.num}: ${item.speech}`, 44, y, { maxWidth: pageW - 88 });
      y += 14;
      doc.setFont('times', 'normal');
      doc.text(`Chosen Face: ${item.chosen}  |  Expected: ${item.expected}`, 56, y);
      y += 18;
    });

    y += 8;
    ensureSpace(50);

    // Part C
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text(`Part C — The Grand Adverb Wheel (${report.partCScore} / 3)`, 40, y);
    y += 18;
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);

    report.partCDetails.forEach((item) => {
      ensureSpace(40);
      const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
      doc.setFont('times', 'bold');
      doc.text(`${status} Q${item.num}: ${item.sentence}`, 44, y, { maxWidth: pageW - 88 });
      y += 14;
      doc.setFont('times', 'normal');
      doc.text(`Chosen Adverb: ${item.chosen}  |  Expected: ${item.expected}`, 56, y);
      y += 18;
    });

    const safeName = report.studentName.replace(/[^a-z0-9_-]+/gi, '_').replace(/^_+|_+$/g, '') || 'Student';
    const filename = `Mr_Emoji_Quiz_${safeName}_${report.total}_of_10.pdf`;
    const dataUri = doc.output('datauristring');
    const pdfBase64 = dataUri.split(',')[1];

    return { doc, filename, pdfBase64 };
  }

  // ---------------- SUBMISSION & LOCKING ----------------
  function applyLockState() {
    const raw = localStorage.getItem(cfg.LOCK_STORAGE_KEY);
    state.isLocked = Boolean(raw);

    const lockBanner = document.getElementById('lockBanner');
    const finishBtn = document.getElementById('finishBtn');
    const finishLabel = document.getElementById('finishBtnLabel');
    const clearBtn = document.getElementById('clearPartABtn');
    const nameInput = document.getElementById('studentName');
    const classInput = document.getElementById('studentClass');

    if (state.isLocked) {
      lockBanner.classList.remove('hidden');
      try {
        const info = JSON.parse(raw);
        document.getElementById('lockBannerDetail').textContent =
          `Submitted by ${info.studentName || 'student'} (${info.score ?? '?'}/10) on ${info.submittedAt || 'this device'}. Ask your teacher to use the Key icon to unlock.`;
      } catch (_) {}
      finishBtn.disabled = true;
      finishLabel.textContent = 'Submitted & Locked';
      clearBtn.disabled = true;
      nameInput.disabled = true;
      classInput.disabled = true;
    } else {
      lockBanner.classList.add('hidden');
      finishBtn.disabled = false;
      finishLabel.textContent = 'Finished!';
      clearBtn.disabled = false;
      nameInput.disabled = false;
      classInput.disabled = false;
    }
  }

  async function handleFinishClick() {
    if (state.isLocked || state.isSubmitting) return;

    const studentNameVal = (document.getElementById('studentName').value || '').trim();
    if (!studentNameVal) {
      showSubmissionResult('warning', 'Please type your <strong>Student Name</strong> at the top before clicking Finished!');
      document.getElementById('studentName').focus();
      return;
    }

    state.isSubmitting = true;
    const finishBtn = document.getElementById('finishBtn');
    const finishLabel = document.getElementById('finishBtnLabel');
    finishBtn.disabled = true;
    finishLabel.textContent = 'Sending to Google Drive...';

    try {
      const report = gradeQuiz();
      const { doc, filename, pdfBase64 } = buildGradedPdf(report);
      const scriptUrl = getActiveScriptUrl();

      if (!scriptUrl) {
        doc.save(filename);
        showSubmissionResult(
          'warning',
          `<strong>Graded Score: ${report.total} / 10</strong><br>` +
            `Part A: ${report.partAScore}/5 · Part B: ${report.partBScore}/2 · Part C: ${report.partCScore}/3<br><br>` +
            `No Google Apps Script Web App URL is configured yet, so your graded PDF (<code>${filename}</code>) was downloaded locally instead. ` +
            `Teachers: click the <strong>Teacher Key</strong> icon (password: <code>patpat</code>) to paste your Apps Script <code>/exec</code> URL.`
        );
        finishBtn.disabled = false;
        finishLabel.textContent = 'Finished!';
        state.isSubmitting = false;
        return;
      }

      // Send as text/plain so Google Apps Script doPost receives e.postData.contents without CORS preflight
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ pdfBase64, filename }),
        redirect: 'follow'
      });

      const text = await response.text();
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch (_) {}

      if (!response.ok || (parsed && parsed.status === 'error')) {
        throw new Error((parsed && parsed.message) || `HTTP ${response.status}`);
      }

      // Lock quiz so it cannot be sent twice
      localStorage.setItem(
        cfg.LOCK_STORAGE_KEY,
        JSON.stringify({
          studentName: report.studentName,
          score: report.total,
          submittedAt: report.submittedAt,
          fileId: parsed && parsed.fileId ? parsed.fileId : null
        })
      );

      applyLockState();
      renderPartA();
      renderPartB();
      renderPartC();

      showSubmissionResult(
        'success',
        `<strong>🎉 Well done, ${escapeHtml(report.studentName)}! Your quiz has been sent to Google Drive.</strong><br>` +
          `Final Score: <strong>${report.total} / 10</strong> (Part A: ${report.partAScore}/5, Part B: ${report.partBScore}/2, Part C: ${report.partCScore}/3)`
      );
    } catch (err) {
      showSubmissionResult(
        'error',
        `<strong>Could not send to Google Drive:</strong> ${escapeHtml(err.message || String(err))}<br>` +
          `Please check your internet connection or ask your teacher to verify the Apps Script URL in the Teacher Key menu.`
      );
      finishBtn.disabled = false;
      finishLabel.textContent = 'Finished!';
    } finally {
      state.isSubmitting = false;
    }
  }

  function showSubmissionResult(kind, html) {
    const el = document.getElementById('submissionResult');
    el.className = `submission-result ${kind}`;
    el.innerHTML = html;
    el.classList.remove('hidden');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------------- TEACHER KEY MODAL ----------------
  function setupTeacherModal() {
    const modal = document.getElementById('teacherModal');
    const openBtn = document.getElementById('teacherKeyBtn');
    const closeBtn = document.getElementById('closeTeacherModalBtn');
    const authView = document.getElementById('teacherAuthView');
    const unlockedView = document.getElementById('teacherUnlockedView');
    const pwInput = document.getElementById('teacherPasswordInput');
    const authErr = document.getElementById('teacherAuthError');
    const authSubmitBtn = document.getElementById('teacherAuthSubmitBtn');
    const unlockResendBtn = document.getElementById('unlockResendBtn');
    const urlInput = document.getElementById('appsScriptUrlInput');
    const saveUrlBtn = document.getElementById('saveScriptUrlBtn');
    const downloadPreviewBtn = document.getElementById('downloadPdfPreviewBtn');
    const statusEl = document.getElementById('teacherActionStatus');

    const openModal = () => {
      pwInput.value = '';
      authErr.classList.add('hidden');
      statusEl.classList.add('hidden');
      authView.classList.remove('hidden');
      unlockedView.classList.add('hidden');
      urlInput.value = getActiveScriptUrl();
      modal.classList.remove('hidden');
      pwInput.focus();
    };

    const closeModal = () => modal.classList.add('hidden');

    const tryUnlock = () => {
      if (pwInput.value === cfg.TEACHER_PASSWORD) {
        authErr.classList.add('hidden');
        authView.classList.add('hidden');
        unlockedView.classList.remove('hidden');
      } else {
        authErr.classList.remove('hidden');
      }
    };

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    authSubmitBtn.addEventListener('click', tryUnlock);
    pwInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') tryUnlock();
    });

    unlockResendBtn.addEventListener('click', () => {
      localStorage.removeItem(cfg.LOCK_STORAGE_KEY);
      applyLockState();
      renderPartA();
      renderPartB();
      renderPartC();
      statusEl.textContent = '✓ Quiz unlocked! The student can now resend.';
      statusEl.classList.remove('hidden');
    });

    saveUrlBtn.addEventListener('click', () => {
      localStorage.setItem(cfg.SCRIPT_URL_STORAGE_KEY, (urlInput.value || '').trim());
      statusEl.textContent = '✓ Apps Script Web App URL saved in this browser.';
      statusEl.classList.remove('hidden');
    });

    downloadPreviewBtn.addEventListener('click', () => {
      try {
        const report = gradeQuiz();
        const { doc, filename } = buildGradedPdf(report);
        doc.save(filename);
        statusEl.textContent = `✓ Downloaded ${filename} (${report.total}/10).`;
        statusEl.classList.remove('hidden');
      } catch (err) {
        statusEl.textContent = err.message || String(err);
        statusEl.classList.remove('hidden');
      }
    });
  }

  // ---------------- STORY MODAL ----------------
  function setupStoryModal() {
    const modal = document.getElementById('storyModal');
    const openBtn = document.getElementById('readStoryBtn');
    const closeBtn = document.getElementById('closeStoryModalBtn');
    const bodyEl = document.getElementById('storyModalBody');

    if (!modal || !openBtn || !closeBtn || !bodyEl) return;

    bodyEl.innerHTML = '';
    (window.STORY_CHAPTERS || []).forEach((chapter) => {
      const sec = document.createElement('section');
      sec.className = 'story-chapter';
      const h4 = document.createElement('h4');
      h4.textContent = chapter.title;
      sec.appendChild(h4);
      chapter.paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        sec.appendChild(p);
      });
      bodyEl.appendChild(sec);
    });

    openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }

  // ---------------- BOOT ----------------
  document.addEventListener('DOMContentLoaded', () => {
    initQuizData();
    applyLockState();
    renderPartA();
    renderPartB();
    renderPartC();
    setupTeacherModal();
    setupStoryModal();

    document.getElementById('clearPartABtn').addEventListener('click', () => {
      if (state.isLocked) return;
      state.partA.placed = {};
      state.partA.selectedTrayPanelId = null;
      renderPartA();
    });

    document.getElementById('finishBtn').addEventListener('click', handleFinishClick);
  });
})();
