/* ==========================================================================
   極光電阻色碼查詢系統 - JAVASCRIPT LOGIC
   ========================================================================== */

// --- 1. COLOR CODES CONFIGURATION ---
const COLOR_CONFIG = {
  black:  { name: '黑色', engName: 'Black',  value: 0,    multiplier: 1,           tolerance: null,  tempCoeff: 250,  hex: '#000000', textLight: true,  glow: '#333333' },
  brown:  { name: '棕色', engName: 'Brown',  value: 1,    multiplier: 10,          tolerance: 1,     tempCoeff: 100,  hex: '#8B4513', textLight: true,  glow: '#8B4513' },
  red:    { name: '紅色', engName: 'Red',    value: 2,    multiplier: 100,         tolerance: 2,     tempCoeff: 50,   hex: '#FF0000', textLight: true,  glow: '#FF0000' },
  orange: { name: '橙色', engName: 'Orange', value: 3,    multiplier: 1000,        tolerance: 0.05,  tempCoeff: 15,   hex: '#FF8C00', textLight: false, glow: '#FF8C00' },
  yellow: { name: '黃色', engName: 'Yellow', value: 4,    multiplier: 10000,       tolerance: 0.02,  tempCoeff: 25,   hex: '#FFD700', textLight: false, glow: '#FFD700' },
  green:  { name: '綠色', engName: 'Green',  value: 5,    multiplier: 100000,      tolerance: 0.5,   tempCoeff: 20,   hex: '#008000', textLight: true,  glow: '#008000' },
  blue:   { name: '藍色', engName: 'Blue',   value: 6,    multiplier: 1000000,     tolerance: 0.25,  tempCoeff: 10,   hex: '#0000FF', textLight: true,  glow: '#0000FF' },
  violet: { name: '紫色', engName: 'Violet', value: 7,    multiplier: 10000000,    tolerance: 0.1,   tempCoeff: 5,    hex: '#EE82EE', textLight: false, glow: '#EE82EE' },
  grey:   { name: '灰色', engName: 'Grey',   value: 8,    multiplier: 100000000,   tolerance: 0.05,  tempCoeff: 1,    hex: '#808080', textLight: true,  glow: '#808080' },
  white:  { name: '白色', engName: 'White',  value: 9,    multiplier: 1000000000,  tolerance: null,  tempCoeff: null, hex: '#FFFFFF', textLight: false, glow: '#FFFFFF' },
  gold:   { name: '金色', engName: 'Gold',   value: null, multiplier: 0.1,         tolerance: 5,     tempCoeff: null, hex: '#CFB53B', textLight: false, glow: '#FFD700' },
  silver: { name: '銀色', engName: 'Silver', value: null, multiplier: 0.01,        tolerance: 10,    tempCoeff: null, hex: '#A6A6A6', textLight: false, glow: '#C0C0C0' }
};

// Keys in standard visual order for tables and controls
const COLOR_KEYS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white', 'gold', 'silver'];

// Standard E12 and E24 base mantissas
const E12_MANTISSAS = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
const E24_MANTISSAS = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];

// --- 2. GLOBAL APP STATE ---
let appState = {
  currentTab: 'calculator-view',
  bandsCount: 4,               // 4, 5, or 6
  activeBandIndex: 0,          // Currently active band tab in panel (0 to bandsCount-1)
  bandsColors: ['yellow', 'violet', 'red', 'gold', 'black', 'brown'], // 6 colors placeholders (default values)
  inputValue: '4.7k',
  
  // Trainer states
  quizScore: 0,
  quizTotal: 0,
  quizStreak: 0,
  quizMode: 'color-to-val',     // 'color-to-val' (read bands, guess value) or 'val-to-color' (read value, guess colors)
  quizCurrentQuestion: null
};

// --- 3. DOM ELEMENTS ---
const DOM = {
  tabs: document.querySelectorAll('.nav-tab'),
  views: document.querySelectorAll('.view-panel'),
  bandBtns: document.querySelectorAll('.band-btn'),
  valueInput: document.getElementById('resistor-value-input'),
  btnParse: document.getElementById('btn-parse-value'),
  btnClearInput: document.getElementById('btn-clear-input'),
  resultValue: document.getElementById('result-value'),
  resultUnit: document.getElementById('result-unit'),
  resultTolerance: document.getElementById('result-tolerance'),
  resultDetails: document.getElementById('result-details-text'),
  resultTempCoeffBox: document.getElementById('result-temp-coeff-box'),
  resultTempValue: document.getElementById('result-temp-value'),
  bandsBreakdown: document.getElementById('bands-breakdown-container'),
  eSeriesSuggestion: document.getElementById('e-series-suggestion'),
  smartInfoBox: document.getElementById('smart-info-box'),
  pickerTabs: document.getElementById('picker-tabs-container'),
  colorPalette: document.getElementById('color-palette-container'),
  cheatsheetTable: document.getElementById('cheatsheet-table').querySelector('tbody'),
  linkGotoCheatsheet: document.getElementById('link-goto-cheatsheet'),
  
  // Trainer elements
  quizScore: document.getElementById('quiz-score'),
  quizTotal: document.getElementById('quiz-total'),
  quizStreak: document.getElementById('quiz-streak'),
  quizOptions: document.getElementById('quiz-options-container'),
  quizQuestionTitle: document.getElementById('quiz-question-title'),
  quizQuestionSubtitle: document.getElementById('quiz-question-subtitle'),
  quizFeedbackBox: document.getElementById('quiz-feedback-box'),
  quizFeedbackMessage: document.getElementById('quiz-feedback-message'),
  btnNextQuestion: document.getElementById('btn-next-question'),
  btnResetQuiz: document.getElementById('btn-reset-quiz'),
  btnChangeQuizMode: document.getElementById('btn-change-quiz-mode'),
  
  // Main and Trainer SVG bands
  svgBands: [
    document.getElementById('svg-band-1'),
    document.getElementById('svg-band-2'),
    document.getElementById('svg-band-3'),
    document.getElementById('svg-band-4'),
    document.getElementById('svg-band-5'),
    document.getElementById('svg-band-6')
  ],
  quizSvgBands: [
    document.getElementById('quiz-svg-band-1'),
    document.getElementById('quiz-svg-band-2'),
    document.getElementById('quiz-svg-band-3'),
    document.getElementById('quiz-svg-band-4'),
    document.getElementById('quiz-svg-band-5'),
    document.getElementById('quiz-svg-band-6')
  ]
};

