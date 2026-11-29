

// Connect the approved C-operator lessons to observable machine-state changes.
// These values simulate each correctly evaluated C statement; no arbitrary JS evaluation is used.
const HARDWARE_LINKS = [
  'Arithmetic operators model the calculations a processor ALU performs on integer values. Watch the resulting numbers drive factory mechanisms.',
  'Assignment updates stored program state. The factory console shows a value changing after an assignment statement.',
  'Counters are common in machine control loops. Increment and decrement let Chuck update a stored count one step at a time.',
  'Comparison results become 1 (true) or 0 (false) in C. These results can control which branch or factory circuit is activated.',
  'Logical operators combine 0/1 signals like AND, OR, and NOT gates, connecting C conditions to digital logic.'
];
const MACHINE_EFFECTS = {
  a1:['power = 7','Assembly power rises to 7 units.'],
  a2:['gears = 12','Factory completes 12 gears.'],
  a3:['eachBin = 5','Sorting machine allocates five parts to each bin.'],
  b1:['power = 8','Stored power variable increases from 5 to 8.'],
  b2:['packs = 7','Stored coolant inventory decreases to 7.'],
  b3:['bundles = 12','Stored gear count is multiplied to 12.'],
  c1:['charge = 6','Counter advances exactly one step.'],
  c2:['heat = 4','Heat counter decreases exactly one step.'],
  c3:['count = 3; snapshot = 3','Prefix increment updates count before assigning snapshot.'],
  d1:['ready = 1 (TRUE)','Readiness sensor passes its inclusive threshold.'],
  d2:['pass = 1 (TRUE)','Quality scanner confirms an exact match.'],
  d3:['tooHot = 0 (FALSE)','Temperature diagnostic correctly reports not too hot.'],
  e1:['activate = 1 (TRUE)','Reactor receives both required signals.'],
  e2:['active = 1 (TRUE)','Backup relay stays on when at least one input is on.'],
  e3:['safe = 1 (TRUE)','Negating the inactive alarm produces a true safe signal.']
};
const ICONS = {battery:'⚡',gear:'⚙',key:'🗝'};
const ITEM_NAMES = {battery:'Power Cell',gear:'Gear Part',key:'Exit Key'};
const STORAGE_KEY = 'chuck-factory-unlocked-v1';
const PROGRESS_KEY = 'chuck-factory-progress-v2';
const OPERATOR_MEANINGS = {'+':'adds values','-':'subtracts the right value','*':'multiplies values','/':'divides the left value by the right','+=':'adds to the variable and stores the result','-=':'subtracts from the variable and stores the result','*=':'multiplies the variable and stores the result','/=':'divides the variable and stores the result','++':'increases a variable by one','--':'decreases a variable by one','==':'compares values for equality','!=':'compares whether values differ','=':'assigns a value instead of comparing','>':'tests strict greater-than','>=':'tests greater-than or equal-to','<=':'tests less-than or equal-to','&&':'requires both conditions to be true','||':'requires at least one condition to be true','!':'reverses a truth value'};
const canvas = document.querySelector('#factoryCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.querySelector('#overlay');
const modal = document.querySelector('#modal');
const toastEl = document.querySelector('#toast');
const nav = document.querySelector('#levelNav');
const W = 13, H = 9, T = 70;
let levelIndex = 0, collected = new Set(), player = {x:1,y:1,vx:1,vy:1};
let challenge = null, chosen = null, tutorOnline = false, submitting = false;
let lockedByModal = false, unlocked = 1, lastMove = 0, toastTimeout, lastMachineResult = null;
// Keep compatibility with older saves that only recorded the highest unlocked sector.
try { unlocked = Math.max(1, Math.min(LEVELS.length, Number(localStorage.getItem(STORAGE_KEY)) || 1)); } catch {}

let completedLevels = new Set();
let savedItems = {};
let completedItems = {};
let currentLevelId = LEVELS[Math.max(0, unlocked - 1)].id;
let replayLevelId = null;
let savedLayouts = {}; // Persist each level's maze and item positions.

function validItemIds(l, ids) {
  if (!Array.isArray(ids)) return [];
  const allowed = new Set(l.items.map(item => item.id));
  return [...new Set(ids.filter(id => allowed.has(id)))];
}

function restoreProgress() {
  let data = null;
  try { data = JSON.parse(localStorage.getItem(PROGRESS_KEY) || 'null'); }
  catch (error) { console.warn('Invalid saved game; using legacy progress.', error); }

  if (data && typeof data === 'object' && Array.isArray(data.completedLevels)) {
    savedLayouts = data.layouts && typeof data.layouts === 'object' && !Array.isArray(data.layouts)
      ? data.layouts : {};
    completedLevels = new Set(data.completedLevels.filter(id =>
      LEVELS.some(l => l.id === id)
    ));

    for (const l of LEVELS) {
      const key = String(l.id);
      savedItems[key] = validItemIds(l, data.savedItems?.[key]);
      if (completedLevels.has(l.id)) {
        // A completed sector retains its full recovery record even during replay.
        completedItems[key] = validItemIds(l, data.completedItems?.[key]);
        if (!completedItems[key].length) completedItems[key] = l.items.map(item => item.id);
      }
    }

    if (LEVELS.some(l => l.id === data.currentLevelId)) {
      currentLevelId = data.currentLevelId;
    }
    if (LEVELS.some(l => l.id === data.replayLevelId) && completedLevels.has(data.replayLevelId)) {
      replayLevelId = data.replayLevelId;
    }
    const savedUnlocked = Number(data.unlocked);
    if (Number.isInteger(savedUnlocked)) {
      unlocked = Math.max(unlocked, Math.min(LEVELS.length, Math.max(1, savedUnlocked)));
    }
    for (const l of LEVELS) {
      if (completedLevels.has(l.id)) unlocked = Math.max(unlocked, Math.min(LEVELS.length, l.id + 1));
    }
  } else {
    // Prior releases used 'unlocked' as an implicit record of earlier completed levels.
    for (let i = 0; i < unlocked - 1; i++) {
      completedLevels.add(LEVELS[i].id);
      completedItems[LEVELS[i].id] = LEVELS[i].items.map(item => item.id);
    }
  }
  if (!LEVELS.some((l, i) => l.id === currentLevelId && i < unlocked)) {
    currentLevelId = LEVELS[Math.max(0, unlocked - 1)].id;
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({
      unlocked,
      currentLevelId,
      replayLevelId,
      completedLevels: [...completedLevels],
      savedItems,
      completedItems,
      layouts: savedLayouts
    }));
    localStorage.setItem(STORAGE_KEY, String(unlocked));
  } catch (error) { console.warn('Could not save game progress.', error); }
}

