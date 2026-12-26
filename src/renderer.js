// =========================================================
// OVERLAY ACADÊMICO - RENDERER SCRIPT
// =========================================================

let state = {
  courses: [],
  settings: {
    opacity: 0.96,
    alwaysOnTop: true,
    activeCourseId: null,
    activeDisciplineId: null,
    activeUnitId: null
  }
};

let isExpanded = true;
let saveTimer = null;
let currentManageType = null; // 'course' | 'discipline' | 'unit'
let currentManageAction = 'new'; // 'new' | 'edit'

// Element References
const floatingBubble = document.getElementById('floating-bubble');
const expandedPanel = document.getElementById('expanded-panel');
const opacitySlider = document.getElementById('opacity-slider');
const btnPin = document.getElementById('btn-pin');
const btnCollapse = document.getElementById('btn-collapse');
const btnClose = document.getElementById('btn-close');

// Hierarchy Elements
const selectCourse = document.getElementById('select-course');
const btnNewCourse = document.getElementById('btn-new-course');
const btnEditCourse = document.getElementById('btn-edit-course');

const selectDiscipline = document.getElementById('select-discipline');
const btnNewDiscipline = document.getElementById('btn-new-discipline');
const btnEditDiscipline = document.getElementById('btn-edit-discipline');

const unitsTabList = document.getElementById('units-tab-list');
const btnNewUnit = document.getElementById('btn-new-unit');
const currentUnitName = document.getElementById('current-unit-name');
const btnRenameUnit = document.getElementById('btn-rename-unit');

// Editor Elements
const editor = document.getElementById('editor');
const saveStatus = document.getElementById('save-status');
const wordCountEl = document.getElementById('word-count');