// --- 4. UTILITIES: CONVERTER ENGINE & MATH ---

/**
 * Smart String Notation Parser
 * Converts strings like "4.7k", "10M", "0R22", "1M5", "2.2", "470R" to an exact number.
 * Returns null if parsing fails.
 */
function parseResistanceString(str) {
  if (!str) return null;
  // Clean string
  let s = str.trim().toLowerCase().replace(/[\sΩohm]/g, '');
  if (s === '') return null;

  // Pattern 1: Inline letter notation like 4k7, 1M5, 0R22, 2R2
  const inlineMatch = s.match(/^(\d+)([rRkKmMgG])(\d+)$/);
  if (inlineMatch) {
    const valBefore = parseFloat(inlineMatch[1]);
    const unit = inlineMatch[2];
    const valAfterStr = inlineMatch[3];
    const valAfter = parseFloat(valAfterStr) / Math.pow(10, valAfterStr.length);
    const parsed = valBefore + valAfter;
    
    if (unit === 'r') return parsed;
    if (unit === 'k') return parsed * 1000;
    if (unit === 'm') return parsed * 1000000;
    if (unit === 'g') return parsed * 1000000000;
  }

  // Pattern 2: Normal notation with suffix at the end e.g. 4.7k, 100, 2.2m
  const suffixMatch = s.match(/^(\d+(\.\d+)?)([rRkKmMgG]?)$/);
  if (suffixMatch) {
    const num = parseFloat(suffixMatch[1]);
    const suffix = suffixMatch[3];
    
    if (!suffix || suffix === 'r') return num;
    if (suffix === 'k') return num * 1000;
    if (suffix === 'm') return num * 1000000;
    if (suffix === 'g') return num * 1000000000;
  }

  // Fallback: direct float
  const directFloat = parseFloat(s);
  return isNaN(directFloat) ? null : directFloat;
}

/**
 * Formats a raw resistance value into a standard readable Taiwanese Chinese string (e.g. 4.7 kΩ, 120 Ω)
 */
function formatResistance(val) {
  if (val === null || val === undefined || isNaN(val)) return '0 Ω';
  if (val >= 1000000000) {
    return `${parseFloat((val / 1000000000).toFixed(3))} GΩ`;
  }
  if (val >= 1000000) {
    return `${parseFloat((val / 1000000).toFixed(3))} MΩ`;
  }
  if (val >= 1000) {
    return `${parseFloat((val / 1000).toFixed(3))} kΩ`;
  }
  return `${parseFloat(val.toFixed(3))} Ω`;
}

/**
 * Rounds a value to standard significant digits
 * - 4-band: 2 sig digits
 * - 5-band/6-band: 3 sig digits
 */
function roundToSignificantDigits(value, count) {
  if (value <= 0) return 0;
  const exponent = Math.floor(Math.log10(value));
  const mantissa = value / Math.pow(10, exponent);
  let roundedMantissa = Math.round(mantissa * Math.pow(10, count - 1)) / Math.pow(10, count - 1);
  
  // Handle overflow, e.g. rounding 9.99 to 3 digits becomes 10.00
  if (roundedMantissa >= 10) {
    roundedMantissa /= 10;
    return roundedMantissa * Math.pow(10, exponent + 1);
  }
  return roundedMantissa * Math.pow(10, exponent);
}

/**
 * Checks if a value's mantissa is in E12 or E24 series
 */
function checkESeries(value) {
  if (value <= 0) return { isStandard: false, series: null, closest: null };
  const exponent = Math.floor(Math.log10(value));
  let mantissa = value / Math.pow(10, exponent);
  
  // Adjust mantissa to range [1.0, 10.0)
  mantissa = Math.round(mantissa * 100) / 100; // Round to 2 decimal places

  // Helper to find closest in a standard list
  const getClosest = (list, val) => {
    let closestVal = list[0];
    let minDiff = Math.abs(val - closestVal);
    for (let i = 1; i < list.length; i++) {
      let diff = Math.abs(val - list[i]);
      if (diff < minDiff) {
        minDiff = diff;
        closestVal = list[i];
      }
    }
    return closestVal;
  };

  const isE12 = E12_MANTISSAS.some(m => Math.abs(m - mantissa) < 0.01);
  const isE24 = E24_MANTISSAS.some(m => Math.abs(m - mantissa) < 0.01);
  
  const closestMantissa = getClosest(E24_MANTISSAS, mantissa);
  const closestValue = closestMantissa * Math.pow(10, exponent);

  if (isE12) return { isStandard: true, series: 'E12/E24', closest: value };
  if (isE24) return { isStandard: true, series: 'E24', closest: value };
  return { isStandard: false, series: null, closest: closestValue };
}