restoreProgress();

function esc(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function level(){return LEVELS[levelIndex];}

// Each sector gets a randomized, fully connected maze and uniquely located items.
// Layouts are persisted alongside progress so a page refresh never moves an item.
function shuffleCopy(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function reachableTiles(map) {
  const seen = new Set();
  const queue = [[1, 1]];
  if (map[1]?.[1] !== '.') return seen;
  seen.add('1,1');
  for (let n = 0; n < queue.length; n++) {
    const [x, y] = queue[n];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (map[ny]?.[nx] !== '.' || seen.has(key)) continue;
      seen.add(key);
      queue.push([nx, ny]);
    }
  }
  return seen;
}

function generateMaze(sectorId) {
  const tiles = Array.from({ length: H }, () => Array(W).fill('#'));
  const visited = new Set(['1,1']);
  const stack = [[1, 1]];
  tiles[1][1] = '.';

  // Randomized depth-first maze carving, connecting every odd-numbered cell.
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const neighbors = shuffleCopy([[2, 0], [-2, 0], [0, 2], [0, -2]])
      .map(([dx, dy]) => [x + dx, y + dy, x + dx / 2, y + dy / 2])
      .filter(([nx, ny]) => nx > 0 && nx < W - 1 && ny > 0 && ny < H - 1
        && !visited.has(`${nx},${ny}`));
    if (!neighbors.length) {
      stack.pop();
      continue;
    }
    const [nx, ny, mx, my] = neighbors[0];
    tiles[my][mx] = '.';
    tiles[ny][nx] = '.';
    visited.add(`${nx},${ny}`);
    stack.push([nx, ny]);
  }

  // Optional extra passages make early levels easier and later levels mazier.
  const bridges = [];
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      if (tiles[y][x] !== '#') continue;
      const horizontal = x % 2 === 0 && y % 2 === 1
        && tiles[y][x - 1] === '.' && tiles[y][x + 1] === '.';
      const vertical = y % 2 === 0 && x % 2 === 1
        && tiles[y - 1][x] === '.' && tiles[y + 1][x] === '.';
      if (horizontal || vertical) bridges.push([x, y]);
    }
  }
  const extraPassages = Math.max(4, 9 - sectorId);
  shuffleCopy(bridges).slice(0, extraPassages)
    .forEach(([x, y]) => { tiles[y][x] = '.'; });
  return tiles.map(row => row.join(''));
}

function generateLayout(l) {
  const map = generateMaze(l.id);
  const available = shuffleCopy([...reachableTiles(map)])
    .map(key => key.split(',').map(Number))
    .filter(([x, y]) => !(x === 1 && y === 1) && !(x === 11 && y === 7));
  if (available.length < l.items.length) {
    throw new Error(`Not enough reachable floor tiles for sector ${l.id}`);
  }

  // Try to spread collectibles out; fall back to any unused tile if necessary.
  const selected = [];
  for (let i = 0; i < l.items.length; i++) {
    let index = available.findIndex(([x, y]) => selected.every(([px, py]) =>
      Math.abs(x - px) + Math.abs(y - py) >= 3));
    if (index < 0) index = 0;
    selected.push(available.splice(index, 1)[0]);
  }
  const positions = {};
  l.items.forEach((item, index) => {
    positions[item.id] = { x: selected[index][0], y: selected[index][1] };
  });
  return { map, positions };
}