// Compile Modal Elements
const btnOpenCompile = document.getElementById('btn-open-compile');
const compileModal = document.getElementById('compile-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const compilePreview = document.getElementById('compile-preview');
const previewMeta = document.getElementById('preview-meta');
const btnCopyCompiled = document.getElementById('btn-copy-compiled');
const btnExportDocx = document.getElementById('btn-export-docx');
const btnExportPdf = document.getElementById('btn-export-pdf');

// Manage Modal Elements
const manageModal = document.getElementById('manage-modal');
const manageModalTitle = document.getElementById('manage-modal-title');
const manageInputLabel = document.getElementById('manage-input-label');
const manageInputText = document.getElementById('manage-input-text');
const btnSaveManage = document.getElementById('btn-save-manage');
const btnCancelManage = document.getElementById('btn-cancel-manage');
const btnCloseManage = document.getElementById('btn-close-manage');
const btnDeleteItem = document.getElementById('btn-delete-item');
const toastEl = document.getElementById('toast');

// =========================================================
// INICIALIZAÇÃO
// =========================================================

async function init() {
  setupEventListeners();

  if (window.api) {
    const data = await window.api.loadData();
    if (data && data.courses) {
      state = data;
    }

    // Set initial opacity
    if (state.settings && state.settings.opacity) {
      opacitySlider.value = state.settings.opacity;
      window.api.setOpacity(state.settings.opacity);
    }

    // Setup window toggle listener
    window.api.onToggleWindow((expanded) => {
      setExpandedState(expanded);
    });
  }

  ensureValidSelection();
  renderAll();
}

function setExpandedState(expanded) {
  isExpanded = expanded;
  if (expanded) {
    document.body.classList.remove('mode-collapsed');
    document.body.classList.add('mode-expanded');
    setTimeout(() => editor.focus(), 100);
  } else {
    document.body.classList.remove('mode-expanded');
    document.body.classList.add('mode-collapsed');
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2500);
}

// =========================================================
// SELEÇÃO E HIERARQUIA DE DADOS
// =========================================================

function ensureValidSelection() {
  if (!state.courses || state.courses.length === 0) {
    state.courses = [
      {
        id: 'course-' + Date.now(),
        name: 'Graduação / Estudos',
        disciplines: [
          {
            id: 'disc-' + Date.now(),
            name: 'Banco de Dados',
            units: [
              {
                id: 'unit-' + Date.now(),
                name: 'Unidade 1 - Fundamentos e Contexto',
                content: '<p>Comece a anotar suas aulas aqui...</p>',
                updatedAt: new Date().toISOString()
              }
            ]
          }
        ]
      }
    ];
  }

  // Active course
  let course = state.courses.find(c => c.id === state.settings.activeCourseId);
  if (!course) {
    course = state.courses[0];
    state.settings.activeCourseId = course.id;
  }

  // Active discipline
  let disc = course.disciplines.find(d => d.id === state.settings.activeDisciplineId);
  if (!disc) {
    if (!course.disciplines || course.disciplines.length === 0) {
      course.disciplines = [{ id: 'disc-' + Date.now(), name: 'Geral', units: [] }];
    }
    disc = course.disciplines[0];
    state.settings.activeDisciplineId = disc.id;
  }

  // Active unit
  let unit = disc.units.find(u => u.id === state.settings.activeUnitId);
  if (!unit) {
    if (!disc.units || disc.units.length === 0) {
      disc.units = [{
        id: 'unit-' + Date.now(),
        name: 'Unidade 1',
        content: '<p></p>',
        updatedAt: new Date().toISOString()
      }];
    }
    unit = disc.units[0];
    state.settings.activeUnitId = unit.id;
  }
}

function getActiveCourse() {
  return state.courses.find(c => c.id === state.settings.activeCourseId);
}

function getActiveDiscipline() {
  const course = getActiveCourse();
  return course ? course.disciplines.find(d => d.id === state.settings.activeDisciplineId) : null;
}

function getActiveUnit() {
  const disc = getActiveDiscipline();
  return disc ? disc.units.find(u => u.id === state.settings.activeUnitId) : null;
}

// =========================================================
// RENDERIZAÇÃO DA INTERFACE
// =========================================================

function renderAll() {
  renderCourses();
  renderDisciplines();
  renderUnits();
  renderEditorContent();
}

function renderCourses() {
  selectCourse.innerHTML = '';
  state.courses.forEach(course => {
    const opt = document.createElement('option');
    opt.value = course.id;
    opt.textContent = course.name;
    if (course.id === state.settings.activeCourseId) opt.selected = true;
    selectCourse.appendChild(opt);
  });
}

function renderDisciplines() {
  selectDiscipline.innerHTML = '';
  const course = getActiveCourse();
  if (course && course.disciplines) {
    course.disciplines.forEach(disc => {
      const opt = document.createElement('option');
      opt.value = disc.id;
      opt.textContent = disc.name;
      if (disc.id === state.settings.activeDisciplineId) opt.selected = true;
      selectDiscipline.appendChild(opt);
    });
  }
}

function renderUnits() {
  unitsTabList.innerHTML = '';
  const disc = getActiveDiscipline();

  if (disc && disc.units) {
    disc.units.forEach((unit, idx) => {
      const tab = document.createElement('button');
      tab.className = `unit-tab ${unit.id === state.settings.activeUnitId ? 'active' : ''}`;
      tab.title = unit.name;
      tab.innerHTML = `<i class="fa-regular fa-file-lines"></i> <span>${unit.name}</span>`;
      tab.addEventListener('click', () => {
        saveCurrentContent();
        state.settings.activeUnitId = unit.id;
        renderUnits();
        renderEditorContent();
        persistData();
      });
      unitsTabList.appendChild(tab);
    });
  }

  const activeUnit = getActiveUnit();
  currentUnitName.textContent = activeUnit ? activeUnit.name : 'Nenhuma unidade';
}

function renderEditorContent() {
  const activeUnit = getActiveUnit();
  if (activeUnit) {
    editor.innerHTML = activeUnit.content || '';
  } else {
    editor.innerHTML = '';
  }
  updateWordCount();
}

function updateWordCount() {
  const text = editor.innerText || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  wordCountEl.textContent = `${words} palavras • ${chars} caracteres`;
}

// =========================================================
// PERSISTÊNCIA E SALVAMENTO DE NOTAS
// =========================================================

function saveCurrentContent() {
  const activeUnit = getActiveUnit();
  if (activeUnit) {
    activeUnit.content = editor.innerHTML;
    activeUnit.updatedAt = new Date().toISOString();
  }
}

function triggerAutoSave() {
  saveStatus.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';
  saveStatus.className = 'status-indicator saving';

  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveCurrentContent();
    persistData();
    saveStatus.innerHTML = '<i class="fa-solid fa-circle-check"></i> Salvo';
    saveStatus.className = 'status-indicator';
  }, 450);
}