/**
 * Value to Color Bands conversion engine
 * Converts resistance, bands count, and tolerance color into corresponding bands.
 */
function convertValueToColors(value, count, toleranceColor = 'gold', tempCoeffColor = 'brown') {
  if (value === null || value < 0.01 || value > 999000000000) {
    return null;
  }

  // 1. Determine number of significant digits
  const sigCount = (count === 4) ? 2 : 3;

  // 2. Round the value to the correct significant digits
  const roundedValue = roundToSignificantDigits(value, sigCount);
  
  // 3. Extract mantissa and exponent
  const exponent = Math.floor(Math.log10(roundedValue));
  let mantissa = roundedValue / Math.pow(10, exponent);
  
  // Standardize mantissa and adjust exponent so mantissa is an integer of matching digit size
  // e.g. for 4700 with sigCount=2: mantissa = 4.7, exponent = 3.
  // We want digits 4 and 7, which is 47.
  // Integer mantissa = mantissa * 10^(sigCount-1) -> 4.7 * 10 = 47.
  // Multiplier = 10^(exponent - sigCount + 1) -> 10^(3 - 2 + 1) = 10^2 = 100.
  const intMantissa = Math.round(mantissa * Math.pow(10, sigCount - 1));
  const multiplierVal = Math.pow(10, exponent - sigCount + 1);

  // 4. Split digits
  const digitsStr = intMantissa.toString();
  const digitBands = [];
  for (let i = 0; i < sigCount; i++) {
    const dig = parseInt(digitsStr[i]);
    const colKey = Object.keys(COLOR_CONFIG).find(key => COLOR_CONFIG[key].value === dig);
    if (!colKey) return null;
    digitBands.push(colKey);
  }

  // 5. Multiplier Band
  // We find multiplier key in config
  let multKey = null;
  
  // Handle small floating multipliers: 0.1 (gold) and 0.01 (silver)
  // Let's do absolute error matching to avoid floating point issues
  const multMatch = Math.round(multiplierVal * 100) / 100;
  if (Math.abs(multMatch - 0.1) < 0.005) {
    multKey = 'gold';
  } else if (Math.abs(multMatch - 0.01) < 0.005) {
    multKey = 'silver';
  } else {
    // Normal integers
    multKey = Object.keys(COLOR_CONFIG).find(key => {
      return COLOR_CONFIG[key].multiplier !== null && Math.abs(COLOR_CONFIG[key].multiplier - multiplierVal) < 0.01;
    });
  }
  
  if (!multKey) return null;

  // 6. Build the final bands array
  const resultBands = [];
  
  // Push Digit bands
  digitBands.forEach(b => resultBands.push(b));
  // Push Multiplier band
  resultBands.push(multKey);
  // Push Tolerance band
  resultBands.push(toleranceColor);
  
  // If 6-band, push Temperature Coefficient
  if (count === 6) {
    resultBands.push(tempCoeffColor);
  }

  return {
    bands: resultBands,
    roundedValue: roundedValue
  };
}

/**
 * Color Bands to Value conversion engine
 * Converts bands array into numerical resistance value.
 */
function convertColorsToValue(bandsColors, count) {
  // Digit counts based on bands
  const sigCount = (count === 4) ? 2 : 3;
  
  // 1. Parse Digits
  let digitStr = '';
  for (let i = 0; i < sigCount; i++) {
    const colorVal = COLOR_CONFIG[bandsColors[i]].value;
    if (colorVal === null) return null; // Invalid digit color
    digitStr += colorVal.toString();
  }
  const digits = parseInt(digitStr);

  // 2. Parse Multiplier
  const multIndex = sigCount;
  const multValue = COLOR_CONFIG[bandsColors[multIndex]].multiplier;
  if (multValue === null) return null;

  // Calculate Value
  const value = digits * multValue;

  // 3. Parse Tolerance
  const tolIndex = sigCount + 1;
  const tolValue = COLOR_CONFIG[bandsColors[tolIndex]].tolerance;

  // 4. Parse Temp Coeff (for 6-band)
  let tempCoeffVal = null;
  if (count === 6) {
    const tempIndex = 5;
    tempCoeffVal = COLOR_CONFIG[bandsColors[tempIndex]].tempCoeff;
  }

  return {
    value: value,
    tolerance: tolValue,
    tempCoeff: tempCoeffVal
  };
}

// --- 5. UI CONTROLLERS & RENDERING ---

/**
 * Renders the color palette selector in the control panel
 * Filters colors that are not valid for the currently active band selection
 */
