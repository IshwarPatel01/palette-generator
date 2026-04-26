// 1. Elements pakdo
const paletteEl = document.getElementById('palette');
const generateBtn = document.getElementById('generate');
const saveBtn = document.getElementById('save-btn');
const savedList = document.getElementById('saved-list');

// Global state
let savedPalettes = [];
let currentColors = [];

// 2. Random number min se max ke beech
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

// 3. HSL values ko hex color mein convert karo
// H = hue (0-360), S = saturation (0-100), L = lightness (0-100)
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '00');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// 4. Mode ke hisaab se 5 colors generate karo
function generateByMode(mode) {
  const baseH = rand(0, 360); // ek base hue — sabhi colors iske around banenge
  const colors = [];

  if (mode === 'random') {
    // Har color completely random
    for (let i = 0; i < 5; i++)
      colors.push(hslToHex(rand(0, 360), rand(50, 90), rand(35, 70)));

  } else if (mode === 'analogous') {
    // Base hue se thoda thoda shift — colors ek doosre ke close lagte hain
    for (let i = 0; i < 5; i++)
      colors.push(hslToHex((baseH + i * 28) % 360, rand(55, 85), rand(38, 65)));

  } else if (mode === 'complementary') {
    // Ek color aur uska opposite (180 degree) — contrast wala palette
    for (let i = 0; i < 5; i++) {
      const h = i % 2 === 0 ? (baseH + i * 15) % 360 : (baseH + 180 + i * 10) % 360;
      colors.push(hslToHex(h, rand(55, 85), rand(38, 62)));
    }

  } else if (mode === 'pastel') {
    // Lightness high — isliye soft, light colors
    for (let i = 0; i < 5; i++)
      colors.push(hslToHex((baseH + i * 40) % 360, rand(40, 65), rand(72, 88)));

  } else if (mode === 'dark') {
    // Lightness low — isliye moody, dark colors
    for (let i = 0; i < 5; i++)
      colors.push(hslToHex((baseH + i * 35) % 360, rand(20, 60), rand(8, 28)));

  } else if (mode === 'neon') {
    // Saturation 100% — full intensity, bright neon colors
    for (let i = 0; i < 5; i++)
      colors.push(hslToHex((baseH + i * 55) % 360, 100, rand(50, 62)));
  }

  return colors;
}

// 5. Colors ko screen pe dikhaao
function render(colors) {
  paletteEl.innerHTML = ''; // pehle screen clear karo
  currentColors = [];       // array bhi reset karo

  // Agar koi colors nahi aaye bahar se — dropdown se mode lo aur generate karo
  // Agar aaye — jaise saved palette click hua — toh wahi use karo
  if (!colors) {
    const mode = document.getElementById('mode').value;
    colors = generateByMode(mode);
  }

  // Har color ke liye ek swatch banao
  colors.forEach(hex => {
    const swatch = document.createElement('div');
    swatch.className = 'swatch';
    swatch.style.background = hex;

    // Hex label — neeche dikhega hover pe
    const label = document.createElement('span');
    label.className = 'hex-label';
    label.textContent = hex;

    // Copied text — click pe center mein aayega
    const copied = document.createElement('span');
    copied.className = 'copied-hex';
    copied.textContent = 'Copied!';
    copied.style.opacity = '0'; // default hidden

    swatch.appendChild(copied);
    swatch.appendChild(label);

    // Click pe hex copy karo aur "Copied!" 1 second ke liye dikhaao
    swatch.addEventListener('click', () => {
      navigator.clipboard.writeText(hex);
      copied.style.opacity = '1';
      setTimeout(() => { copied.style.opacity = '0'; }, 1000);
    });

    paletteEl.appendChild(swatch);
    currentColors.push(hex); // save ke liye track karo
  });
}

// 6. Save button — current palette save karo
saveBtn.addEventListener('click', () => {
  if (currentColors.length === 0) return; // kuch nahi hai toh kuch mat karo
  savedPalettes.unshift([...currentColors]); // copy banake array ke shuru mein daalo
  renderSaved(); // screen update karo
});

// 7. Saved palettes screen pe dikhaao
function renderSaved() {
  savedList.innerHTML = ''; // pehle clear karo

  savedPalettes.forEach(palette => {
    // Har saved palette ke liye ek row banao
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.height = '52px';
    row.style.borderRadius = '8px';
    row.style.overflow = 'hidden';
    row.style.marginBottom = '10px';
    row.style.cursor = 'pointer';

    // Har color ka chhota block row mein daalo
    palette.forEach(hex => {
      const mini = document.createElement('div');
      mini.style.flex = '1';
      mini.style.background = hex;
      row.appendChild(mini);
    });

    // Click pe woh palette reload ho
    row.addEventListener('click', () => render(palette));
    savedList.appendChild(row);
  });
}

// 8. Generate button
generateBtn.addEventListener('click', () => render());

// 9. Page load pe ek baar chalao
render();