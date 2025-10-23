function checkWCAG(element) {
  const issues = [];
  const tagName = element.tagName.toLowerCase();
  
  if (tagName === 'img' && !element.hasAttribute('alt')) {
    issues.push({
      level: 'A',
      criterion: '1.1.1',
      message: 'Images must have alt attributes',
      element: element
    });
  }
  
  if (tagName === 'a' && !element.textContent.trim() && !element.hasAttribute('aria-label')) {
    issues.push({
      level: 'A',
      criterion: '2.4.4',
      message: 'Links must have discernible text',
      element: element
    });
  }
  
  if (tagName === 'button' && !element.textContent.trim() && !element.hasAttribute('aria-label')) {
    issues.push({
      level: 'A',
      criterion: '4.1.2',
      message: 'Buttons must have accessible names',
      element: element
    });
  }
  
  if (['input', 'select', 'textarea'].includes(tagName)) {
    const hasLabel = element.id && document.querySelector(`label[for="${element.id}"]`);
    const inLabel = element.closest('label');
    const hasAriaLabel = element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby');
    
    if (!hasLabel && !inLabel && !hasAriaLabel) {
      issues.push({
        level: 'A',
        criterion: '3.3.2',
        message: 'Form inputs must have associated labels',
        element: element
      });
    }
  }
  
  const style = window.getComputedStyle(element);
  if (element.textContent.trim()) {
    const bgColor = getEffectiveBackgroundColor(element);
    const fgColor = style.color;
    
    if (bgColor && fgColor) {
      const contrast = calculateContrast(fgColor, bgColor);
      const fontSize = parseFloat(style.fontSize);
      const isBold = parseInt(style.fontWeight) >= 700;
      const isLargeText = fontSize >= 18 || (fontSize >= 14 && isBold);
      
      const requiredAA = isLargeText ? 3.0 : 4.5;
      const requiredAAA = isLargeText ? 4.5 : 7.0;
      
      if (contrast < requiredAA) {
        issues.push({
          level: 'AA',
          criterion: '1.4.3',
          message: `Insufficient contrast: ${contrast.toFixed(2)}:1 (required: ${requiredAA}:1)`,
          element: element,
          contrast: contrast
        });
      } else if (contrast < requiredAAA) {
        issues.push({
          level: 'AAA',
          criterion: '1.4.6',
          message: `Does not meet AAA contrast: ${contrast.toFixed(2)}:1 (required: ${requiredAAA}:1)`,
          element: element,
          contrast: contrast
        });
      }
    }
  }
  
  return issues;
}

function getEffectiveBackgroundColor(element) {
  let el = element;
  while (el && el !== document.body) {
    const bg = window.getComputedStyle(el).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      return bg;
    }
    el = el.parentElement;
  }
  return 'rgb(255, 255, 255)';
}

function calculateContrast(foreground, background) {
  const fgLum = getColorLuminance(foreground);
  const bgLum = getColorLuminance(background);
  
  const lighter = Math.max(fgLum, bgLum);
  const darker = Math.min(fgLum, bgLum);
  
  return (lighter + 0.05) / (darker + 0.05);
}

function getColorLuminance(color) {
  const rgb = parseColorString(color);
  if (!rgb) return 0;
  
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(val => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function parseColorString(color) {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3])
    };
  }
  return null;
}

function checkKeyboardAccessibility(element) {
  const interactive = ['a', 'button', 'input', 'select', 'textarea'];
  const tagName = element.tagName.toLowerCase();
  
  if (interactive.includes(tagName) || element.hasAttribute('onclick')) {
    const tabIndex = element.getAttribute('tabindex');
    if (tabIndex && parseInt(tabIndex) < 0) {
      return {
        pass: false,
        message: 'Interactive element is not keyboard accessible (tabindex < 0)'
      };
    }
  }
  
  return { pass: true };
}

function checkARIA(element) {
  const issues = [];
  const ariaRoles = element.getAttribute('role');
  
  if (ariaRoles) {
    const validRoles = [
      'alert', 'button', 'checkbox', 'dialog', 'link', 'navigation',
      'main', 'complementary', 'banner', 'contentinfo', 'form',
      'search', 'article', 'list', 'listitem', 'img', 'region'
    ];
    
    if (!validRoles.includes(ariaRoles)) {
      issues.push({
        type: 'invalid-role',
        message: `Invalid ARIA role: ${ariaRoles}`
      });
    }
  }
  
  const ariaLabel = element.getAttribute('aria-label');
  const ariaLabelledby = element.getAttribute('aria-labelledby');
  
  if (ariaLabelledby) {
    const labelElement = document.getElementById(ariaLabelledby);
    if (!labelElement) {
      issues.push({
        type: 'broken-reference',
        message: `aria-labelledby references non-existent element: ${ariaLabelledby}`
      });
    }
  }
  
  return issues;
}