function renderColorPalette() {
  DOM.colorPalette.innerHTML = '';
  
  const bandIndex = appState.activeBandIndex;
  const count = appState.bandsCount;
  
  // Decide band type: 'digit', 'multiplier', 'tolerance', or 'tempCoeff'
  let bandType = 'digit';
  if (count === 4) {
    if (bandIndex === 2) bandType = 'multiplier';
    else if (bandIndex === 3) bandType = 'tolerance';
  } else if (count === 5) {
    if (bandIndex === 3) bandType = 'multiplier';
    else if (bandIndex === 4) bandType = 'tolerance';
  } else if (count === 6) {
    if (bandIndex === 3) bandType = 'multiplier';
    else if (bandIndex === 4) bandType = 'tolerance';
    else if (bandIndex === 5) bandType = 'tempCoeff';
  }

  COLOR_KEYS.forEach(key => {
    const color = COLOR_CONFIG[key];
    let isAllowed = true;
    let valLabel = '';

    // Check if color is allowed for this band type
    if (bandType === 'digit') {
      if (color.value === null) isAllowed = false; // Gold/Silver not allowed for digits
      else valLabel = color.value.toString();
    } else if (bandType === 'multiplier') {
      if (color.multiplier === null) isAllowed = false;
      else {
        if (color.multiplier >= 1e6) valLabel = `x${color.multiplier / 1e6}M`;
        else if (color.multiplier >= 1e3) valLabel = `x${color.multiplier / 1e3}k`;
        else valLabel = `x${color.multiplier}`;
      }
    } else if (bandType === 'tolerance') {
      if (color.tolerance === null) isAllowed = false;
      else valLabel = `±${color.tolerance}%`;
    } else if (bandType === 'tempCoeff') {
      if (color.tempCoeff === null) isAllowed = false;
      else valLabel = `${color.tempCoeff} ppm`;
    }

    const btn = document.createElement('button');
    btn.className = `color-choice-btn ${isAllowed ? '' : 'disabled'} ${appState.bandsColors[bandIndex] === key ? 'selected' : ''}`;
    btn.style.setProperty('--btn-color', color.hex);
    btn.innerHTML = `
      <span class="btn-color-name">${color.name}</span>
      <span class="btn-color-value">${isAllowed ? valLabel : 'N/A'}</span>
    `;

    if (isAllowed) {
      btn.addEventListener('click', () => {
        // Select color for active band
        appState.bandsColors[bandIndex] = key;
        
        // Recalculate
        const calculated = convertColorsToValue(appState.bandsColors, appState.bandsCount);
        if (calculated) {
          appState.inputValue = calculated.value.toString();
          DOM.valueInput.value = formatResistanceString(calculated.value);
        }
        
        updateUI();
      });
    }

    DOM.colorPalette.appendChild(btn);
  });
}

/**
 * Format raw resistance into simplified input-friendly string e.g. "4.7k" instead of "4700"
 */
function formatResistanceString(val) {
  if (val >= 1e6 && val % 1e5 === 0) return `${val / 1e6}M`;
  if (val >= 1e3 && val % 1e2 === 0) return `${val / 1e3}k`;
  return val.toString();
}

/**
 * Renders the small tab headings inside color band picker section
 */
function renderBandPickerTabs() {
  DOM.pickerTabs.innerHTML = '';
  const count = appState.bandsCount;

  for (let i = 0; i < count; i++) {
    let label = `第 ${i + 1} 環`;
    
    // Better contextual labels for each tab
    if (count === 4) {
      if (i === 0) label = '第一位';
      else if (i === 1) label = '第二位';
      else if (i === 2) label = '乘數環';
      else if (i === 3) label = '誤差環';
    } else if (count === 5) {
      if (i === 0) label = '第一位';
      else if (i === 1) label = '第二位';
      else if (i === 2) label = '第三位';
      else if (i === 3) label = '乘數環';
      else if (i === 4) label = '誤差環';
    } else if (count === 6) {
      if (i === 0) label = '第一位';
      else if (i === 1) label = '第二位';
      else if (i === 2) label = '第三位';
      else if (i === 3) label = '乘數環';
      else if (i === 4) label = '誤差環';
      else if (i === 5) label = '溫漂環';
    }

    const btn = document.createElement('button');
    btn.className = `picker-tab-btn ${appState.activeBandIndex === i ? 'active active-band-tab' : ''}`;
    btn.textContent = label;
    btn.addEventListener('click', () => {
      appState.activeBandIndex = i;
      // Re-render tabs and palette
      renderBandPickerTabs();
      renderColorPalette();
    });

    DOM.pickerTabs.appendChild(btn);
  }
}

/**
 * Renders the tabular breakdown in the visualizer card showing exactly what each band color means
 */