function validSavedLayout(l, layout) {
  if (!layout || !Array.isArray(layout.map) || layout.map.length !== H ||
      !layout.map.every(row => typeof row === 'string' && row.length === W && /^[#.]+$/.test(row)) ||
      layout.map[1][1] !== '.' || layout.map[7][11] !== '.' ||
      !layout.positions || typeof layout.positions !== 'object') return false;
  for (let x = 0; x < W; x++) {
    if (layout.map[0][x] !== '#' || layout.map[H - 1][x] !== '#') return false;
  }
  for (const row of layout.map) if (row[0] !== '#' || row[W - 1] !== '#') return false;

  const accessible = reachableTiles(layout.map);
  if (!accessible.has('11,7')) return false;
  const occupied = new Set(['1,1', '11,7']);
  for (const item of l.items) {
    const pos = Object.prototype.hasOwnProperty.call(layout.positions, item.id)
      ? layout.positions[item.id] : null;
    if (!pos || !Number.isInteger(pos.x) || !Number.isInteger(pos.y)) return false;
    const key = `${pos.x},${pos.y}`;
    if (!accessible.has(key) || occupied.has(key)) return false;
    occupied.add(key);
  }
  return true;
}

function ensureLevelLayout(l, fresh = false) {
  const existing = savedLayouts[l.id];
  let layout = !fresh && validSavedLayout(l, existing) ? existing : null;
  if (!layout) {
    // A replay intentionally rolls a new maze, without changing completed history.
    for (let attempt = 0; attempt < 8; attempt++) {
      layout = generateLayout(l);
      if (JSON.stringify(layout) !== JSON.stringify(existing)) break;
    }
    savedLayouts[l.id] = layout;
  }
  l.map = [...layout.map];
  l.items = l.items.map(item => ({
    ...item,
    x: layout.positions[item.id].x,
    y: layout.positions[item.id].y
  }));
}
// Collectible requirements are defined by each level, not a hardcoded number.
function requiredItems(){return level().items.length;}
function allItemsCollected(){return collected.size >= requiredItems();}
function totalChallenges(){return LEVELS.reduce((total,l)=>total+l.items.length,0);}
function itemCountLabel(count){return `${count} item${count===1?'':'s'}`;}
function show(html){modal.innerHTML=html;overlay.hidden=false;lockedByModal=true;}
function hide(){overlay.hidden=true;lockedByModal=false;modal.innerHTML='';}
function toast(message){toastEl.textContent=message;toastEl.classList.add('visible');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>toastEl.classList.remove('visible'),2500);}
function pad(n){return String(n).padStart(2,'0');}
function updateNav() {
  nav.innerHTML = LEVELS.map((l, i) => {
    const complete = completedLevels.has(l.id);
    const locked = i + 1 > unlocked;
    return `<button type="button" class="level-link ${i === levelIndex ? 'active' : ''} ${complete ? 'complete' : ''}"
      data-level="${i}" ${locked ? 'disabled title="Finish the previous level to unlock"' : ''}>
      <span class="level-num">${complete ? '✓' : pad(l.id)}</span>
      <span class="level-info"><strong>${esc(l.label)}</strong><small>${esc(l.short)}</small></span>
      ${locked ? '<span class="level-lock">⌁</span>' : ''}
    </button>`;
  }).join('');
  nav.querySelectorAll('[data-level]').forEach(button =>
    button.addEventListener('click', () => beginLevel(Number(button.dataset.level)))
  );
}
function buildGroupedItemChecklist(items) {
  const groups = new Map();

  for (const item of items) {
    if (!groups.has(item.type)) {
      groups.set(item.type, {
        collected: 0,
        total: 0
      });
    }

    const group = groups.get(item.type);
    group.total++;

    if (collected.has(item.id)) {
      group.collected++;
    }
  }

  return [...groups.entries()].map(([type, counts]) => `
    <div class="check-item ${counts.collected === counts.total ? 'done' : ''}">
      <span class="item-icon">${ICONS[type] || '◆'}</span>
      <strong>${esc(ITEM_NAMES[type] || type)}</strong>
      <span class="check-state">
        ${counts.collected}/${counts.total}
      </span>
    </div>
  `).join('');
}

function updateUI() {
  const l = level();

  // Level information
  document.querySelector('#crumbLevel').textContent =
    'SECTOR ' + pad(l.id);

  document.querySelector('#chapter').textContent =
    `MODULE ${pad(l.id)} — ${l.short}`;

  document.querySelector('#levelHeading').textContent = l.label;
  document.querySelector('#levelDesc').textContent = l.subtitle;
  document.querySelector('#levelCount').textContent = pad(l.id);
  document.querySelector('#skillLabel').textContent = l.skill;

  // Dynamic collectible requirements
  document.querySelector('#statusLabel').textContent =
    allItemsCollected() ? 'EXIT UNLOCKED' : 'COLLECTING PARTS';

  document.querySelector('#missionText').textContent =
    allItemsCollected()
      ? 'All parts recovered! Guide Chuck to the glowing exit in the lower-right area.'
      : `Explore the factory, solve ${requiredItems()} C operator challenge${requiredItems() === 1 ? '' : 's'}, and recover the required parts.`;

  // Overall item progress
  document.querySelector('#progressText').textContent =
    `${collected.size} / ${requiredItems()}`;

  document.querySelector('#progressFill').style.width =
    (requiredItems() ? collected.size / requiredItems() * 100 : 100) + '%';

  // Group collectibles by item type
  document.querySelector('#itemChecklist').innerHTML =
    buildGroupedItemChecklist(l.items);

  // Player instructions
  document.querySelector('#fieldNote').textContent =
    allItemsCollected()
      ? 'The exit is now active. Walk Chuck onto the EXIT tile to finish the level.'
      : 'Use WASD or arrow keys to move Chuck. Step onto a glowing part to begin its C challenge.';

  // Factory machine status
  document.querySelector('#machineExpression').textContent =
    lastMachineResult
      ? lastMachineResult.expression
      : 'No expression executed yet';

  document.querySelector('#machineResult').textContent =
    lastMachineResult
      ? lastMachineResult.value
      : 'Awaiting first item';

  document.querySelector('#machineDescription').textContent =
    lastMachineResult
      ? lastMachineResult.description
      : 'Solve a C challenge to change the factory state.';

  updateNav();
}

function showCompletedLevel() {
  const l = level();
  const recovered = completedItems[l.id] || l.items.map(item => item.id);
  const grouped = new Map();
  for (const item of l.items.filter(item => recovered.includes(item.id))) {
    grouped.set(item.type, (grouped.get(item.type) || 0) + 1);
  }
  const recoveredText = [...grouped.entries()]
    .map(([type, count]) => `${count} × ${ITEM_NAMES[type] || type}`).join(', ') || 'No items recorded';
  const acquiredSkills = LEVELS.filter(entry => completedLevels.has(entry.id))
    .map(entry => entry.skill).join(' • ');

  show(`<div class="modal-brow">✓ SECTOR ${pad(l.id)} / PREVIOUSLY COMPLETED</div>
    <div class="award">🏆</div><h2>Sector Cleared</h2>
    <p>You have already mastered <strong>${esc(l.skill)}</strong>. Your progress is saved.</p>
    <div class="score-list">
      <div class="score-row"><span>PARTS RECOVERED</span><strong>${recovered.length} / ${l.items.length}</strong></div>
      <div class="score-row"><span>ITEMS</span><strong>${esc(recoveredText)}</strong></div>
      <div class="score-row"><span>SKILL ACQUIRED</span><strong>${esc(l.skill)}</strong></div>
    </div>
    <div class="lesson-note"><strong>YOUR ACQUIRED SKILLS</strong><p>${esc(acquiredSkills)}</p></div>
    <p>${esc(l.recap)}</p>
    <div class="modal-actions">
      <button id="replayCompleted" class="secondary-button" type="button">REPLAY THIS SECTOR →</button>
      ${levelIndex + 1 < LEVELS.length && levelIndex + 2 <= unlocked
        ? '<button id="continueCompleted" class="primary-button" type="button">CONTINUE TO NEXT SECTOR →</button>' : ''}
    </div>`);
  document.querySelector('#replayCompleted').addEventListener('click', () => beginLevel(levelIndex, true));
  const continueButton = document.querySelector('#continueCompleted');
  if (levelIndex + 1 < LEVELS.length && levelIndex + 2 <= unlocked) {
    continueButton.addEventListener('click', () => beginLevel(levelIndex + 1));
  }
}

function beginLevel(idx, replay = false) {
  if (idx < 0 || idx >= LEVELS.length || idx + 1 > unlocked) return;
  levelIndex = idx;
  const l = level();
  ensureLevelLayout(l, replay);
  currentLevelId = l.id;
  const complete = completedLevels.has(l.id);

  if (replay) {
    // A replay starts from zero, but completion history stays untouched.
    replayLevelId = l.id;
    savedItems[l.id] = [];
    collected = new Set();
  } else if (complete && replayLevelId !== l.id) {
    // Show earned items when revisiting a completed sector.
    collected = new Set(validItemIds(l, completedItems[l.id]));
  } else {
    // Restore interrupted first playthroughs and interrupted replays.
    collected = new Set(validItemIds(l, savedItems[l.id]));
  }

  lastMachineResult = null;
  const lastRecovered = [...l.items].reverse().find(item => collected.has(item.id));
  if (lastRecovered) {
    const effect = MACHINE_EFFECTS[lastRecovered.id] || [`C result: ${lastRecovered.outcome}`, lastRecovered.teach];
    lastMachineResult = {
      expression: lastRecovered.code.replace('?', lastRecovered.correct),
      value: effect[0], description: effect[1]
    };
  }
  player = { x: 1, y: 1, vx: 1, vy: 1 };
  chosen = null;
  challenge = null;
  submitting = false;
  saveProgress();
  updateUI();
  if (complete && !replay && replayLevelId !== l.id) showCompletedLevel();
  else showLesson();
}
function showLesson(){const l=level();show(`<div class="modal-brow">✦ NEW SKILL ACQUIRED — SECTOR ${pad(l.id)}</div><span class="lesson-label">CHUCK TRAINING / ${esc(l.short)}</span><h2>${esc(l.skill)}</h2><p>${esc(l.lesson)}</p><div class="operator-tags">${l.operatorTags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="code-card"><div class="code-label">C PROGRAMMING EXAMPLE</div><pre>${esc(l.example)}</pre></div><div class="lesson-note">${esc(l.caution)}</div><div class="hardware-link"><strong>FACTORY / HARDWARE CONNECTION</strong><div>${esc(HARDWARE_LINKS[levelIndex])}</div></div><div class="modal-actions"><button class="primary-button" id="startLevel" type="button">LET'S EXPLORE →</button></div>`);document.querySelector('#startLevel').addEventListener('click',()=>{hide();toast(`Chuck learned ${l.skill}! Find the glowing parts.`);});}
function showChallenge(item){challenge=item;chosen=null;submitting=false;show(`<div class="modal-brow">ITEM DISCOVERED — ${esc(level().short)} TEST</div><h2>Earn your ${esc(item.title)}.</h2><p>Choose the missing operator, then explain <strong>why it works in C</strong>. Chuck only earns this part after a correct answer.</p><div class="challenge-item"><div class="big-item-icon">${ICONS[item.type]}</div><div><strong>${esc(item.title)}</strong><small>CHALLENGE ${level().items.indexOf(item)+1} OF ${requiredItems()}</small></div></div><p class="modal-question">${esc(item.prompt)}</p><div class="code-card"><div class="code-label">FILL IN THE QUESTION MARK (?)</div><pre>${esc(item.code)}</pre></div><div class="field-label">01 / CHOOSE THE OPERATOR</div><div class="operator-choices" id="choices">${item.options.map(option=>`<button type="button" class="operator-choice" data-operator="${esc(option)}">${esc(option)}</button>`).join('')}</div><label class="field-label" for="predictedValue">02 / PREDICT THE C RESULT</label><div class="value-predict"><input id="predictedValue" type="text" maxlength="11" inputmode="text" autocomplete="off" spellcheck="false" placeholder="e.g. 7" aria-describedby="predictHint"><span id="predictHint">Enter the integer result (up to 10 digits, with an optional minus sign).</span></div><label class="field-label" for="why">03 / EXPLAIN YOUR REASONING</label><textarea class="answer-area" id="why" maxlength="900" required aria-describedby="whyHint" placeholder="For example: This operator ... because ..."></textarea><div id="whyHint" class="tutor-caption">Explain the operation and its result (18–900 characters). <span id="whyCount">0 / 900</span></div><div id="feedback" class="feedback hide" role="status" aria-live="polite"><strong id="feedbackTitle"></strong><p id="feedbackBody"></p></div><div id="runtimePreview" class="runtime-preview hide" role="status"><strong>✓ C EXPRESSION APPLIED TO THE FACTORY</strong><pre id="completedCode"></pre><p id="runtimeExplanation"></p></div><div class="tutor-caption" id="tutorCaption">${tutorOnline?'LIVE AI TUTOR EVALUATES EXPLANATIONS':'OFFLINE PRACTICE CHECKER — KEYWORD HEURISTICS, NOT AI'}</div><div class="modal-actions"><button class="secondary-button" type="button" id="cancelChallenge">BACK TO MAP</button><button class="primary-button" type="button" id="submitAnswer">CHECK ANSWER →</button><button class="primary-button hide" type="button" id="collectItem">COLLECT ${ICONS[item.type]} →</button></div>`);document.querySelectorAll('[data-operator]').forEach(el=>el.addEventListener('click',()=>{chosen=el.dataset.operator;document.querySelectorAll('.operator-choice').forEach(btn=>btn.classList.toggle('selected',btn.dataset.operator===chosen));}));document.querySelector('#why').addEventListener('input',event=>{document.querySelector('#whyCount').textContent=`${event.target.value.length} / ${EXPLANATION_MAX}`;});document.querySelector('#cancelChallenge').addEventListener('click',()=>{challenge=null;hide();toast('Step onto that part again to retry.');});document.querySelector('#submitAnswer').addEventListener('click',checkAnswer);document.querySelector('#collectItem').addEventListener('click',collectItem);}
const EXPLANATION_MIN = 18, EXPLANATION_MAX = 900;
function validateExplanation(value){
  const reason = value.trim().replace(/\s+/g, ' ');
  if (!reason) return 'Enter an explanation of the operator and its result.';
  if (value.length > EXPLANATION_MAX) return 'Keep your explanation within 900 characters.';
  if (reason.length < EXPLANATION_MIN) return 'Use at least 18 characters to explain the operation and its result.';
  return '';
}
function feedbackResult(ok,title,message){const box=document.querySelector('#feedback');box.classList.remove('hide');box.classList.toggle('good',ok);document.querySelector('#feedbackTitle').textContent=title;document.querySelector('#feedbackBody').textContent=message;}
// Allow one small spelling mistake in longer operation keywords only.
const SPELLING_FORMS = {
  add: ['addition'], multipl: ['multiply','multiplies','multiplication'],
  multip: ['multiply','multiplies','multiplication'], divid: ['divide','divides','dividing'],
  subtract: ['subtract','subtracts','subtraction'], increment: ['increment','increments'],
  decrement: ['decrement','decrements'], compar: ['compare','compares','comparison'],
  assign: ['assign','assigns','assignment'], increase: ['increase','increases'],
  decrease: ['decrease','decreases'], prefix: ['prefix'], postfix: ['postfix'],
  negat: ['negate','negation']
};
function oneSpellingEdit(a,b){
  if(a===b)return true;
  if(Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){
    const mismatches=[];
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])mismatches.push(i);
    if(mismatches.length===1)return true;
    if(mismatches.length!==2)return false;
    const [i,j]=mismatches;
    return j===i+1&&a[i]===b[j]&&a[j]===b[i];
  }
  const [longer,shorter]=a.length>b.length?[a,b]:[b,a];
  for(let i=0;i<longer.length;i++)if(longer.slice(0,i)+longer.slice(i+1)===shorter)return true;
  return false;
}
function matchesPracticeTerm(low,words,term){
  if(low.includes(term))return true;
  const forms=SPELLING_FORMS[term]||[];
  return forms.some(form=>words.some(word=>word.length>=5&&oneSpellingEdit(word,form)));
}
function localJudge(item, reason) {
  const validation = validateExplanation(reason);
  if (validation) return { correct: false, feedback: validation };

  const low = reason.toLowerCase().replace(/\s+/g, ' ').trim();
  if (low.split(/\s+/).length < 5) {
    return {
      correct: false,
      feedback: 'Explain what this operator does AND what happens to the values. Write at least one complete sentence.'
    };
  }

  const words = low.match(/[a-z]+/g) || [];
  const hits = item.terms.filter(term => matchesPracticeTerm(low, words, term));
  const hasMechanism = hits.some(term => !/^\d+$/.test(term));

  if (!hasMechanism) {
    return {
      correct: false,
      feedback: `Good operator choice. Now describe the actual operation, not just the final answer. Hint: ${item.teach}`
    };
  }
  if (hits.length < 2 && !/because|which|result|becomes|giving|gives|equals|equal to|makes|produces|returns|changes|evaluates|updates|means|so that/.test(low)) {
    return {
      correct: false,
      feedback: `Tell Chuck what value or condition results from this operator. Hint: ${item.teach}`
    };
  }
  return {
    correct: true,
    feedback: `That's a reasonable explanation for this practice check. ${item.teach}`
  };
}

