# 🎓 Overlay Acadêmico - Bloco de Notas Flutuante para Estudos

Um bloco de notas flutuante em overlay (sempre no topo), desenvolvido para acompanhar aulas, videoaulas e leituras acadêmicas em tela cheia ou no navegador (Blackboard, Moodle, YouTube, PDFs, etc.).

---

## ✨ Principais Funcionalidades

1. **Overlay Flutuante & Minimização com 1 Clique:**
   - **Ícone Flutuante (Bubble):** Minimiza para um pequeno ícone circular translúcido no canto da tela, ocupando espaço mínimo enquanto você assiste à aula.
   - **Atalho Global:** Pressione `Alt+N` a qualquer momento para abrir ou ocultar o overlay instantaneamente, sem tirar o foco da aula.
   - **Controle de Opacidade / Transparência:** Permite deixar as notas semitransparentes (slider no topo) para ler textos e slides por trás do bloco de anotações.
   - **Sempre no Topo (Always-on-top):** Fica sobreposto a qualquer navegador (Opera GX, Chrome, Edge) ou leitor de PDF.

2. **Estrutura Hierárquica Acadêmica:**
   - **Curso:** Crie múltiplos cursos (ex.: *Graduação*, *Pós-graduação*, *Certificação*).
   - **Disciplina:** Organize as matérias (ex.: *Banco de Dados*, *Engenharia de Software*, *Redes*).
   - **Unidade:** Separe as aulas por unidades (ex.: *Unidade 1 - Fundamentos e Contexto*, *Unidade 2 - Modelagem Relacional*).
   - Adicione, renomeie ou exclua cursos, disciplinas e unidades com facilidade.

3. **Editor Rico com Recursos de Estudo:**
   - Títulos e subtítulos acadêmicos (`H1`, `H2`, `Parágrafo`).
   - Formatação básica (`Negrito`, `Itálico`, `Sublinhado`, `Tachado`).
   - **Marca-texto Acadêmico:** Destaque trechos importantes com caneta amarela ou verde.
   - Listas com marcadores e listas numeradas.
   - Blocos de citação para definições teóricas.
   - **Inserções Rápidas de Estudo:** Botões para inserir caixas prontas de **💡 Conceito Chave** e **⚠️ Atenção para Prova**.
   - **Salvamento Automático:** Todas as alterações são salvas em tempo real com indicador de status e contagem de palavras/caracteres.

4. **Compilação e Exportação para PDF e DOCX:**
   - Clique em **Compilar & Exportar** no rodapé:
     - **Escopo Flexível:**
       - *Apenas a Unidade Atual* (resumo rápido da aula).
       - *Toda a Disciplina* (compila todas as unidades em sequência com divisores e sumário).
       - *Todo o Curso* (compilado completo de todas as matérias).
     - **Pré-visualização em tempo real** do documento montado.
     - 📄 **Exportar para PDF:** Gera documento padrão A4 diagramado e formatado para impressão ou leitura.
     - 📝 **Exportar para DOCX:** Gera arquivo nativo do Microsoft Word formatado com estilos e títulos editáveis.
     - 📋 **Copiar Tudo:** Copia todo o texto compilado para colar diretamente no Notion, Google Docs ou WhatsApp.

---

## 🚀 Como Iniciar

### Opção 1: Pelo executável rápido
Dê um duplo clique no arquivo:
```
iniciar_overlay.bat
```

### Opção 2: Pelo terminal
```bash
npm start
```

---

## ⌨️ Atalhos Úteis

- `Alt+N`: Abre ou minimiza o bloco de notas em qualquer tela.
- `Ctrl+B`: Negrito.
- `Ctrl+I`: Itálico.
- `Ctrl+U`: Sublinhado.

---

## 📂 Armazenamento dos Dados
Seus cadernos e anotações ficam salvos localmente em formato JSON no diretório de dados do usuário (`AppData`), garantindo total privacidade e funcionamento 100% offline.