async function persistData() {
  if (window.api) {
    await window.api.saveData(state);
  }
}

// =========================================================
// EVENT LISTENERS E CONTROLES
// =========================================================

function setupEventListeners() {
  // Bubble toggle & Drag
  let isDraggingBubble = false;
  let bubbleStart = { x: 0, y: 0 };
  let bubbleMoved = false;

  floatingBubble.addEventListener('mousedown', (e) => {
    isDraggingBubble = true;
    bubbleMoved = false;
    bubbleStart = { x: e.screenX, y: e.screenY };
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDraggingBubble) return;
    const dx = e.screenX - bubbleStart.x;
    const dy = e.screenY - bubbleStart.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      bubbleMoved = true;
      if (window.api) {
        window.api.moveWindowBy(dx, dy);
      }
      bubbleStart = { x: e.screenX, y: e.screenY };
    }
  });

  window.addEventListener('mouseup', () => {
    if (isDraggingBubble) {
      isDraggingBubble = false;
      if (!bubbleMoved) {
        // Was a simple click, toggle expand
        if (window.api) window.api.toggleExpand(true);
      }
    }
  });

  // Header controls
  btnCollapse.addEventListener('click', () => {
    if (window.api) window.api.minimizeApp();
  });

  btnClose.addEventListener('click', () => {
    if (window.api) window.api.closeApp();
  });

  // Opacity Slider
  opacitySlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    state.settings.opacity = val;
    if (window.api) window.api.setOpacity(val);
    persistData();
  });

  // Pin (Always on top)
  btnPin.addEventListener('click', () => {
    state.settings.alwaysOnTop = !state.settings.alwaysOnTop;
    btnPin.classList.toggle('active', state.settings.alwaysOnTop);
    if (window.api) window.api.setAlwaysOnTop(state.settings.alwaysOnTop);
    showToast(state.settings.alwaysOnTop ? 'Overlay fixado no topo' : 'Overlay desfixado');
    persistData();
  });

  // Select changes
  selectCourse.addEventListener('change', (e) => {
    saveCurrentContent();
    state.settings.activeCourseId = e.target.value;
    ensureValidSelection();
    renderDisciplines();
    renderUnits();
    renderEditorContent();
    persistData();
  });

  selectDiscipline.addEventListener('change', (e) => {
    saveCurrentContent();
    state.settings.activeDisciplineId = e.target.value;
    ensureValidSelection();
    renderUnits();
    renderEditorContent();
    persistData();
  });

  // Management modals trigger
  btnNewCourse.addEventListener('click', () => openManageModal('course', 'new'));
  btnEditCourse.addEventListener('click', () => openManageModal('course', 'edit'));

  btnNewDiscipline.addEventListener('click', () => openManageModal('discipline', 'new'));
  btnEditDiscipline.addEventListener('click', () => openManageModal('discipline', 'edit'));

  btnNewUnit.addEventListener('click', () => openManageModal('unit', 'new'));
  btnRenameUnit.addEventListener('click', () => openManageModal('unit', 'edit'));

  // Manage modal actions
  btnCloseManage.addEventListener('click', closeManageModal);
  btnCancelManage.addEventListener('click', closeManageModal);
  btnSaveManage.addEventListener('click', handleSaveManage);
  btnDeleteItem.addEventListener('click', handleDeleteManage);

  manageInputText.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSaveManage();
    if (e.key === 'Escape') closeManageModal();
  });

  // Editor Input Events
  editor.addEventListener('input', () => {
    updateWordCount();
    triggerAutoSave();
  });

  // Editor Toolbar formatting buttons
  document.querySelectorAll('.tool-btn[data-cmd]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const cmd = btn.getAttribute('data-cmd');
      const val = btn.getAttribute('data-val') || null;
      document.execCommand(cmd, false, val);
      editor.focus();
      triggerAutoSave();
    });
  });

  // Highlighter buttons
  document.getElementById('btn-hl-yellow').addEventListener('click', () => {
    applyHighlight('mark-yellow');
  });

  document.getElementById('btn-hl-green').addEventListener('click', () => {
    applyHighlight('mark-green');
  });

  // Quick insertion boxes
  document.getElementById('btn-insert-concept').addEventListener('click', () => {
    insertCallout('💡 <strong>Conceito Chave:</strong> Insira a definição ou regra importante aqui...');
  });

  document.getElementById('btn-insert-warning').addEventListener('click', () => {
    insertCallout('⚠️ <strong>Atenção para Prova:</strong> Ponto crítico para revisar antes do exame...', true);
  });

  // Compilation & Export Modal
  btnOpenCompile.addEventListener('click', openCompileModal);
  btnCloseModal.addEventListener('click', () => compileModal.classList.add('hidden'));

  document.querySelectorAll('input[name="compile-scope"]').forEach(radio => {
    radio.addEventListener('change', updateCompilePreview);
  });

  btnCopyCompiled.addEventListener('click', handleCopyCompiled);
  btnExportPdf.addEventListener('click', handleExportPdf);
  btnExportDocx.addEventListener('click', handleExportDocx);
}