async function checkAnswer() {
  if (!challenge || submitting) return;
  const rawReason = document.querySelector('#why').value;
  const reason = rawReason.trim().replace(/\s+/g, ' ');
  if (!chosen) {
    feedbackResult(false, 'PICK AN OPERATOR', 'Choose the missing C operator first.');
    return;
  }
  if (chosen !== challenge.correct) {
    feedbackResult(false, 'NOT QUITE', `The ${chosen} operator ${OPERATOR_MEANINGS[chosen] || 'does not match the task'}. Re-read the required operation and choose the one that accomplishes it.`);
    return;
  }

  const predicted=document.querySelector('#predictedValue').value.trim();
  if(!/^-?\d{1,10}$/.test(predicted)){feedbackResult(false,'PREDICT THE RESULT','Before collecting the part, enter a whole number with up to 10 digits and an optional minus sign.');return;}
  if(Number(predicted)!==Number(challenge.outcome)){feedbackResult(false,'RECHECK THE C RESULT',`You selected the right operator, but the output is not ${predicted}. Walk through the operands and the operator again. Hint: ${challenge.teach}`);return;}
  const validation=validateExplanation(rawReason);if(validation){feedbackResult(false,'CHECK YOUR EXPLANATION',validation);return;}submitting=true;const submit=document.querySelector('#submitAnswer');submit.disabled=true;submit.textContent=tutorOnline?'ASKING AI TUTOR…':'CHECKING EXPLANATION…';let result;
  if(tutorOnline){try{const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);const response=await fetch('/api/grade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({levelId:level().id,challengeId:challenge.id,operator:chosen,explanation:reason}),signal:controller.signal});clearTimeout(timeout);if(!response.ok)throw new Error(`AI unavailable (${response.status})`);result=await response.json();if(typeof result.correct!=='boolean'||typeof result.feedback!=='string')throw new Error('Invalid AI response');}catch{result=localJudge(challenge,reason);result.feedback+=' (AI temporarily unavailable; this was checked using the offline practice rules.)';}}
  else result=localJudge(challenge,reason);
  feedbackResult(result.correct,result.correct?'✓ GOOD REASONING':'RETRY THE EXPLANATION',result.feedback);
  if(result.correct){document.querySelector('#submitAnswer').classList.add('hide');document.querySelector('#collectItem').classList.remove('hide');document.querySelector('#cancelChallenge').classList.add('hide');document.querySelector('#why').disabled=true;document.querySelector('#predictedValue').disabled=true;document.querySelectorAll('[data-operator]').forEach(btn=>btn.disabled=true);const runtime=document.querySelector('#runtimePreview');runtime.classList.remove('hide');document.querySelector('#completedCode').textContent=challenge.code.replace('?',challenge.correct);document.querySelector('#runtimeExplanation').textContent=`C result: ${challenge.outcome}. ${challenge.teach} This result enables the item recovery mechanism.`;}
  else{submit.disabled=false;submit.textContent='RECHECK ANSWER →';}submitting=false;
}
function collectItem(){if(!challenge||collected.has(challenge.id))return;const name=challenge.title;const effect=MACHINE_EFFECTS[challenge.id] || [`C result: ${challenge.outcome}`,challenge.teach];lastMachineResult={expression:challenge.code.replace('?',challenge.correct),value:effect[0],description:effect[1]};collected.add(challenge.id);savedItems[level().id]=[...collected];saveProgress();challenge=null;hide();updateUI();toast(`${name} collected! ${collected.size}/${requiredItems()} parts recovered.`);if(allItemsCollected())setTimeout(()=>toast('EXIT UNLOCKED — head to the orange gate!'),700);}
function tryMove(dx,dy){if(lockedByModal)return;const now=Date.now();if(now-lastMove<75)return;lastMove=now;const nx=player.x+dx,ny=player.y+dy;const line=level().map[ny];if(!line||line[nx]==='#'||line[nx]===undefined)return;if(nx===11&&ny===7){if(!allItemsCollected()){const missing=requiredItems()-collected.size;toast(`EXIT LOCKED — find ${itemCountLabel(missing)} more.`);return;}player.x=nx;player.y=ny;completeLevel();return;}player.x=nx;player.y=ny;const item=level().items.find(p=>p.x===nx&&p.y===ny&&!collected.has(p.id));if(item)showChallenge(item);}
function completeLevel(){const l=level();
  completedLevels.add(l.id);
  completedItems[l.id]=[...collected];
  savedItems[l.id]=[...collected];
  if(replayLevelId===l.id)replayLevelId=null;
  unlocked=Math.max(unlocked,Math.min(l.id+1,LEVELS.length));
  saveProgress();
  updateNav();if(levelIndex===LEVELS.length-1){show(`<div class="modal-brow">TRAINING COMPLETE / ALL SYSTEMS ONLINE</div><div class="award">🏆</div><h2>Chuck is officially a C operator pro.</h2><p>You collected all ${totalChallenges()} factory parts and practiced arithmetic, assignment, increment/decrement, comparison, and logical operators.</p><div class="lesson-note">${esc(l.recap)}</div><div class="score-list"><div class="score-row"><span>SECTORS COMPLETED</span><strong>${LEVELS.length} / ${LEVELS.length}</strong></div><div class="score-row"><span>CHALLENGES MASTERED</span><strong>${totalChallenges()} / ${totalChallenges()}</strong></div><div class="score-row"><span>EXIT STATUS</span><strong>FACTORY CLEARED ✓</strong></div></div><div class="modal-actions"><button id="replay" class="primary-button" type="button">REPLAY FROM SECTOR 01 →</button></div>`);document.querySelector('#replay').addEventListener('click',()=>beginLevel(0,true));}
else{show(`<div class="modal-brow">✓ SECTOR ${pad(l.id)} CLEARED</div><div class="award">${l.id===1?'🔧':l.id===2?'🔋':l.id===3?'⚙️':'🛠️'}</div><h2>Nice work, operator!</h2><p>${esc(l.recap)}</p><div class="score-list"><div class="score-row"><span>PARTS RECOVERED</span><strong>${requiredItems()} / ${requiredItems()}</strong></div><div class="score-row"><span>NEW SKILL</span><strong>${esc(l.skill)}</strong></div><div class="score-row"><span>NEXT SECTOR</span><strong>${esc(LEVELS[levelIndex+1].label)}</strong></div></div><div class="modal-actions"><button id="nextLevel" class="primary-button" type="button">NEXT SECTOR →</button></div>`);document.querySelector('#nextLevel').addEventListener('click',()=>beginLevel(levelIndex+1));}}

// The game map is painted with canvas shapes: no assets, frameworks, or build step needed.
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function drawItem(item,time){const cx=item.x*T+T/2,cy=item.y*T+T/2+Math.sin(time/380+item.x)*3;ctx.save();ctx.shadowBlur=27;ctx.shadowColor=item.type==='key'?'#f9ba6b':'#71dabb';ctx.fillStyle=item.type==='key'?'#e9b56a':'#78dbc4';ctx.beginPath();ctx.arc(cx,cy,21,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#1a333b';ctx.strokeStyle='#1a333b';ctx.lineWidth=4;ctx.lineCap='round';if(item.type==='battery'){roundRect(cx-11,cy-13,22,27,4);ctx.fill();ctx.fillRect(cx-4,cy-17,8,5);ctx.fillStyle='#9defd6';ctx.beginPath();ctx.moveTo(cx+2,cy-10);ctx.lineTo(cx-7,cy+3);ctx.lineTo(cx,cy+3);ctx.lineTo(cx-4,cy+11);ctx.lineTo(cx+9,cy-3);ctx.lineTo(cx+2,cy-3);ctx.closePath();ctx.fill();}else if(item.type==='gear'){for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.fillRect(cx+Math.cos(a)*11-3,cy+Math.sin(a)*11-3,7,7);}ctx.beginPath();ctx.arc(cx,cy,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#79dbc1';ctx.beginPath();ctx.arc(cx,cy,5,0,Math.PI*2);ctx.fill();}else{ctx.beginPath();ctx.arc(cx-5,cy-6,6,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(cx-1,cy-1);ctx.lineTo(cx+10,cy+10);ctx.lineTo(cx+10,cy+15);ctx.moveTo(cx+5,cy+5);ctx.lineTo(cx+2,cy+8);ctx.stroke();}ctx.restore();}
function drawRobot(time){player.vx+=(player.x-player.vx)*.24;player.vy+=(player.y-player.vy)*.24;const cx=player.vx*T+T/2,cy=player.vy*T+T/2+Math.sin(time/280)*1.7;ctx.save();ctx.fillStyle='#07101588';ctx.beginPath();ctx.ellipse(cx,cy+26,25,8,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c7b1a2';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-15,cy+12);ctx.lineTo(cx-20,cy+23);ctx.moveTo(cx+15,cy+12);ctx.lineTo(cx+20,cy+23);ctx.stroke();ctx.fillStyle='#879ea5';roundRect(cx-30,cy-4,10,22,5);ctx.fill();roundRect(cx+20,cy-4,10,22,5);ctx.fill();ctx.fillStyle='#edac64';roundRect(cx-20,cy+3,40,23,8);ctx.fill();ctx.fillStyle='#f9d77d';ctx.strokeStyle='#26343c';ctx.lineWidth=3;roundRect(cx-23,cy-22,46,40,11);ctx.fill();ctx.stroke();ctx.fillStyle='#173039';roundRect(cx-14,cy-9,11,12,4);ctx.fill();roundRect(cx+4,cy-9,11,12,4);ctx.fill();ctx.strokeStyle='#173039';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(cx,cy+4,7,.1,Math.PI-.1);ctx.stroke();ctx.strokeStyle='#f9d77d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,cy-22);ctx.lineTo(cx,cy-31);ctx.stroke();ctx.fillStyle='#72dfc0';ctx.beginPath();ctx.arc(cx,cy-33,4,0,Math.PI*2);ctx.fill();ctx.font='bold 9px monospace';ctx.fillStyle='#f8d77d';ctx.textAlign='center';ctx.fillText('CHUCK',cx,cy-42);ctx.restore();}
function draw(time){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#102129';ctx.fillRect(0,0,910,630);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const tx=x*T,ty=y*T;const wall=level().map[y][x]==='#';ctx.fillStyle=wall?'#34464d':(x+y)%2?'#1c3038':'#1e343c';ctx.fillRect(tx,ty,T,T);ctx.strokeStyle='#29434b';ctx.lineWidth=1;ctx.strokeRect(tx+.5,ty+.5,T-1,T-1);if(wall){ctx.fillStyle='#435960';ctx.fillRect(tx+2,ty+3,T-4,8);ctx.fillStyle='#273941';ctx.fillRect(tx+3,ty+53,T-6,14);ctx.fillStyle='#526a70';ctx.fillRect(tx+9,ty+15,5,5);ctx.fillRect(tx+T-14,ty+T-17,5,5);}else{if((x*7+y*11)%8===0){ctx.fillStyle='#345058';ctx.fillRect(tx+13,ty+10,22,3);ctx.fillRect(tx+15,ty+17,15,2);}if((x+4*y)%14===1){ctx.strokeStyle='#2d5558';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(tx+45,ty+14);ctx.lineTo(tx+57,ty+14);ctx.lineTo(tx+57,ty+28);ctx.stroke();}ctx.strokeStyle='#2b4248';ctx.lineWidth=1;ctx.beginPath();ctx.arc(tx+7,ty+7,1.5,0,Math.PI*2);ctx.stroke();}}
  // Correctly solved operators switch the factory tile into a glowing completed circuit.
  for(const item of level().items){if(!collected.has(item.id))continue;
    const tx=item.x*T,ty=item.y*T;ctx.fillStyle='rgba(96,217,177,.13)';ctx.fillRect(tx+5,ty+5,T-10,T-10);
    ctx.strokeStyle='#70d6ad';ctx.lineWidth=2.5;ctx.strokeRect(tx+12,ty+12,T-24,T-24);
    ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillStyle='#a7f2d6';ctx.fillText('✓ OK',tx+T/2,ty+T/2+4);
  }
  // Goal gate at the bottom-right of each map.
  const ex=11*T,ey=7*T,ready=allItemsCollected();ctx.save();ctx.fillStyle=ready?'#244d44':'#4c3c31';ctx.fillRect(ex+8,ey+9,54,52);ctx.strokeStyle=ready?'#83eec0':'#e5a076';ctx.lineWidth=5;ctx.strokeRect(ex+12,ey+12,46,44);ctx.fillStyle=ready?'#83eec0':'#e5a076';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=ready?20:8;ctx.fillRect(ex+19,ey+17,32,4);ctx.fillRect(ex+19,ey+47,32,4);ctx.shadowBlur=0;ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(ready?'OPEN':'LOCK',ex+35,ey+36);ctx.restore();
  for(const item of level().items)if(!collected.has(item.id))drawItem(item,time);drawRobot(time);
  ctx.font='10px monospace';ctx.textAlign='left';ctx.fillStyle='#62838a';ctx.fillText('SECTOR '+pad(level().id)+' / ACTIVE',78,37);requestAnimationFrame(draw);
}
function initEvents(){document.addEventListener('keydown',event=>{if(event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement)return;const d={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[event.code];if(d){event.preventDefault();tryMove(...d);}if(event.code==='Escape'&&!overlay.hidden&&challenge&&!submitting){hide();challenge=null;}});document.querySelector('#helpButton').addEventListener('click',()=>{if(challenge)return;showLesson();});document.querySelector('#resetButton').addEventListener('click',()=>{if(confirm('Reset all saved level progress and restart at Sector 01?')){
  unlocked=1;
  completedLevels.clear();
  savedItems={};
  completedItems={};
  savedLayouts={};
  replayLevelId=null;
  currentLevelId=LEVELS[0].id;
  try{localStorage.removeItem(STORAGE_KEY);localStorage.removeItem(PROGRESS_KEY);}catch{}
  beginLevel(0);
}});}
async function checkTutorConnection(){if(location.protocol==='file:')return;try{const controller=new AbortController();const tid=setTimeout(()=>controller.abort(),2500);const res=await fetch('/api/status',{signal:controller.signal});clearTimeout(tid);const data=await res.json();tutorOnline=!!data.aiEnabled;const badge=document.querySelector('#tutorMode');badge.textContent=tutorOnline?'● LIVE AI TUTOR':'● PRACTICE CHECKER';badge.classList.toggle('live',tutorOnline);}catch{tutorOnline=false;}}
initEvents();
const resumeIndex=LEVELS.findIndex(l=>l.id===currentLevelId);
beginLevel(resumeIndex>=0&&resumeIndex<unlocked?resumeIndex:Math.max(0,unlocked-1));
checkTutorConnection();
requestAnimationFrame(draw);