function renderBandsBreakdown() {
  DOM.bandsBreakdown.innerHTML = '';
  const count = appState.bandsCount;

  for (let i = 0; i < count; i++) {
    const colorKey = appState.bandsColors[i];
    const color = COLOR_CONFIG[colorKey];
    
    let title = `第 ${i + 1} 環`;
    let meaning = '';

    if (count === 4) {
      if (i === 0) { title = '第一環 (第一位有效數字)'; meaning = color.value; }
      else if (i === 1) { title = '第二環 (第二位有效數字)'; meaning = color.value; }
      else if (i === 2) { title = '第三環 (倍率乘數)'; meaning = `x ${formatResistance(color.multiplier)}`; }
      else if (i === 3) { title = '第四環 (誤差值)'; meaning = `±${color.tolerance}%`; }
    } else if (count === 5) {
      if (i === 0) { title = '第一環 (第一位有效數字)'; meaning = color.value; }
      else if (i === 1) { title = '第二環 (第二位有效數字)'; meaning = color.value; }
      else if (i === 2) { title = '第三環 (第三位有效數字)'; meaning = color.value; }
      else if (i === 3) { title = '第四環 (倍率乘數)'; meaning = `x ${formatResistance(color.multiplier)}`; }
      else if (i === 4) { title = '第五環 (誤差值)'; meaning = `±${color.tolerance}%`; }
    } else if (count === 6) {
      if (i === 0) { title = '第一環 (第一位有效數字)'; meaning = color.value; }
      else if (i === 1) { title = '第二環 (第二位有效數字)'; meaning = color.value; }
      else if (i === 2) { title = '第三環 (第三位有效數字)'; meaning = color.value; }
      else if (i === 3) { title = '第四環 (倍率乘數)'; meaning = `x ${formatResistance(color.multiplier)}`; }
      else if (i === 4) { title = '第五環 (誤差值)'; meaning = `±${color.tolerance}%`; }
      else if (i === 5) { title = '第六環 (溫度係數)'; meaning = `${color.tempCoeff} ppm/K`; }
    }

    const row = document.createElement('div');
    row.className = 'breakdown-row';
    row.style.setProperty('--glow-color', color.glow);
    row.innerHTML = `
      <div class="breakdown-title-group">
        <span class="breakdown-color-dot" style="background-color: ${color.hex};"></span>
        <span class="breakdown-label">${title}: <strong style="color:${color.hex === '#FFFFFF' ? '#ffffff' : color.hex}; filter: brightness(1.2)">${color.name}</strong></span>
      </div>
      <span class="breakdown-val">${meaning}</span>
    `;

    // Visual hover connection between breakdown list and SVG bands
    row.addEventListener('mouseenter', () => {
      DOM.svgBands[i].style.filter = `brightness(1.4) drop-shadow(0 0 8px ${color.glow})`;
      DOM.svgBands[i].style.transform = 'scaleY(1.05)';
    });
    row.addEventListener('mouseleave', () => {
      DOM.svgBands[i].style.filter = 'url(#bandShadow)';
      DOM.svgBands[i].style.transform = 'scaleY(1)';
    });

    DOM.bandsBreakdown.appendChild(row);
  }
}

/**
 * Updates the 3D SVG graphic band positions and colors dynamically
 */
function updateSVGResistor() {
  const count = appState.bandsCount;
  
  // Coordinates mapping
  const positions = {
    4: [185, 230, 295, 405],
    5: [185, 225, 265, 315, 405],
    6: [185, 220, 255, 295, 355, 405]
  };

  const activePositions = positions[count];

  for (let i = 0; i < 6; i++) {
    const bandElement = DOM.svgBands[i];
    if (i < count) {
      const colorKey = appState.bandsColors[i];
      const color = COLOR_CONFIG[colorKey];
      
      bandElement.style.display = 'block';
      bandElement.setAttribute('x', activePositions[i]);
      bandElement.setAttribute('fill', color.hex);
    } else {
      bandElement.style.display = 'none';
    }
  }

  // Smooth body color adjustment based on bands
  // E.g., Metal film 5/6 bands are blue `#8ed6ff`, carbon film 4 bands can be beige `#eedebb`
  const bodyShape = document.getElementById('resistor-base-shape');
  const gradientBase = document.getElementById('bodyGradient');
  if (count === 4) {
    // Elegant Carbon beige
    gradientBase.children[0].setAttribute('stop-color', '#eedebb');
    gradientBase.children[1].setAttribute('stop-color', '#fff9f0');
    gradientBase.children[2].setAttribute('stop-color', '#e3ccaa');
    gradientBase.children[3].setAttribute('stop-color', '#cbab84');
    gradientBase.children[4].setAttribute('stop-color', '#ac8859');
  } else {
    // Metal blue
    gradientBase.children[0].setAttribute('stop-color', '#8ed6ff');
    gradientBase.children[1].setAttribute('stop-color', '#bce6ff');
    gradientBase.children[2].setAttribute('stop-color', '#70c5ff');
    gradientBase.children[3].setAttribute('stop-color', '#3faeff');
    gradientBase.children[4].setAttribute('stop-color', '#1b8ee6');
  }
}

/**
 * Updates the main calculated outputs, warnings, and standard suggestions
 */
function updateUI() {
  // 1. Render interactive SVG
  updateSVGResistor();

  // 2. Calculate values from bands
  const calculated = convertColorsToValue(appState.bandsColors, appState.bandsCount);
  
  if (calculated) {
    const formatted = formatResistance(calculated.value);
    
    // Set text display
    const spaceIndex = formatted.indexOf(' ');
    DOM.resultValue.textContent = formatted.slice(0, spaceIndex);
    DOM.resultUnit.textContent = formatted.slice(spaceIndex + 1);
    DOM.resultTolerance.textContent = `±${calculated.tolerance}%`;
    
    let detailMsg = `${calculated.value.toLocaleString('zh-TW')} 歐姆 (${appState.bandsCount} 環電阻)。`;
    DOM.resultDetails.textContent = detailMsg;

    // Show/hide temperature coefficient
    if (appState.bandsCount === 6) {
      DOM.resultTempCoeffBox.style.display = 'block';
      DOM.resultTempValue.textContent = `${calculated.tempCoeff} ppm/K`;
    } else {
      DOM.resultTempCoeffBox.style.display = 'none';
    }

    // 3. Standard E-series matching advice
    const check = checkESeries(calculated.value);
    DOM.smartInfoBox.style.display = 'block';
    
    if (check.isStandard) {
      DOM.eSeriesSuggestion.innerHTML = `
        <i class="fa-solid fa-circle-check text-success"></i> 
        這是標準的 <strong>${check.series}</strong> 規格化電阻阻值。
      `;
      DOM.smartInfoBox.style.background = 'rgba(16, 185, 129, 0.05)';
      DOM.smartInfoBox.style.borderColor = 'rgba(16, 185, 129, 0.15)';
    } else {
      const formattedClosest = formatResistance(check.closest);
      DOM.eSeriesSuggestion.innerHTML = `
        <i class="fa-solid fa-triangle-exclamation text-warning"></i> 
        此阻值非標準 E-系列，市面上可能難以購買。最接近的標準 <strong>E24</strong> 阻值為 <strong>${formattedClosest}</strong>。
      `;
      DOM.smartInfoBox.style.background = 'rgba(245, 158, 11, 0.05)';
      DOM.smartInfoBox.style.borderColor = 'rgba(245, 158, 11, 0.15)';
    }
  }

  // 4. Render panels
  renderBandPickerTabs();
  renderColorPalette();
  renderBandsBreakdown();
}