// =========================================================
// FORMATAÇÃO E MARCADORES ESPECIAIS
// =========================================================

function applyHighlight(className) {
  const selection = window.getSelection();
  if (!selection.rangeCount || selection.isCollapsed) {
    showToast('Selecione um texto para destacar!');
    return;
  }

  const range = selection.getRangeAt(0);
  const span = document.createElement('span');
  span.className = className;
  span.appendChild(range.extractContents());
  range.insertNode(span);
  editor.focus();
  triggerAutoSave();
}

function insertCallout(innerHtml, isWarning = false) {
  const div = document.createElement('div');
  div.className = `callout-box ${isWarning ? 'warning-callout' : ''}`;
  div.innerHTML = innerHtml;

  const selection = window.getSelection();
  if (selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    range.insertNode(div);
  } else {
    editor.appendChild(div);
  }

  // Insert a clean paragraph after callout so typing can continue
  const p = document.createElement('p');
  p.innerHTML = '<br>';
  div.after(p);

  editor.focus();
  triggerAutoSave();
}

// =========================================================
// GERENCIADOR DE CURSOS, DISCIPLINAS E UNIDADES (MODAL)
// =========================================================

function openManageModal(type, action) {
  currentManageType = type;
  currentManageAction = action;

  manageModal.classList.remove('hidden');
  btnDeleteItem.classList.toggle('hidden', action === 'new');

  let typeName = type === 'course' ? 'Curso' : (type === 'discipline' ? 'Disciplina' : 'Unidade');
  manageModalTitle.textContent = action === 'new' ? `Novo(a) ${typeName}` : `Editar ${typeName}`;
  manageInputLabel.textContent = `Nome do(a) ${typeName}:`;

  if (action === 'edit') {
    if (type === 'course') manageInputText.value = getActiveCourse().name;
    if (type === 'discipline') manageInputText.value = getActiveDiscipline().name;
    if (type === 'unit') manageInputText.value = getActiveUnit().name;
  } else {
    manageInputText.value = '';
    manageInputText.placeholder = `Ex: ${type === 'unit' ? 'Unidade 2 - Modelagem Relacional' : (type === 'discipline' ? 'Sistemas Operacionais' : 'Ciência da Computação')}`;
  }

  setTimeout(() => manageInputText.focus(), 80);
}

function closeManageModal() {
  manageModal.classList.add('hidden');
  manageInputText.value = '';
}

