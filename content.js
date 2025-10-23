let selectedElement = null;
let overlayElements = [];
let lastContextMenuTarget = null;

function highlightElement(element, color = '#ff6b6b', label = '') {
  const rect = element.getBoundingClientRect();
  const overlay = document.createElement('div');
  overlay.className = 'ui-critique-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: ${rect.top + window.scrollY}px;
    left: ${rect.left + window.scrollX}px;
    width: ${rect.width}px;
    height: ${rect.height}px;
    border: 2px solid ${color};
    background: ${color}22;
    pointer-events: none;
    z-index: 999999;
    box-sizing: border-box;
  `;

  if (label) {
    const labelDiv = document.createElement('div');
    labelDiv.className = 'ui-critique-label';
    labelDiv.textContent = label;
    labelDiv.style.cssText = `
      position: absolute;
      top: -25px;
      left: 0;
      background: ${color};
      color: white;
      padding: 4px 8px;
      font-size: 12px;
      font-family: system-ui, -apple-system, sans-serif;
      border-radius: 3px;
      white-space: nowrap;
    `;
    overlay.appendChild(labelDiv);
  }

  document.body.appendChild(overlay);
  overlayElements.push(overlay);
  return overlay;
}

function clearOverlays() {
  overlayElements.forEach(el => el.remove());
  overlayElements = [];
}

function getElementInfo(element) {
  const computedStyle = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();

  return {
    tagName: element.tagName.toLowerCase(),
    id: element.id,
    className: element.className,
    text: element.textContent?.substring(0, 100),
    styles: {
      color: computedStyle.color,
      backgroundColor: computedStyle.backgroundColor,
      fontSize: computedStyle.fontSize,
      fontFamily: computedStyle.fontFamily,
      display: computedStyle.display,
      position: computedStyle.position,
      width: computedStyle.width,
      height: computedStyle.height,
      margin: computedStyle.margin,
      padding: computedStyle.padding,
      border: computedStyle.border,
      borderRadius: computedStyle.borderRadius,
      boxShadow: computedStyle.boxShadow
    },
    dimensions: {
      width: rect.width,
      height: rect.height,
      top: rect.top,
      left: rect.left
    },
    attributes: Array.from(element.attributes).map(attr => ({
      name: attr.name,
      value: attr.value
    }))
  };
}

function analyzePageStructure() {
  const structure = {
    title: document.title,
    url: window.location.href,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    elements: {
      headings: {},
      images: document.querySelectorAll('img').length,
      links: document.querySelectorAll('a').length,
      forms: document.querySelectorAll('form').length,
      buttons: document.querySelectorAll('button').length,
      inputs: document.querySelectorAll('input').length
    },
    colors: extractColors(),
    fonts: extractFonts()
  };

  ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].forEach(tag => {
    structure.elements.headings[tag] = document.querySelectorAll(tag).length;
  });

  return structure;
}

function extractColors() {
  const colors = new Set();
  const elements = document.querySelectorAll('*');
  
  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    if (style.color) colors.add(style.color);
    if (style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      colors.add(style.backgroundColor);
    }
  });

  return Array.from(colors).slice(0, 20);
}

function extractFonts() {
  const fonts = new Set();
  const elements = document.querySelectorAll('*');
  
  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    if (style.fontFamily) {
      fonts.add(style.fontFamily);
    }
  });

  return Array.from(fonts);
}

document.addEventListener('contextmenu', (e) => {
  lastContextMenuTarget = e.target;
}, true);

function analyzeElement(element) {
  if (!element) return;
  
  selectedElement = element;
  clearOverlays();
  highlightElement(element, '#4CAF50', 'Selected Element');
  const info = getElementInfo(element);
  
  chrome.runtime.sendMessage({
    action: 'elementAnalyzed',
    data: info
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'analyzeContextElement') {
    if (lastContextMenuTarget) {
      analyzeElement(lastContextMenuTarget);
      lastContextMenuTarget = null;
    } else {
      console.warn('UI Critique AI: No context menu target found. Please try right-clicking again.');
    }
  } else if (request.action === 'analyzePage') {
    clearOverlays();
    const structure = analyzePageStructure();
    
    chrome.runtime.sendMessage({
      action: 'pageAnalyzed',
      data: structure
    });
  } else if (request.action === 'checkAccessibility') {
    clearOverlays();
    checkAccessibility();
  } else if (request.action === 'clearOverlays') {
    clearOverlays();
  }

  return true;
});

function checkAccessibility() {
  const issues = [];

  const imagesWithoutAlt = document.querySelectorAll('img:not([alt])');
  imagesWithoutAlt.forEach(img => {
    highlightElement(img, '#ff6b6b', 'Missing alt');
    issues.push({
      type: 'missing-alt',
      severity: 'error',
      element: 'img',
      message: 'Image missing alt attribute',
      wcag: 'WCAG 2.1 Level A (1.1.1)'
    });
  });

  const buttonsWithoutLabel = document.querySelectorAll('button:not([aria-label]):empty');
  buttonsWithoutLabel.forEach(btn => {
    highlightElement(btn, '#ff9800', 'Missing label');
    issues.push({
      type: 'missing-label',
      severity: 'error',
      element: 'button',
      message: 'Button without accessible label',
      wcag: 'WCAG 2.1 Level A (4.1.2)'
    });
  });

  const linksWithoutText = document.querySelectorAll('a:not([aria-label]):empty');
  linksWithoutText.forEach(link => {
    highlightElement(link, '#ff9800', 'Empty link');
    issues.push({
      type: 'empty-link',
      severity: 'error',
      element: 'a',
      message: 'Link without text or label',
      wcag: 'WCAG 2.1 Level A (2.4.4)'
    });
  });

  const inputsWithoutLabels = document.querySelectorAll('input:not([aria-label]):not([id])');
  inputsWithoutLabels.forEach(input => {
    if (!input.closest('label')) {
      highlightElement(input, '#ffc107', 'No label');
      issues.push({
        type: 'missing-input-label',
        severity: 'warning',
        element: 'input',
        message: 'Input field without associated label',
        wcag: 'WCAG 2.1 Level A (3.3.2)'
      });
    }
  });

  checkColorContrast(issues);

  chrome.runtime.sendMessage({
    action: 'accessibilityChecked',
    data: {
      issueCount: issues.length,
      issues: issues
    }
  });
}

function checkColorContrast(issues) {
  const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, li, td, th');
  
  textElements.forEach(el => {
    if (el.textContent.trim().length === 0) return;
    
    const style = window.getComputedStyle(el);
    const bgColor = getBackgroundColor(el);
    const fgColor = style.color;
    
    if (bgColor && fgColor) {
      const contrast = calculateContrastRatio(fgColor, bgColor);
      const fontSize = parseFloat(style.fontSize);
      const fontWeight = parseInt(style.fontWeight) || 400;
      const isLargeText = fontSize >= 18 || (fontSize >= 14 && fontWeight >= 700);
      
      const requiredRatio = isLargeText ? 3 : 4.5;
      
      if (contrast < requiredRatio) {
        highlightElement(el, '#e91e63', `Contrast: ${contrast.toFixed(2)}:1`);
        issues.push({
          type: 'low-contrast',
          severity: 'error',
          element: el.tagName.toLowerCase(),
          message: `Insufficient color contrast: ${contrast.toFixed(2)}:1 (required: ${requiredRatio}:1)`,
          wcag: 'WCAG 2.1 Level AA (1.4.3)',
          foreground: fgColor,
          background: bgColor
        });
      }
    }
  });
}

function getBackgroundColor(element) {
  let el = element;
  while (el) {
    const bg = window.getComputedStyle(el).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      return bg;
    }
    el = el.parentElement;
  }
  return 'rgb(255, 255, 255)';
}

function calculateContrastRatio(color1, color2) {
  const lum1 = getRelativeLuminance(color1);
  const lum2 = getRelativeLuminance(color2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getRelativeLuminance(color) {
  const rgb = parseColor(color);
  if (!rgb) return 0;
  
  const [r, g, b] = rgb.map(val => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function parseColor(color) {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])];
  }
  return null;
}

document.addEventListener('click', (e) => {
  if (e.shiftKey && e.altKey) {
    e.preventDefault();
    e.stopPropagation();
    
    analyzeElement(e.target);
    chrome.runtime.sendMessage({ action: 'openSidePanel' });
  }
}, true);
