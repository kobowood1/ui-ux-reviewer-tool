function extractStyleRules(element) {
  const computedStyle = window.getComputedStyle(element);
  const rules = {};
  
  const importantProps = [
    'display', 'position', 'width', 'height',
    'margin', 'padding', 'border', 'background',
    'color', 'font-family', 'font-size', 'font-weight',
    'line-height', 'text-align', 'flex-direction',
    'justify-content', 'align-items', 'grid-template-columns'
  ];
  
  importantProps.forEach(prop => {
    const value = computedStyle.getPropertyValue(prop);
    if (value) {
      rules[prop] = value;
    }
  });
  
  return rules;
}

function generateCSSString(rules) {
  return Object.entries(rules)
    .map(([prop, value]) => `  ${prop}: ${value};`)
    .join('\n');
}

function analyzeLayout(element) {
  const style = window.getComputedStyle(element);
  
  return {
    displayType: style.display,
    positionType: style.position,
    isFlexContainer: style.display === 'flex' || style.display === 'inline-flex',
    isGridContainer: style.display === 'grid' || style.display === 'inline-grid',
    hasFixedDimensions: style.width !== 'auto' || style.height !== 'auto',
    flexProperties: style.display.includes('flex') ? {
      direction: style.flexDirection,
      wrap: style.flexWrap,
      justifyContent: style.justifyContent,
      alignItems: style.alignItems
    } : null,
    gridProperties: style.display.includes('grid') ? {
      templateColumns: style.gridTemplateColumns,
      templateRows: style.gridTemplateRows,
      gap: style.gap
    } : null
  };
}

function detectDesignPatterns(element) {
  const patterns = [];
  const style = window.getComputedStyle(element);
  
  if (style.display === 'flex') {
    patterns.push('Flexbox Layout');
  }
  
  if (style.display === 'grid') {
    patterns.push('CSS Grid');
  }
  
  if (style.boxShadow !== 'none') {
    patterns.push('Material Shadow');
  }
  
  if (parseFloat(style.borderRadius) > 0) {
    patterns.push('Rounded Corners');
  }
  
  if (style.position === 'sticky' || style.position === 'fixed') {
    patterns.push('Sticky/Fixed Position');
  }
  
  return patterns;
}

function suggestLayoutImprovements(layoutInfo) {
  const suggestions = [];
  
  if (layoutInfo.isFlexContainer) {
    if (!layoutInfo.flexProperties.gap || layoutInfo.flexProperties.gap === 'normal') {
      suggestions.push({
        type: 'spacing',
        message: 'Consider using gap property for consistent spacing instead of margins',
        code: 'gap: 1rem;'
      });
    }
  }
  
  if (layoutInfo.isGridContainer) {
    if (layoutInfo.gridProperties.gap === 'normal') {
      suggestions.push({
        type: 'spacing',
        message: 'Add gap to grid for better spacing',
        code: 'gap: 1.5rem;'
      });
    }
  }
  
  return suggestions;
}
