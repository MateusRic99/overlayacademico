const { app, BrowserWindow, ipcMain, globalShortcut, dialog, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } = require('docx');

let mainWindow = null;
let isExpanded = true;

// Saved window geometry
let normalBounds = {
  width: 540,
  height: 820,
  x: undefined,
  y: undefined
};

const BUBBLE_SIZE = 64;
let DATA_FILE = '';

// Default initial data structure
const DEFAULT_DATA = {
  courses: [
    {
      id: 'course-default',
      name: 'Graduação / Estudos',
      disciplines: [
        {
          id: 'disc-default',
          name: 'Banco de Dados',
          units: [
            {
              id: 'unit-1',
              name: 'Unidade 1 - Fundamentos e Contexto',
              content: `<h2>Transformação de Dados em Informação</h2>
<p>O processo de transformação de dados em informação envolve várias etapas, as quais devem ser consideradas durante o projeto de um banco de dados:</p>
<ul>
  <li><strong>Coleta:</strong> Dados brutos são capturados de diversas fontes.</li>
  <li><strong>Validação:</strong> Garantia de que os dados atendem aos critérios de qualidade.</li>
  <li><strong>Processamento:</strong> Organização, cálculo e relacionamento mútuo.</li>
  <li><strong>Contextualização:</strong> Aplicação de regras de negócio e metadados.</li>
  <li><strong>Apresentação:</strong> Entrega em relatórios, dashboards ou interfaces.</li>
</ul>`,
              updatedAt: new Date().toISOString()
            }
          ]
        }
      ]
    }
  ],
  settings: {
    opacity: 0.96,
    alwaysOnTop: true,
    activeCourseId: 'course-default',
    activeDisciplineId: 'disc-default',
    activeUnitId: 'unit-1'
  }
};