function handleSaveManage() {
  const name = manageInputText.value.trim();
  if (!name) {
    showToast('O nome não pode ficar vazio!');
    return;
  }

  if (currentManageType === 'course') {
    if (currentManageAction === 'new') {
      const newCourse = {
        id: 'course-' + Date.now(),
        name,
        disciplines: [{
          id: 'disc-' + Date.now(),
          name: 'Geral',
          units: [{
            id: 'unit-' + Date.now(),
            name: 'Unidade 1',
            content: '<p></p>',
            updatedAt: new Date().toISOString()
          }]
        }]
      };
      state.courses.push(newCourse);
      state.settings.activeCourseId = newCourse.id;
      state.settings.activeDisciplineId = newCourse.disciplines[0].id;
      state.settings.activeUnitId = newCourse.disciplines[0].units[0].id;
    } else {
      getActiveCourse().name = name;
    }
  } else if (currentManageType === 'discipline') {
    const course = getActiveCourse();
    if (currentManageAction === 'new') {
      const newDisc = {
        id: 'disc-' + Date.now(),
        name,
        units: [{
          id: 'unit-' + Date.now(),
          name: 'Unidade 1',
          content: '<p></p>',
          updatedAt: new Date().toISOString()
        }]
      };
      course.disciplines.push(newDisc);
      state.settings.activeDisciplineId = newDisc.id;
      state.settings.activeUnitId = newDisc.units[0].id;
    } else {
      getActiveDiscipline().name = name;
    }
  } else if (currentManageType === 'unit') {
    const disc = getActiveDiscipline();
    if (currentManageAction === 'new') {
      const newUnit = {
        id: 'unit-' + Date.now(),
        name,
        content: '<p></p>',
        updatedAt: new Date().toISOString()
      };
      disc.units.push(newUnit);
      state.settings.activeUnitId = newUnit.id;
    } else {
      getActiveUnit().name = name;
    }
  }

  closeManageModal();
  ensureValidSelection();
  renderAll();
  persistData();
  showToast('Salvo com sucesso!');
}

function handleDeleteManage() {
  if (currentManageType === 'course') {
    if (state.courses.length <= 1) {
      showToast('Não é possível excluir o único curso existente.');
      return;
    }
    state.courses = state.courses.filter(c => c.id !== state.settings.activeCourseId);
    state.settings.activeCourseId = state.courses[0].id;
  } else if (currentManageType === 'discipline') {
    const course = getActiveCourse();
    if (course.disciplines.length <= 1) {
      showToast('Não é possível excluir a única disciplina deste curso.');
      return;
    }
    course.disciplines = course.disciplines.filter(d => d.id !== state.settings.activeDisciplineId);
    state.settings.activeDisciplineId = course.disciplines[0].id;
  } else if (currentManageType === 'unit') {
    const disc = getActiveDiscipline();
    if (disc.units.length <= 1) {
      showToast('Não é possível excluir a única unidade desta disciplina.');
      return;
    }
    disc.units = disc.units.filter(u => u.id !== state.settings.activeUnitId);
    state.settings.activeUnitId = disc.units[0].id;
  }

  closeManageModal();
  ensureValidSelection();
  renderAll();
  persistData();
  showToast('Item excluído com sucesso.');
}

// =========================================================
// COMPILAÇÃO E EXPORTAÇÃO (PDF / DOCX)
// =========================================================

function openCompileModal() {
  saveCurrentContent();
  persistData();
  compileModal.classList.remove('hidden');
  updateCompilePreview();
}

function getSelectedScope() {
  const checked = document.querySelector('input[name="compile-scope"]:checked');
  return checked ? checked.value : 'unit';
}