/**
 * Handle user parsing of typed string value
 */
function handleTextValueParse() {
  const inputStr = DOM.valueInput.value;
  const parsedValue = parseResistanceString(inputStr);

  if (parsedValue === null || parsedValue <= 0) {
    // Visual error shake
    DOM.valueInput.style.borderColor = 'var(--accent-danger)';
    DOM.valueInput.style.boxShadow = '0 0 12px rgba(239, 68, 68, 0.3)';
    setTimeout(() => {
      DOM.valueInput.style.borderColor = '';
      DOM.valueInput.style.boxShadow = '';
    }, 1500);
    
    // Set message
    DOM.smartInfoBox.style.display = 'block';
    DOM.eSeriesSuggestion.innerHTML = `<i class="fa-solid fa-circle-xmark text-danger" style="color:var(--accent-danger)"></i> 無法解析該數值，請輸入如 "4.7k", "10M", "0.22", "330" 等標準阻值！`;
    DOM.smartInfoBox.style.background = 'rgba(239, 68, 68, 0.05)';
    DOM.smartInfoBox.style.borderColor = 'rgba(239, 68, 68, 0.15)';
    return;
  }

  // Run conversion to color bands
  const currentTolKey = appState.bandsColors[appState.bandsCount === 4 ? 3 : 4];
  const currentTempKey = appState.bandsColors[5] || 'brown';
  
  const converted = convertValueToColors(parsedValue, appState.bandsCount, currentTolKey, currentTempKey);
  
  if (converted) {
    appState.bandsColors = converted.bands;
    appState.inputValue = parsedValue.toString();
    updateUI();
  } else {
    DOM.smartInfoBox.style.display = 'block';
    DOM.eSeriesSuggestion.innerHTML = `<i class="fa-solid fa-circle-xmark text-danger" style="color:var(--accent-danger)"></i> 數值超出色碼表示範圍 (0.01 Ω 至 999 GΩ)。`;
    DOM.smartInfoBox.style.background = 'rgba(239, 68, 68, 0.05)';
    DOM.smartInfoBox.style.borderColor = 'rgba(239, 68, 68, 0.15)';
  }
}

// --- 6. VIEW 2: CHEAT SHEET TABLE GENERATION ---
function generateCheatSheetTable() {
  DOM.cheatsheetTable.innerHTML = '';
  
  COLOR_KEYS.forEach(key => {
    const color = COLOR_CONFIG[key];
    const row = document.createElement('tr');
    
    // Format cell values
    const digitText = color.value !== null ? color.value : '-';
    
    let multiplierText = '-';
    if (color.multiplier !== null) {
      if (color.multiplier >= 1e9) multiplierText = `10<sup>9</sup> (1 G)`;
      else if (color.multiplier >= 1e6) multiplierText = `10<sup>6</sup> (1 M)`;
      else if (color.multiplier >= 1e3) multiplierText = `10<sup>3</sup> (1 k)`;
      else if (color.multiplier === 1) multiplierText = `10<sup>0</sup> (1)`;
      else if (color.multiplier === 0.1) multiplierText = `10<sup>-1</sup> (0.1)`;
      else if (color.multiplier === 0.01) multiplierText = `10<sup>-2</sup> (0.01)`;
      else multiplierText = color.multiplier.toString();
    }

    const toleranceText = color.tolerance !== null ? `±${color.tolerance}%` : '-';
    const tempText = color.tempCoeff !== null ? `${color.tempCoeff} ppm/K` : '-';

    row.innerHTML = `
      <td class="color-cell">
        <span class="color-preview-block" style="--cell-color: ${color.hex}"></span>
        <span>${color.name} (${color.engName})</span>
      </td>
      <td><span class="${color.value !== null ? 'table-highlight' : ''}">${digitText}</span></td>
      <td><span class="${color.value !== null ? 'table-highlight' : ''}">${digitText}</span></td>
      <td><span class="${color.multiplier !== null ? 'table-highlight' : ''}">${multiplierText}</span></td>
      <td><span class="${color.tolerance !== null ? 'table-highlight' : ''}">${toleranceText}</span></td>
      <td><span class="${color.tempCoeff !== null ? 'table-highlight' : ''}">${tempText}</span></td>
    `;
    DOM.cheatsheetTable.appendChild(row);
  });
}

// --- 7. VIEW 3: TRAINER (QUIZ GAME) ENGINE ---

/**
 * Generates a randomized resistor question
 */
