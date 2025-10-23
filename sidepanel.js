let currentData = null;
let aiAvailable = false;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAIAvailability();
  setupEventListeners();
  setupTabs();
});

async function checkAIAvailability() {
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');

  try {
    const promptAvailable = await checkPromptAPI();
    const writerAvailable = await checkWriterAPI();
    const rewriterAvailable = await checkRewriterAPI();

    if (promptAvailable) {
      statusDot.className = 'dot available';
      statusText.textContent = `AI Ready (Prompt: ✓ Writer: ${writerAvailable ? '✓' : '✗'} Rewriter: ${rewriterAvailable ? '✓' : '✗'})`;
      aiAvailable = true;
    } else {
      statusDot.className = 'dot unavailable';
      statusText.textContent = 'AI Not Available - Please enable Chrome AI features';
      aiAvailable = false;
    }
  } catch (error) {
    statusDot.className = 'dot unavailable';
    statusText.textContent = 'AI Check Failed - Chrome 138+ required';
    console.error('AI availability check failed:', error);
  }
}

function setupEventListeners() {
  document.getElementById('analyzePageBtn').addEventListener('click', analyzePage);
  document.getElementById('checkA11yBtn').addEventListener('click', checkAccessibility);
  document.getElementById('clearBtn').addEventListener('click', clearOverlays);
  document.getElementById('generateColorsBtn').addEventListener('click', generateColorSuggestions);
  document.getElementById('improveLayoutBtn').addEventListener('click', improveLayout);

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'elementAnalyzed') {
      displayElementInfo(request.data);
      switchToTab('analysis');
    } else if (request.action === 'pageAnalyzed') {
      displayPageInfo(request.data);
      switchToTab('analysis');
      currentData = request.data;
    } else if (request.action === 'accessibilityChecked') {
      displayAccessibilityResults(request.data);
      switchToTab('accessibility');
      currentData = request.data;
    }
  });
}

function setupTabs() {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      switchToTab(tab.dataset.tab);
    });
  });
}

function switchToTab(tabName) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

  const tab = document.querySelector(`[data-tab="${tabName}"]`);
  const pane = document.getElementById(`${tabName}Tab`);

  if (tab) tab.classList.add('active');
  if (pane) pane.classList.add('active');
}

async function analyzePage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { action: 'analyzePage' });
}

async function checkAccessibility() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { action: 'checkAccessibility' });
}

async function clearOverlays() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { action: 'clearOverlays' });
}

function displayElementInfo(data) {
  const container = document.getElementById('elementInfo');
  container.innerHTML = `
    <div class="info-item">
      <span class="info-label">Element</span>
      <span class="info-value">&lt;${data.tagName}&gt;</span>
    </div>
    ${data.id ? `
      <div class="info-item">
        <span class="info-label">ID</span>
        <span class="info-value">${data.id}</span>
      </div>
    ` : ''}
    ${data.className ? `
      <div class="info-item">
        <span class="info-label">Class</span>
        <span class="info-value">${data.className}</span>
      </div>
    ` : ''}
    <div class="info-item">
      <span class="info-label">Size</span>
      <span class="info-value">${Math.round(data.dimensions.width)} × ${Math.round(data.dimensions.height)}px</span>
    </div>
    <div class="info-item">
      <span class="info-label">Color</span>
      <span class="info-value">${data.styles.color}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Background</span>
      <span class="info-value">${data.styles.backgroundColor}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Font Size</span>
      <span class="info-value">${data.styles.fontSize}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Display</span>
      <span class="info-value">${data.styles.display}</span>
    </div>
  `;

  if (aiAvailable) {
    generateElementCritique(data);
  }
}