function generateCompilation() {
  const scope = getSelectedScope();
  const course = getActiveCourse();
  const disc = getActiveDiscipline();
  const unit = getActiveUnit();

  let title = '';
  let fullHtml = '';
  let sectionsForDocx = [];
  let unitCount = 0;

  if (scope === 'unit') {
    title = `${disc.name} - ${unit.name}`;
    unitCount = 1;
    fullHtml = `
      <h2>${unit.name}</h2>
      <div class="unit-body">${unit.content || '<p><em>Sem anotações nesta unidade.</em></p>'}</div>
    `;

    sectionsForDocx.push({
      courseName: course.name,
      disciplineName: disc.name,
      unitName: unit.name,
      paragraphs: extractTextParagraphs(unit.content || '')
    });
  } else if (scope === 'discipline') {
    title = `${course.name} - ${disc.name} (Caderno Completo)`;
    unitCount = disc.units.length;

    disc.units.forEach((u, idx) => {
      fullHtml += `
        ${idx > 0 ? '<div class="unit-divider"></div>' : ''}
        <h2>${u.name}</h2>
        <div class="unit-body">${u.content || '<p><em>Sem anotações nesta unidade.</em></p>'}</div>
      `;

      sectionsForDocx.push({
        disciplineName: idx === 0 ? disc.name : null,
        unitName: u.name,
        paragraphs: extractTextParagraphs(u.content || '')
      });
    });
  } else if (scope === 'course') {
    title = `${course.name} - Compêndio Acadêmico Completo`;

    course.disciplines.forEach((d) => {
      fullHtml += `<h1 style="color: #2b6cb0; border-bottom: 2px solid #2b6cb0; margin-top: 30px;">Disciplina: ${d.name}</h1>`;

      d.units.forEach((u, uIdx) => {
        unitCount++;
        fullHtml += `
          ${uIdx > 0 ? '<div class="unit-divider"></div>' : ''}
          <h2>${u.name}</h2>
          <div class="unit-body">${u.content || '<p><em>Sem anotações nesta unidade.</em></p>'}</div>
        `;

        sectionsForDocx.push({
          disciplineName: uIdx === 0 ? `Disciplina: ${d.name}` : null,
          unitName: u.name,
          paragraphs: extractTextParagraphs(u.content || '')
        });
      });
    });
  }

  return { title, fullHtml, sectionsForDocx, unitCount };
}

function updateCompilePreview() {
  const { title, fullHtml, unitCount } = generateCompilation();
  previewMeta.textContent = `${unitCount} unidade(s) incluída(s)`;
  compilePreview.innerHTML = `
    <h1 style="font-size: 17px; margin-bottom: 12px; color: #38bdf8;">${title}</h1>
    ${fullHtml}
  `;
}

function extractTextParagraphs(html) {
  const temp = document.createElement('div');
  temp.innerHTML = html;

  const results = [];
  // Walk through block elements
  const blocks = temp.querySelectorAll('p, h1, h2, h3, h4, li, blockquote');
  if (blocks.length > 0) {
    blocks.forEach(b => {
      const text = b.innerText.trim();
      if (text) {
        if (b.tagName === 'LI') {
          results.push(`• ${text}`);
        } else {
          results.push(text);
        }
      }
    });
  } else {
    const raw = temp.innerText.trim();
    if (raw) {
      results.push(...raw.split('\n').filter(l => l.trim()));
    }
  }

  return results;
}

// Copy to Clipboard
function handleCopyCompiled() {
  const { title, fullHtml } = generateCompilation();
  const temp = document.createElement('div');
  temp.innerHTML = fullHtml;
  const plainText = `${title}\n\n${temp.innerText}`;

  navigator.clipboard.writeText(plainText).then(() => {
    showToast('Anotações copiadas para a área de transferência!');
  }).catch(() => {
    showToast('Falha ao copiar.');
  });
}

// Export to PDF
async function handleExportPdf() {
  const { title, fullHtml } = generateCompilation();
  showToast('Preparando PDF...');

  if (window.api) {
    const res = await window.api.exportPdf(fullHtml, title);
    if (res.success) {
      showToast('PDF exportado com sucesso!');
      compileModal.classList.add('hidden');
    } else if (!res.canceled) {
      showToast('Erro ao exportar PDF: ' + (res.error || ''));
    }
  }
}

// Export to DOCX
async function handleExportDocx() {
  const { title, sectionsForDocx } = generateCompilation();
  showToast('Gerando documento DOCX Word...');

  if (window.api) {
    const res = await window.api.exportDocx({
      title,
      sections: sectionsForDocx
    });
    if (res.success) {
      showToast('DOCX exportado com sucesso!');
      compileModal.classList.add('hidden');
    } else if (!res.canceled) {
      showToast('Erro ao exportar DOCX: ' + (res.error || ''));
    }
  }
}

// Start
window.addEventListener('DOMContentLoaded', init);