function generateQuizQuestion() {
  // Hide feedback, enable options
  DOM.quizFeedbackBox.style.display = 'none';

  // 1. Choose a random number of bands (4 or 5)
  const isFiveBand = Math.random() > 0.5;
  const bandsCount = isFiveBand ? 5 : 4;

  // 2. Generate a standard E12/E24 resistor value
  const mantissa = E24_MANTISSAS[Math.floor(Math.random() * E24_MANTISSAS.length)];
  // Exponential ranges from 0 (1 ohm) to 6 (mega ohms)
  const exponent = Math.floor(Math.random() * 6);
  const correctValue = mantissa * Math.pow(10, exponent);

  // Pick a random valid tolerance color
  const tolOptions = ['gold', 'silver', 'brown', 'red'];
  const tolColor = tolOptions[Math.floor(Math.random() * tolOptions.length)];

  // Convert to bands
  const bandInfo = convertValueToColors(correctValue, bandsCount, tolColor);
  if (!bandInfo) {
    // Retry if fails
    generateQuizQuestion();
    return;
  }

  // Set current question state
  appState.quizCurrentQuestion = {
    value: correctValue,
    bands: bandInfo.bands,
    bandsCount: bandsCount,
    toleranceColor: tolColor,
    toleranceValue: COLOR_CONFIG[tolColor].tolerance
  };

  // Render question SVG
  updateQuizResistorSVG(bandInfo.bands, bandsCount);

  // Generate 4 randomized options
  const options = new Set();
  options.add(correctValue);

  while (options.size < 4) {
    // Create random distractor nearby in E24
    const randMant = E24_MANTISSAS[Math.floor(Math.random() * E24_MANTISSAS.length)];
    // Make exponent similar
    const expOffset = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
    const randExp = Math.max(0, Math.min(6, exponent + expOffset));
    const distractorVal = randMant * Math.pow(10, randExp);
    options.add(distractorVal);
  }

  // Convert to array and shuffle
  const optionsArray = Array.from(options).sort(() => Math.random() - 0.5);

  // Populate options buttons
  DOM.quizOptions.innerHTML = '';
  
  if (appState.quizMode === 'color-to-val') {
    DOM.quizQuestionTitle.textContent = '請問上方這顆電阻的阻值是多少？';
    DOM.quizQuestionSubtitle.textContent = `（${bandsCount} 環電阻：請讀取色環並選出正確答案）`;
    
    optionsArray.forEach(val => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = formatResistance(val);
      btn.addEventListener('click', () => handleQuizAnswer(val, btn));
      DOM.quizOptions.appendChild(btn);
    });
  } else {
    // Value to color code: Shows value, user guesses color order
    DOM.quizQuestionTitle.textContent = `欲取得阻值為 ${formatResistance(correctValue)} 的電阻，對應色碼應為？`;
    DOM.quizQuestionSubtitle.textContent = `（${bandsCount} 環電阻，誤差為 ±${COLOR_CONFIG[tolColor].tolerance}%）`;
    
    // Hide resistor colors in trainer SVG (grey placeholder leads to make them guess from text)
    updateQuizResistorSVG(['grey', 'grey', 'grey', 'grey', 'grey', 'grey'], bandsCount);

    // Options are arrays of color name strings
    const correctColorsStr = bandInfo.bands.map(b => COLOR_CONFIG[b].name).join(' - ');
    
    const colorOptions = new Set();
    colorOptions.add(correctColorsStr);

    while (colorOptions.size < 4) {
      // Pick random values to convert to color strings
      const randMant = E24_MANTISSAS[Math.floor(Math.random() * E24_MANTISSAS.length)];
      const randExp = Math.max(0, Math.min(6, exponent + (Math.floor(Math.random() * 3) - 1)));
      const distractorVal = randMant * Math.pow(10, randExp);
      const randTol = tolOptions[Math.floor(Math.random() * tolOptions.length)];
      const distractorBands = convertValueToColors(distractorVal, bandsCount, randTol);
      if (distractorBands) {
        colorOptions.add(distractorBands.bands.map(b => COLOR_CONFIG[b].name).join(' - '));
      }
    }

    const colorOptionsArray = Array.from(colorOptions).sort(() => Math.random() - 0.5);

    colorOptionsArray.forEach(colStr => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.style.fontSize = '0.9rem';
      btn.textContent = colStr;
      btn.addEventListener('click', () => handleQuizAnswer(colStr, btn, correctColorsStr));
      DOM.quizOptions.appendChild(btn);
    });
  }
}

/**
 * Renders the resistor graphic in Quiz card
 */
function updateQuizResistorSVG(bands, count) {
  const positions = {
    4: [185, 230, 295, 405],
    5: [185, 225, 265, 315, 405],
    6: [185, 220, 255, 295, 355, 405]
  };

  const activePositions = positions[count] || positions[4];

  for (let i = 0; i < 6; i++) {
    const bandElement = DOM.quizSvgBands[i];
    if (i < count) {
      const colorKey = bands[i] || 'grey';
      const color = COLOR_CONFIG[colorKey] || { hex: '#cccccc' };
      
      bandElement.style.display = 'block';
      bandElement.setAttribute('x', activePositions[i]);
      bandElement.setAttribute('fill', color.hex);
    } else {
      bandElement.style.display = 'none';
    }
  }
}

/**
 * Handle click on quiz options
 */