function displayPageInfo(data) {
  const container = document.getElementById('pageOverview');
  const headingsList = Object.entries(data.elements.headings)
    .map(([tag, count]) => `${tag.toUpperCase()}: ${count}`)
    .join(', ');

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${data.elements.images}</div>
        <div class="stat-label">Images</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${data.elements.links}</div>
        <div class="stat-label">Links</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${data.elements.buttons}</div>
        <div class="stat-label">Buttons</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${data.elements.forms}</div>
        <div class="stat-label">Forms</div>
      </div>
    </div>
    <div class="info-item">
      <span class="info-label">Title</span>
      <span class="info-value">${data.title}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Viewport</span>
      <span class="info-value">${data.viewport.width} × ${data.viewport.height}px</span>
    </div>
    <div class="info-item">
      <span class="info-label">Headings</span>
      <span class="info-value">${headingsList || 'None'}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Fonts</span>
      <span class="info-value">${data.fonts.length} unique</span>
    </div>
    <div class="info-item">
      <span class="info-label">Colors</span>
      <span class="info-value">${data.colors.length} detected</span>
    </div>
  `;

  if (aiAvailable) {
    generatePageCritique(data);
  }
}

function displayAccessibilityResults(data) {
  const container = document.getElementById('a11yResults');

  if (data.issues.length === 0) {
    container.innerHTML = `
      <div class="placeholder" style="background: #d4edda; color: #155724; padding: 20px; border-radius: 8px;">
        ✅ No accessibility issues found! Great job!
      </div>
    `;
    return;
  }

  const errorCount = data.issues.filter(i => i.severity === 'error').length;
  const warningCount = data.issues.filter(i => i.severity === 'warning').length;

  let html = `
    <div class="stats-grid" style="margin-bottom: 20px;">
      <div class="stat-card" style="background: linear-gradient(135deg, #dc354522 0%, #c8273522 100%);">
        <div class="stat-value" style="color: #dc3545;">${errorCount}</div>
        <div class="stat-label">Errors</div>
      </div>
      <div class="stat-card" style="background: linear-gradient(135deg, #ffc10722 0%, #ff993522 100%);">
        <div class="stat-value" style="color: #ffc107;">${warningCount}</div>
        <div class="stat-label">Warnings</div>
      </div>
    </div>
  `;

  data.issues.forEach(issue => {
    html += `
      <div class="issue ${issue.severity}">
        <div class="issue-type">${issue.type.replace(/-/g, ' ').toUpperCase()}</div>
        <div class="issue-message">${issue.message}</div>
        <div class="issue-wcag">${issue.wcag}</div>
        ${issue.foreground ? `
          <div style="margin-top: 8px; font-size: 12px;">
            <span style="display: inline-block; width: 20px; height: 20px; background: ${issue.foreground}; border: 1px solid #ccc; vertical-align: middle;"></span>
            on
            <span style="display: inline-block; width: 20px; height: 20px; background: ${issue.background}; border: 1px solid #ccc; vertical-align: middle;"></span>
          </div>
        ` : ''}
      </div>
    `;
  });

  container.innerHTML = html;
}

async function generateElementCritique(data) {
  if (!aiAvailable) return;

  const container = document.getElementById('designCritique');
  container.innerHTML = '<p class="placeholder">Generating AI critique...</p>';
  showLoading(true);

  try {
    const prompt = `Analyze this UI element and provide design critique:
Element: ${data.tagName}
${data.id ? `ID: ${data.id}` : ''}
${data.className ? `Classes: ${data.className}` : ''}
Dimensions: ${Math.round(data.dimensions.width)}×${Math.round(data.dimensions.height)}px
Font Size: ${data.styles.fontSize}
Color: ${data.styles.color}
Background: ${data.styles.backgroundColor}
Display: ${data.styles.display}

Provide specific feedback on:
1. Visual hierarchy and spacing
2. Typography choices
3. Color contrast and accessibility
4. Overall design quality
5. 2-3 specific improvement suggestions`;

    const critique = await promptAI(prompt);
    container.innerHTML = `
      <div class="suggestion-box">
        <h4>AI Design Critique</h4>
        <p style="white-space: pre-wrap;">${critique}</p>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<p class="placeholder" style="color: #dc3545;">Failed to generate critique: ${error.message}</p>`;
  } finally {
    showLoading(false);
  }
}

async function generatePageCritique(data) {
  if (!aiAvailable) return;

  const container = document.getElementById('designCritique');
  container.innerHTML = '<p class="placeholder">Generating page critique...</p>';
  showLoading(true);

  try {
    const prompt = `Analyze this web page and provide UX/UI critique:
Title: ${data.title}
Viewport: ${data.viewport.width}×${data.viewport.height}px
Images: ${data.elements.images}
Links: ${data.elements.links}
Buttons: ${data.elements.buttons}
Forms: ${data.elements.forms}
Headings: ${Object.entries(data.elements.headings).map(([k,v]) => `${k}:${v}`).join(', ')}
Fonts: ${data.fonts.length} different fonts
Colors: ${data.colors.length} different colors

Provide feedback on:
1. Information architecture and content structure
2. Visual consistency and design system
3. User experience and navigation
4. Responsive design considerations
5. 3-5 actionable improvement suggestions`;

    const critique = await promptAI(prompt);
    container.innerHTML = `
      <div class="suggestion-box">
        <h4>AI Page Critique</h4>
        <p style="white-space: pre-wrap;">${critique}</p>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<p class="placeholder" style="color: #dc3545;">Failed to generate critique: ${error.message}</p>`;
  } finally {
    showLoading(false);
  }
}

async function generateColorSuggestions() {
  if (!aiAvailable || !currentData) {
    alert('Please analyze the page first');
    return;
  }

  const container = document.getElementById('colorSuggestions');
  container.innerHTML = '<p class="placeholder">Generating color palettes...</p>';
  showLoading(true);

  try {
    const colors = currentData.colors || [];
    const prompt = `Based on these current page colors: ${colors.slice(0, 5).join(', ')}
    
Generate 3 alternative color palette suggestions. For each palette, provide:
- 5 hex color codes
- Palette name
- Brief description of mood/use case

Format as:
Palette 1: [Name]
Colors: #hex1, #hex2, #hex3, #hex4, #hex5
Description: [description]`;

    const suggestions = await writeWithAI(prompt);
    container.innerHTML = `
      <div class="suggestion-box">
        <p style="white-space: pre-wrap;">${suggestions}</p>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<p class="placeholder" style="color: #dc3545;">Failed to generate palettes: ${error.message}</p>`;
  } finally {
    showLoading(false);
  }
}

async function improveLayout() {
  if (!aiAvailable || !currentData) {
    alert('Please analyze the page first');
    return;
  }

  const container = document.getElementById('layoutSuggestions');
  container.innerHTML = '<p class="placeholder">Generating layout improvements...</p>';
  showLoading(true);

  try {
    const prompt = `Suggest CSS layout improvements for a page with:
- ${currentData.viewport?.width || 1920}px viewport width
- ${currentData.elements?.images || 0} images
- ${currentData.elements?.buttons || 0} buttons
- ${currentData.fonts?.length || 1} different fonts

Provide 3 specific CSS improvements with code examples for:
1. Better spacing and rhythm
2. Improved responsive layout
3. Enhanced visual hierarchy`;

    const improvements = await rewriteWithAI(prompt, 'as-is', 'as-is');
    container.innerHTML = `
      <div class="suggestion-box">
        <h4>Layout Improvements</h4>
        <p style="white-space: pre-wrap;">${improvements}</p>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<p class="placeholder" style="color: #dc3545;">Failed to generate improvements: ${error.message}</p>`;
  } finally {
    showLoading(false);
  }
}

function showLoading(show) {
  const loading = document.getElementById('loading');
  loading.className = show ? 'loading active' : 'loading';
}