function ensureDataFile() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Erro ao inicializar arquivo de dados:', err);
  }
}

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  // Initial bounds on the right edge of screen
  normalBounds.width = Math.min(540, Math.floor(screenWidth * 0.42));
  normalBounds.height = Math.min(840, Math.floor(screenHeight * 0.94));
  normalBounds.x = screenWidth - normalBounds.width - 20;
  normalBounds.y = Math.floor((screenHeight - normalBounds.height) / 2);

  mainWindow = new BrowserWindow({
    width: normalBounds.width,
    height: normalBounds.height,
    x: normalBounds.x,
    y: normalBounds.y,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    mainWindow.webContents.send('on-toggle-window', isExpanded);
  });

  // Register Global Hotkey: Alt+N (or Ctrl+Alt+N)
  globalShortcut.register('Alt+N', () => {
    toggleExpandWindow(!isExpanded);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function toggleExpandWindow(expand) {
  if (!mainWindow) return;
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  isExpanded = expand;

  if (expand) {
    // Expand to full overlay notebook panel
    const targetWidth = Math.min(560, Math.max(480, Math.floor(screenWidth * 0.38)));
    const targetHeight = Math.min(860, Math.floor(screenHeight * 0.92));
    const targetX = screenWidth - targetWidth - 20;
    const targetY = Math.floor((screenHeight - targetHeight) / 2);

    mainWindow.setResizable(true);
    mainWindow.setBounds({
      x: targetX,
      y: targetY,
      width: targetWidth,
      height: targetHeight
    }, true);
    mainWindow.focus();
  } else {
    // Collapse to floating round icon/badge at screen edge
    const bubbleX = screenWidth - BUBBLE_SIZE - 16;
    const bubbleY = Math.floor(screenHeight / 2) - Math.floor(BUBBLE_SIZE / 2);

    mainWindow.setBounds({
      x: bubbleX,
      y: bubbleY,
      width: BUBBLE_SIZE,
      height: BUBBLE_SIZE
    }, true);
    mainWindow.setResizable(false);
  }

  mainWindow.webContents.send('on-toggle-window', isExpanded);
}

// App lifecycle
app.whenReady().then(() => {
  DATA_FILE = path.join(app.getPath('userData'), 'overlay_academico_data.json');
  ensureDataFile();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// IPC handlers
ipcMain.handle('load-data', async () => {
  try {
    ensureDataFile();
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Falha ao carregar dados:', err);
    return DEFAULT_DATA;
  }
});

ipcMain.handle('save-data', async (_event, data) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return { success: true };
  } catch (err) {
    console.error('Falha ao salvar dados:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('toggle-expand', async (_event, expand) => {
  toggleExpandWindow(expand);
  return isExpanded;
});

ipcMain.handle('set-opacity', async (_event, opacity) => {
  if (mainWindow) {
    mainWindow.setOpacity(Math.max(0.2, Math.min(1.0, opacity)));
  }
});

ipcMain.handle('set-always-on-top', async (_event, flag) => {
  if (mainWindow) {
    mainWindow.setAlwaysOnTop(flag, 'screen-saver');
  }
});

ipcMain.handle('close-app', async () => {
  app.quit();
});

ipcMain.handle('minimize-app', async () => {
  toggleExpandWindow(false);
});

ipcMain.handle('move-window-by', async (_event, { dx, dy }) => {
  if (mainWindow) {
    const [x, y] = mainWindow.getPosition();
    mainWindow.setPosition(x + dx, y + dy);
  }
});

// PDF Export Handler using native Electron printToPDF
ipcMain.handle('export-pdf', async (_event, { htmlContent, title }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Salvar Anotações em PDF',
    defaultPath: `${title.replace(/[\/\\:*?"<>|]/g, '_')}.pdf`,
    filters: [{ name: 'Documento PDF (*.pdf)', extensions: ['pdf'] }]
  });

  if (canceled || !filePath) return { success: false, canceled: true };

  // Create temporary hidden window to format and render PDF
  const printWin = new BrowserWindow({
    show: false,
    webPreferences: {
      nodeIntegration: false
    }
  });

  const fullHtml = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page {
          size: A4;
          margin: 20mm 18mm 20mm 18mm;
        }
        body {
          font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
          color: #1a202c;
          line-height: 1.6;
          padding: 0;
          margin: 0;
          font-size: 11pt;
        }
        .header-doc {
          border-bottom: 2px solid #2b6cb0;
          padding-bottom: 12px;
          margin-bottom: 24px;
        }
        .header-doc h1 {
          font-size: 20pt;
          color: #2b6cb0;
          margin: 0 0 6px 0;
        }
        .header-doc .meta {
          font-size: 9pt;
          color: #718096;
        }
        h2 {
          color: #2c5282;
          font-size: 14pt;
          margin-top: 24px;
          margin-bottom: 10px;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 4px;
        }
        h3 {
          color: #319795;
          font-size: 12pt;
          margin-top: 18px;
          margin-bottom: 8px;
        }
        p {
          margin: 0 0 10px 0;
        }
        ul, ol {
          margin: 0 0 12px 0;
          padding-left: 24px;
        }
        li {
          margin-bottom: 4px;
        }
        blockquote {
          margin: 12px 0;
          padding: 8px 16px;
          background: #f7fafc;
          border-left: 4px solid #3182ce;
          color: #4a5568;
          font-style: italic;
        }
        code {
          background-color: #edf2f7;
          padding: 2px 5px;
          border-radius: 3px;
          font-family: Consolas, monospace;
          font-size: 10pt;
        }
        pre {
          background-color: #edf2f7;
          padding: 12px;
          border-radius: 4px;
          overflow-x: auto;
          font-family: Consolas, monospace;
          font-size: 9.5pt;
        }
        .highlight-mark {
          background-color: #fefcbf;
          padding: 1px 4px;
          border-radius: 2px;
        }
        .unit-divider {
          page-break-before: auto;
          margin: 30px 0 20px 0;
          border-top: 1.5px dashed #cbd5e0;
        }
        .footer-doc {
          margin-top: 40px;
          border-top: 1px solid #e2e8f0;
          padding-top: 8px;
          font-size: 8.5pt;
          color: #a0aec0;
          text-align: right;
        }
      </style>
    </head>
    <body>
      <div class="header-doc">
        <h1>${title}</h1>
        <div class="meta">Overlay Acadêmico &bull; Compilado em ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
      </div>
      <div class="content">
        ${htmlContent}
      </div>
      <div class="footer-doc">
        Gerado pelo Overlay Acadêmico
      </div>
    </body>
    </html>
  `;

  await printWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(fullHtml)}`);

  try {
    const pdfData = await printWin.webContents.printToPDF({
      margins: {
        marginType: 'default'
      },
      pageSize: 'A4',
      printBackground: true
    });

    fs.writeFileSync(filePath, pdfData);
    printWin.close();
    return { success: true, filePath };
  } catch (err) {
    printWin.close();
    console.error('Erro na geração de PDF:', err);
    return { success: false, error: err.message };
  }
});

// DOCX Export Handler using 'docx' npm library
ipcMain.handle('export-docx', async (_event, { title, sections }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Salvar Anotações em DOCX (Word)',
    defaultPath: `${title.replace(/[\/\\:*?"<>|]/g, '_')}.docx`,
    filters: [{ name: 'Documento Word (*.docx)', extensions: ['docx'] }]
  });

  if (canceled || !filePath) return { success: false, canceled: true };

  try {
    const docChildren = [
      new Paragraph({
        text: title,
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Compilado pelo Overlay Acadêmico • ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
            italics: true,
            color: '666666',
            size: 18
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 }
      })
    ];

    // Convert section items into Word paragraphs
    // sections: array of { heading: 'Disciplina / Unidade', items: ['html or plain paragraphs'] }
    for (const section of sections) {
      if (section.courseName) {
        docChildren.push(
          new Paragraph({
            text: section.courseName,
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 140 }
          })
        );
      }
      if (section.disciplineName) {
        docChildren.push(
          new Paragraph({
            text: section.disciplineName,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 280, after: 120 }
          })
        );
      }
      if (section.unitName) {
        docChildren.push(
          new Paragraph({
            text: section.unitName,
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200, after: 100 }
          })
        );
      }

      // Convert paragraphs from text or parsed lines
      if (section.paragraphs && section.paragraphs.length > 0) {
        for (const pText of section.paragraphs) {
          if (!pText.trim()) continue;

          // Check if bullet point
          if (pText.startsWith('• ') || pText.startsWith('- ')) {
            docChildren.push(
              new Paragraph({
                children: [new TextRun(pText.replace(/^[•\-]\s*/, ''))],
                bullet: { level: 0 },
                spacing: { after: 80 }
              })
            );
          } else {
            docChildren.push(
              new Paragraph({
                children: [new TextRun(pText)],
                spacing: { after: 120, line: 276 }
              })
            );
          }
        }
      }
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440,
                bottom: 1440,
                left: 1440,
                right: 1440
              }
            }
          },
          children: docChildren
        }
      ]
    });

    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(filePath, buffer);
    return { success: true, filePath };
  } catch (err) {
    console.error('Erro na exportação DOCX:', err);
    return { success: false, error: err.message };
  }
});