function handleQuizAnswer(selectedValue, chosenBtn, correctValueOverride = null) {
  const isColorsMode = appState.quizMode === 'val-to-color';
  const correctValue = isColorsMode ? correctValueOverride : appState.quizCurrentQuestion.value;
  const isCorrect = selectedValue === correctValue;

  // Disable all options
  const optionBtns = DOM.quizOptions.querySelectorAll('.option-btn');
  optionBtns.forEach(btn => {
    btn.classList.add('disabled');
    
    // Highlight correct answer
    const btnVal = isColorsMode ? btn.textContent : parseResistanceString(btn.textContent.replace('Ω', ''));
    
    if (btn.textContent === correctValue || btnVal === correctValue) {
      btn.classList.add('correct');
    }
  });

  // Handle Score States
  appState.quizTotal++;
  if (isCorrect) {
    appState.quizScore++;
    appState.quizStreak++;
    
    chosenBtn.classList.add('correct');
    
    // Set feedback text
    DOM.quizFeedbackMessage.className = 'feedback-message correct-text';
    DOM.quizFeedbackMessage.innerHTML = `<i class="fa-solid fa-circle-check"></i> 答對了！非常優秀！目前連對 ${appState.quizStreak} 題！`;
  } else {
    appState.quizStreak = 0;
    chosenBtn.classList.add('wrong');
    
    // Set feedback text
    DOM.quizFeedbackMessage.className = 'feedback-message wrong-text';
    
    let correctDisplay = '';
    if (isColorsMode) {
      correctDisplay = correctValue;
    } else {
      correctDisplay = formatResistance(correctValue);
    }
    DOM.quizFeedbackMessage.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> 答錯了，再接再厲！正確答案應為: <strong>${correctDisplay}</strong>`;
  }

  // Update visual scores
  DOM.quizScore.textContent = appState.quizScore;
  DOM.quizTotal.textContent = appState.quizTotal;
  DOM.quizStreak.innerHTML = `${appState.quizStreak} ${appState.quizStreak > 0 ? '<i class="fa-solid fa-fire icon-streak" style="color: #ff9f43;"></i>' : ''}`;

  // Reveal correct colors if it was value guessing mode
  if (isColorsMode) {
    const trueBands = appState.quizCurrentQuestion.bands;
    updateQuizResistorSVG(trueBands, appState.quizCurrentQuestion.bandsCount);
  }

  // Show Next Question button
  DOM.quizFeedbackBox.style.display = 'flex';
}

// --- 8. EVENTS & INITIALIZATION ---

/**
 * Configures all navigation tabs click triggers
 */
function initNavigation() {
  DOM.tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // 1. Remove active states from tabs & panels
      DOM.tabs.forEach(t => t.classList.remove('active'));
      DOM.views.forEach(v => v.classList.remove('active'));

      // 2. Add active state to clicked tab
      tab.classList.add('active');
      const targetViewId = tab.getAttribute('data-target');
      document.getElementById(targetViewId).classList.add('active');
      
      appState.currentTab = targetViewId;
      
      // Auto trigger special panels load
      if (targetViewId === 'cheatsheet-view') {
        generateCheatSheetTable();
      } else if (targetViewId === 'trainer-view') {
        generateQuizQuestion();
      }
    });
  });

  // Footer / other page links redirection helper
  DOM.linkGotoCheatsheet.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('tab-cheatsheet').click();
  });
}

/**
 * Setup main event listeners on controls
 */
function initEventListeners() {
  // Band Buttons Switcher
  DOM.bandBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      DOM.bandBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const newBands = parseInt(btn.getAttribute('data-bands'));
      appState.bandsCount = newBands;
      appState.activeBandIndex = 0; // Reset active picking index
      
      // Recalculate color values based on current input
      const parsed = parseResistanceString(DOM.valueInput.value);
      if (parsed) {
        const tolColor = appState.bandsColors[newBands === 4 ? 3 : 4] || 'gold';
        const tempColor = appState.bandsColors[5] || 'brown';
        const converted = convertValueToColors(parsed, newBands, tolColor, tempColor);
        if (converted) {
          appState.bandsColors = converted.bands;
        }
      }

      updateUI();
    });
  });

  // Value submission listeners
  DOM.btnParse.addEventListener('click', handleTextValueParse);
  DOM.valueInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleTextValueParse();
    }
  });

  // Clear Input helper
  DOM.btnClearInput.addEventListener('click', () => {
    DOM.valueInput.value = '';
    DOM.valueInput.focus();
  });

  // Trainer triggers
  DOM.btnNextQuestion.addEventListener('click', generateQuizQuestion);
  DOM.btnResetQuiz.addEventListener('click', () => {
    appState.quizScore = 0;
    appState.quizTotal = 0;
    appState.quizStreak = 0;
    DOM.quizScore.textContent = '0';
    DOM.quizTotal.textContent = '0';
    DOM.quizStreak.textContent = '0';
    generateQuizQuestion();
  });

  DOM.btnChangeQuizMode.addEventListener('click', () => {
    appState.quizMode = appState.quizMode === 'color-to-val' ? 'val-to-color' : 'color-to-val';
    const activeLabel = appState.quizMode === 'color-to-val' ? '切換：猜色碼模式' : '切換：猜阻值模式';
    DOM.btnChangeQuizMode.innerHTML = `<i class="fa-solid fa-shuffle"></i> ${activeLabel}`;
    generateQuizQuestion();
  });
}

// Start Web App
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initEventListeners();
  updateUI();
});
