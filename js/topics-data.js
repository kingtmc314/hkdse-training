/**
 * HKDSE Mathematics Compulsory Part — 15 Core Topics Data Module
 * Preserves all 45 step-by-step animated worked examples, 77 SVG diagrams,
 * and 60 parametric question generators, plus official syllabus strands & formulas.
 */
(function (global) {
  'use strict';

  // =========================================================================
  // MATH & RANDOMIZATION UTILITIES
  // =========================================================================
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { [a, b] = [b, a % b]; }
    return a || 1;
  }
  function fmtFrac(num, den) {
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    num /= g; den /= g;
    if (den === 1) return `${num}`;
    return `\\dfrac{${num}}{${den}}`;
  }
  function shuffleOptions(correct, distractors) {
    const seen = new Set([correct]);
    const pool = [correct];
    for (const d of distractors) {
      if (!seen.has(d)) { seen.add(d); pool.push(d); }
      if (pool.length === 4) break;
    }
    let pad = 1;
    while (pool.length < 4) {
      const cand = `${correct} + ${pad++}`;
      if (!seen.has(cand)) { seen.add(cand); pool.push(cand); }
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return { choices: pool, answer: correct };
  }

  // =========================================================================
  // OFFICIAL HKDSE SYLLABUS STRANDS
  // =========================================================================
  const STRANDS = [
    {
      id: 'all',
      label: { zh: '全部課題', en: 'All Topics' },
      short: { zh: '全部', en: 'All' },
      accent: 'indigo'
    },
    {
      id: 'algebra',
      label: { zh: '數與代數', en: 'Number & Algebra' },
      short: { zh: '數與代數', en: 'Algebra' },
      accent: 'indigo'
    },
    {
      id: 'geometry',
      label: { zh: '度量、圖形與空間', en: 'Measures, Shape & Space' },
      short: { zh: '度量空間', en: 'Geometry' },
      accent: 'emerald'
    },
    {
      id: 'data',
      label: { zh: '數據處理', en: 'Data Handling' },
      short: { zh: '數據處理', en: 'Data' },
      accent: 'amber'
    }
  ];

  const STRAND_BY_TOPIC = {
    "indices": "algebra",
    "factorization": "algebra",
    "subject": "algebra",
    "rounding": "algebra",
    "fractions": "algebra",
    "ratio": "algebra",
    "variation": "algebra",
    "polynomials": "algebra",
    "statistics": "data",
    "mensuration": "geometry",
    "probability": "data",
    "sequences": "algebra",
    "trigonometry": "geometry",
    "percentage": "algebra",
    "errors": "geometry"
  };

  // =========================================================================
  // HKDSE FORMULA QUICK REFERENCE (LOCKED DURING PROCTORED EXAMS)
  // =========================================================================
  const FORMULA_SHEET = [
    {
      strand: 'algebra',
      title: { zh: '指數與因式分解', en: 'Indices & Factorization' },
      items: [
        { name: { zh: '指數律', en: 'Index Laws' }, tex: 'a^m \\cdot a^n = a^{m+n},\\quad (a^m)^n = a^{mn},\\quad a^{-n} = \\dfrac{1}{a^n}' },
        { name: { zh: '平方差公式', en: 'Difference of Squares' }, tex: 'a^2 - b^2 = (a + b)(a - b)' },
        { name: { zh: '完全平方公式', en: 'Perfect Square' }, tex: '(a \\pm b)^2 = a^2 \\pm 2ab + b^2' }
      ]
    },
    {
      strand: 'algebra',
      title: { zh: '多項式與數列', en: 'Polynomials & Sequences' },
      items: [
        { name: { zh: '餘式與因式定理', en: 'Remainder & Factor Theorems' }, tex: 'f(x) \\div (ax-b) \\Rightarrow R = f\\!\\left(\\dfrac{b}{a}\\right)' },
        { name: { zh: '等差數列 (AS)', en: 'Arithmetic Sequence' }, tex: 'T(n) = a + (n-1)d,\\quad S(n) = \\dfrac{n}{2}[2a + (n-1)d]' },
        { name: { zh: '等比數列 (GS)', en: 'Geometric Sequence' }, tex: 'T(n) = ar^{n-1},\\quad S(\\infty) = \\dfrac{a}{1-r}\\;(|r|<1)' }
      ]
    },
    {
      strand: 'algebra',
      title: { zh: '變分與百分法', en: 'Variation & Percentages' },
      items: [
        { name: { zh: '部分變分', en: 'Partial Variation' }, tex: 'y = k_1 + k_2 x\\quad (k_1, k_2 \\neq 0)' },
        { name: { zh: '複利息公式', en: 'Compound Interest' }, tex: 'A = P\\!\\left(1 + \\dfrac{r\\%}{k}\\right)^{nk}' },
        { name: { zh: '買賣利潤與折扣', en: 'Profit & Discount' }, tex: '\\text{售價} = \\text{標價}(1 - d\\%) = \\text{成本}(1 + p\\%)' }
      ]
    },
    {
      strand: 'geometry',
      title: { zh: '求積法與誤差', en: 'Mensuration & Errors' },
      items: [
        { name: { zh: '扇形弧長與面積', en: 'Arc & Sector Area' }, tex: '\\ell = 2\\pi r \\cdot \\dfrac{\\theta}{360^\\circ},\\quad A = \\pi r^2 \\cdot \\dfrac{\\theta}{360^\\circ}' },
        { name: { zh: '相似圖形比例', en: 'Similar Figures Ratio' }, tex: '\\dfrac{A_1}{A_2} = \\left(\\dfrac{l_1}{l_2}\\right)^2,\\quad \\dfrac{V_1}{V_2} = \\left(\\dfrac{l_1}{l_2}\\right)^3' },
        { name: { zh: '最大絕對誤差', en: 'Max Absolute Error' }, tex: '\\text{Max Abs Error} = \\dfrac{1}{2} \\times \\text{量度準確度}' }
      ]
    },
    {
      strand: 'geometry',
      title: { zh: '平面三角學 (2D)', en: '2D Trigonometry' },
      items: [
        { name: { zh: '正弦公式', en: 'Sine Formula' }, tex: '\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C}' },
        { name: { zh: '餘弦公式', en: 'Cosine Formula' }, tex: 'c^2 = a^2 + b^2 - 2ab\\cos C' },
        { name: { zh: '三角形面積', en: 'Area of Triangle' }, tex: '\\text{Area} = \\dfrac{1}{2}ab\\sin C' }
      ]
    },
    {
      strand: 'data',
      title: { zh: '統計與概率', en: 'Statistics & Probability' },
      items: [
        { name: { zh: '線性變換 y = ax + b', en: 'Linear Change y = ax + b' }, tex: '\\sigma_y = |a|\\sigma_x,\\quad \\text{Var}(y) = a^2\\text{Var}(x)' },
        { name: { zh: '排列與組合', en: 'Permutation & Combination' }, tex: 'P^n_r = \\dfrac{n!}{(n-r)!},\\quad C^n_r = \\dfrac{n!}{r!(n-r)!}' }
      ]
    }
  ];

  // =========================================================================
  // ALL 15 HKDSE CORE TOPICS
  // =========================================================================
  const TOPICS = [
  // -----------------------------------------------------------------------
  // TOPIC 01: 整數的指數 Laws of Integer Indices
  // -----------------------------------------------------------------------
  {
    id: 'indices',
    num: '01',
    title: { zh: '整數的指數', en: 'Laws of Integer Indices' },
    tag: { zh: '甲部(1) 必考第1題', en: 'Paper 1 Q1 Must-Have' },
    subtitle: {
      zh: '掌握正負指數律、不同質數底數分解及括號負係數乘方，答案必須以正指數表示。',
      en: 'Master integral index laws, prime base conversion, and negative coefficient powers with positive indices.'
    },
    examples: [
      {
        name: { zh: '基礎：分式負指數化簡', en: 'Foundation: Negative Indices' },
        prompt: {
          zh: '化簡 $\\dfrac{(x^3 y^{-2})^4}{x^{-5} y^2}$，並以正指數表示答案。',
          en: 'Simplify $\\dfrac{(x^3 y^{-2})^4}{x^{-5} y^2}$ and express your answer with positive indices.'
        },
        steps: [
          {
            title: { zh: '步驟 1：括號內外指數相乘 $(a^m)^n = a^{mn}$', en: 'Step 1: Multiply outer exponent into brackets $(a^m)^n = a^{mn}$' },
            math: '$$= \\frac{\\color{#38bdf8}{x^{3 \\times 4}} \\; \\color{#f472b6}{y^{-2 \\times 4}}}{x^{-5} y^2} = \\frac{\\color{#38bdf8}{x^{12}} \\; \\color{#f472b6}{y^{-8}}}{x^{-5} y^2}$$',
            tip: { zh: '括號外的 $4$ 次方要同時乘入 $x^3$ 和 $y^{-2}$，注意 $-2 \\times 4 = -8$。', en: 'Multiply $4$ into BOTH exponents: $3\\times 4 = 12$ and $-2\\times 4 = -8$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="25" y="20" width="310" height="100" rx="14" fill="#1e293b" stroke="#334155"/>
              <text x="180" y="62" text-anchor="middle" fill="#e2e8f0" font-size="18" font-family="monospace">( x³ · y⁻² )⁴</text>
              <path d="M 235 45 Q 200 15 145 45" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
              <path d="M 235 45 Q 215 25 195 45" fill="none" stroke="#f472b6" stroke-width="2.5"/>
              <text x="180" y="98" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="bold">x¹² · y⁻⁸</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: 'x 的指數', en: 'x exponent' } }, { color: '#f472b6', label: { zh: 'y 的指數', en: 'y exponent' } }]
          },
          {
            title: { zh: '步驟 2：同底數相除指數相減 $\\frac{a^m}{a^n} = a^{m-n}$', en: 'Step 2: Subtract indices for same base $\\frac{a^m}{a^n} = a^{m-n}$' },
            math: '$$= \\color{#38bdf8}{x^{12 - (-5)}} \\cdot \\color{#f472b6}{y^{-8 - 2}} = \\color{#38bdf8}{x^{17}} \\cdot \\color{#f472b6}{y^{-10}}$$',
            tip: { zh: '最高頻伏位：$12 - (-5) = 12 + 5 = 17$（負負得正）！而 $-8 - 2 = -10$。', en: 'Exam Trap: $12 - (-5) = 12 + 5 = 17$ (double negative!), while $-8 - 2 = -10$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="25" y="20" width="145" height="100" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
              <text x="97" y="55" text-anchor="middle" fill="#38bdf8" font-size="13">12 - (-5) = +17</text>
              <text x="97" y="92" text-anchor="middle" fill="#4ade80" font-size="19" font-weight="bold">x¹⁷</text>
              <rect x="190" y="20" width="145" height="100" rx="12" fill="#0f172a" stroke="#f472b6" stroke-width="2"/>
              <text x="262" y="55" text-anchor="middle" fill="#f472b6" font-size="13">-8 - 2 = -10</text>
              <text x="262" y="92" text-anchor="middle" fill="#fbbf24" font-size="19" font-weight="bold">y⁻¹⁰</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '正指數留分子', en: 'Stays in numerator' } }, { color: '#fbbf24', label: { zh: '負指數翻轉落分母', en: 'Flips to denominator' } }]
          },
          {
            title: { zh: '步驟 3：負指數倒數轉換 $a^{-n} = \\frac{1}{a^n}$', en: 'Step 3: Convert negative index via $a^{-n} = \\frac{1}{a^n}$' },
            math: '$$= \\color{#4ade80}{\\frac{x^{17}}{y^{10}}}$$',
            tip: { zh: '將 $y^{-10}$ 移到分母變成 $y^{10}$，所有指數均為正整數！', en: 'Flip $y^{-10}$ into the denominator as $y^{10}$ so all indices are positive.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="65" y="20" width="230" height="100" rx="16" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="bold">x¹⁷</text>
              <line x1="145" y1="70" x2="215" y2="70" stroke="#ffffff" stroke-width="2.5"/>
              <text x="180" y="98" text-anchor="middle" fill="#f472b6" font-size="22" font-weight="bold">y¹⁰</text>
            </svg>`,
            legend: [{ color: '#10b981', label: { zh: '正指數標準答案', en: 'Positive-index answer' } }]
          }
        ]
      },
      {
        name: { zh: '進階：不同質數底數分解', en: 'Standard: Prime Base Conversion' },
        prompt: {
          zh: '化簡 $\\dfrac{9^{n+1} \\cdot 27^{2n-1}}{3^{4n}}$。',
          en: 'Simplify $\\dfrac{9^{n+1} \\cdot 27^{2n-1}}{3^{4n}}$.'
        },
        steps: [
          {
            title: { zh: '步驟 1：把 $9$ 與 $27$ 化為質數底數 $3$ 的次方', en: 'Step 1: Rewrite $9$ and $27$ as powers of prime base $3$' },
            math: '$$= \\frac{(\\color{#38bdf8}{3^2})^{n+1} \\cdot (\\color{#f472b6}{3^3})^{2n-1}}{3^{4n}}$$',
            tip: { zh: '見到 $9 = 3^2$ 及 $27 = 3^3$，先統一底數為 $3$！', en: 'Convert $9 = 3^2$ and $27 = 3^3$ so every term shares base $3$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="30" y="25" width="135" height="90" rx="12" fill="#1e293b" stroke="#38bdf8"/>
              <text x="97" y="65" text-anchor="middle" fill="#38bdf8" font-size="20" font-weight="bold">9 = 3²</text>
              <text x="97" y="95" text-anchor="middle" fill="#94a3b8" font-size="12">Base 3</text>
              <rect x="195" y="25" width="135" height="90" rx="12" fill="#1e293b" stroke="#f472b6"/>
              <text x="262" y="65" text-anchor="middle" fill="#f472b6" font-size="20" font-weight="bold">27 = 3³</text>
              <text x="262" y="95" text-anchor="middle" fill="#94a3b8" font-size="12">Base 3</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '9 → 3²', en: '9 → 3²' } }, { color: '#f472b6', label: { zh: '27 → 3³', en: '27 → 3³' } }]
          },
          {
            title: { zh: '步驟 2：展開括號並將分子指數相加', en: 'Step 2: Expand brackets and add numerator exponents' },
            math: '$$= \\frac{3^{2n+2} \\cdot 3^{6n-3}}{3^{4n}} = \\frac{3^{(2n+2)+(6n-3)}}{3^{4n}} = \\frac{3^{8n-1}}{3^{4n}}$$',
            tip: { zh: '注意 $2(n+1) = 2n+2$ 及 $3(2n-1) = 6n-3$，切勿漏乘常數項！', en: 'Expand $2(n+1)=2n+2$ and $3(2n-1)=6n-3$ carefully.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="12" fill="#0f172a" stroke="#fbbf24"/>
              <text x="180" y="60" text-anchor="middle" fill="#fbbf24" font-size="16" font-weight="bold">(2n + 2) + (6n - 3) = 8n - 1</text>
              <text x="180" y="92" text-anchor="middle" fill="#e2e8f0" font-size="15">3^(8n-1) ÷ 3^(4n)</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '同底數相乘指數相加', en: 'Add indices on multiplication' } }]
          },
          {
            title: { zh: '步驟 3：分子分母指數相減得最終答案', en: 'Step 3: Subtract denominator exponent' },
            math: '$$= 3^{(8n-1) - 4n} = \\color{#4ade80}{3^{4n-1}}$$',
            tip: { zh: '最後寫成 $3^{4n-1}$ 或 $\\frac{3^{4n}}{3}$ 均可，通常保留 $3^{4n-1}$ 最簡潔。', en: 'Subtracting $4n$ gives $3^{4n-1}$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">3^(4n - 1)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最終化簡結果', en: 'Final simplified form' } }]
          }
        ]
      },
      {
        name: { zh: 'DSE MC 伏位：負括號與零指數', en: 'MC Trap: Negative Base & Zero Index' },
        prompt: {
          zh: '化簡 $\\dfrac{(-2a^{-3}b^2)^3}{4a^{-5}b^8}$，並以正指數表示答案。',
          en: 'Simplify $\\dfrac{(-2a^{-3}b^2)^3}{4a^{-5}b^8}$ and express your answer with positive indices.'
        },
        steps: [
          {
            title: { zh: '步驟 1：計算 $(-2)^3 = -8$ 並乘開字母指數', en: 'Step 1: Evaluate $(-2)^3 = -8$ and multiply variable powers' },
            math: '$$= \\frac{\\color{#f472b6}{(-2)^3} a^{-9} b^6}{4a^{-5}b^8} = \\frac{\\color{#f472b6}{-8} a^{-9} b^6}{4a^{-5}b^8}$$',
            tip: { zh: '負數的奇數次方仍為負數：$(-2)^3 = -8$，切勿誤算成 $-6$ 或 $+8$！', en: 'Odd power of a negative number stays negative: $(-2)^3 = -8$ (NOT $-6$!).' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#f472b6"/>
              <text x="180" y="62" text-anchor="middle" fill="#f472b6" font-size="20" font-weight="bold">(-2)³ = -8</text>
              <text x="180" y="94" text-anchor="middle" fill="#94a3b8" font-size="13">a⁻⁹ · b⁶</text>
            </svg>`,
            legend: [{ color: '#f472b6', label: { zh: '係數乘方 (-2)³ = -8', en: 'Coefficient (-2)³ = -8' } }]
          },
          {
            title: { zh: '步驟 2：數字約簡 $\\frac{-8}{4} = -2$，同底數相減', en: 'Step 2: Reduce $\\frac{-8}{4} = -2$ and subtract indices' },
            math: '$$= \\color{#38bdf8}{-2} a^{-9 - (-5)} b^{6 - 8} = -2 a^{-4} b^{-2}$$',
            tip: { zh: '$-9 - (-5) = -4$，而 $6 - 8 = -2$。', en: '$-9 - (-5) = -4$ and $6 - 8 = -2$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#0f172a" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="18" font-weight="bold">-8 / 4 = -2</text>
              <text x="180" y="92" text-anchor="middle" fill="#fbbf24" font-size="17" font-weight="bold">a⁻⁴ · b⁻²</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '-2 的指數是 +1', en: '-2 has power +1' } }]
          },
          {
            title: { zh: '步驟 3：只把負指數字母搬落分母，$-2$ 留分子！', en: 'Step 3: Move ONLY negative-index variables down; $-2$ stays on top!' },
            math: '$$= \\color{#4ade80}{-\\frac{2}{a^4 b^2}}$$',
            tip: { zh: '超級伏位：$-2$ 的指數是 $+1$（並非負指數），所以 $2$ 必須留在分子，不可搬落分母變成 $\\frac{1}{2}$！', en: 'Mega Trap: $-2$ has exponent $+1$, so $2$ stays in the numerator—do NOT move it down!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">- 2 / (a⁴ b²)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '正指數標準答案', en: 'Valid positive-index form' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '分式負指數化簡', en: 'Fractional Negative Indices' },
        gen: () => {
          const a = randInt(2, 5), b = -randInt(2, 4), p = randInt(2, 4);
          const c = -randInt(1, 5), d = randInt(2, 6);
          const ansX = a * p - c, ansY = d - b * p;
          const correct = `\\dfrac{x^{${ansX}}}{y^{${ansY}}}`;
          return {
            prompt: { zh: `化簡 $\\dfrac{(x^{${a}} y^{${b}})^{${p}}}{x^{${c}} y^{${d}}}$，並以正指數表示答案。`, en: `Simplify $\\dfrac{(x^{${a}} y^{${b}})^{${p}}}{x^{${c}} y^{${d}}}$ with positive indices.` },
            options: shuffleOptions(correct, [`\\dfrac{x^{${a * p + c}}}{y^{${ansY}}}`, `\\dfrac{x^{${ansX}}}{y^{${Math.abs(b * p + d)}}}`, `x^{${ansX}} y^{${ansY}}`]),
            solution: {
              zh: [`1. 展開分子：$(x^{${a}} y^{${b}})^{${p}} = x^{${a * p}} y^{${b * p}}$`, `2. 指數相減：$x^{${ansX}} y^{${b * p - d}} = \\dfrac{x^{${ansX}}}{y^{${ansY}}}$。`],
              en: [`1. Expand numerator: $x^{${a * p}} y^{${b * p}}$`, `2. Subtract exponents & flip negative index: $\\dfrac{x^{${ansX}}}{y^{${ansY}}}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '質數底數變換化簡', en: 'Prime Base Conversion' },
        gen: () => {
          const k = randInt(1, 3), exp = 3 * k + 2, ans = Math.pow(2, exp);
          return {
            prompt: { zh: `化簡 $\\dfrac{8^{2n+${k}}}{4^{3n-1}}$。`, en: `Simplify $\\dfrac{8^{2n+${k}}}{4^{3n-1}}$.` },
            options: shuffleOptions(`${ans}`, [`${Math.pow(2, 3 * k - 2)}`, `${Math.pow(2, k + 1)}`, `2^{n+${exp}}`]),
            solution: {
              zh: [`1. 統一底數 $2$：$\\dfrac{2^{6n+${3 * k}}}{2^{6n-2}} = 2^{${exp}} = ${ans}$。`],
              en: [`1. Convert to base $2$: $\\dfrac{2^{6n+${3 * k}}}{2^{6n-2}} = 2^{${exp}} = ${ans}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '負係數乘方陷阱', en: 'Negative Coefficient Power Trap' },
        gen: () => {
          const p = randInt(2, 4), q = randInt(3, 6), ansA = 3 * p + 2, ansB = q - 3;
          const correct = `-\\dfrac{8}{a^{${ansA}} b^{${ansB}}}`;
          return {
            prompt: { zh: `化簡 $\\dfrac{(-2a^{-${p}}b)^3}{a^2 b^{${q}}}$，並以正指數表示答案。`, en: `Simplify $\\dfrac{(-2a^{-${p}}b)^3}{a^2 b^{${q}}}$ with positive indices.` },
            options: shuffleOptions(correct, [`\\dfrac{8}{a^{${ansA}} b^{${ansB}}}`, `-\\dfrac{6}{a^{${ansA}} b^{${ansB}}}`, `-\\dfrac{1}{8a^{${ansA}} b^{${ansB}}}`]),
            solution: {
              zh: [`1. $(-2)^3 = -8$ 留在分子，負指數字母移落分母，得 $-\\dfrac{8}{a^{${ansA}} b^{${ansB}}}$。`],
              en: [`1. $(-2)^3 = -8$ stays on top; move negative-index variables down to get $-\\dfrac{8}{a^{${ansA}} b^{${ansB}}}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '同底數乘法與負指數', en: 'Product Law with Negative Indices' },
        gen: () => {
          const m = randInt(4, 9), n = randInt(2, 5);
          const correct = `\\dfrac{${m * n}y^2}{x^2}`;
          return {
            prompt: { zh: `化簡 $(${m}x^{-3}y^4)(${n}x y^{-2})$，並以正指數表示答案。`, en: `Simplify $(${m}x^{-3}y^4)(${n}x y^{-2})$ with positive indices.` },
            options: shuffleOptions(correct, [`\\dfrac{${m + n}y^2}{x^2}`, `${m * n}x^2 y^2`, `\\dfrac{${m * n}x^2}{y^2}`]),
            solution: {
              zh: [`1. 係數相乘、指數相加得 $${m * n}x^{-2}y^2 = \\dfrac{${m * n}y^2}{x^2}$。`],
              en: [`1. Multiply coefficients & add exponents: $${m * n}x^{-2}y^2 = \\dfrac{${m * n}y^2}{x^2}$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 02: 因式分解 Factorization
  // -----------------------------------------------------------------------
  {
    id: 'factorization',
    num: '02',
    title: { zh: '因式分解', en: 'Factorization' },
    tag: { zh: '甲部(1) 必考題型', en: 'Paper 1 Core Question' },
    subtitle: {
      zh: '熟練十字相乘法、四項分組結合平方差 $a^2-b^2$，以及整體代換法分解高次式。',
      en: 'Master cross-method quadratics, 4-term grouping with $a^2-b^2$, and substitution factorization.'
    },
    examples: [
      {
        name: { zh: '基礎：十字相乘法 (Cross Method)', en: 'Foundation: Cross-Method Quadratic' },
        prompt: { zh: '因式分解 $6x^2 - 11x - 10$。', en: 'Factorize $6x^2 - 11x - 10$.' },
        steps: [
          {
            title: { zh: '步驟 1：拆解首項 $6x^2 = (3x)(2x)$ 與末項 $-10 = (+2)(-5)$', en: 'Step 1: Split $6x^2 = (3x)(2x)$ and $-10 = (+2)(-5)$' },
            math: '$$\\color{#38bdf8}{6x^2} - 11x \\color{#f472b6}{- 10}$$',
            tip: { zh: '十字相乘口訣：「頭尾拆開，交叉相乘要湊中」。', en: 'Split the first and last terms so their cross-products sum to $-11x$.' },
            visual: (lang) => `<svg viewBox="0 0 360 150" class="w-full max-w-sm">
              <rect x="45" y="15" width="270" height="120" rx="14" fill="#1e293b" stroke="#6366f1"/>
              <text x="115" y="52" text-anchor="middle" fill="#38bdf8" font-size="20" font-weight="bold">3x</text>
              <text x="115" y="112" text-anchor="middle" fill="#38bdf8" font-size="20" font-weight="bold">2x</text>
              <text x="245" y="52" text-anchor="middle" fill="#f472b6" font-size="20" font-weight="bold">+2</text>
              <text x="245" y="112" text-anchor="middle" fill="#f472b6" font-size="20" font-weight="bold">-5</text>
              <line x1="140" y1="46" x2="220" y2="106" stroke="#fbbf24" stroke-width="2.5"/>
              <line x1="140" y1="106" x2="220" y2="46" stroke="#fbbf24" stroke-width="2.5"/>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '首項拆解', en: 'Leading split' } }, { color: '#fbbf24', label: { zh: '交叉相乘驗證', en: 'Cross check' } }]
          },
          {
            title: { zh: '步驟 2：交叉相乘之和 $(3x)(-5) + (2x)(+2) = -11x$', en: 'Step 2: Verify $(3x)(-5) + (2x)(+2) = -11x$' },
            math: '$$\\color{#fbbf24}{-15x + 4x = -11x} \\implies \\color{#4ade80}{(3x + 2)(2x - 5)}$$',
            tip: { zh: '橫向抄寫兩個括號，切勿交叉斜抄！', en: 'Read horizontally across the rows to form $(3x + 2)(2x - 5)$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="58" text-anchor="middle" fill="#a7f3d0" font-size="13">-15x + 4x = -11x ✓</text>
              <text x="180" y="94" text-anchor="middle" fill="#ffffff" font-size="21" font-weight="bold">(3x + 2)(2x - 5)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '分解完成', en: 'Factorized' } }]
          }
        ]
      },
      {
        name: { zh: '標準：四項分組結合平方差', en: 'Standard: 4-Term Grouping + Diff. of Squares' },
        prompt: { zh: '因式分解 $4x^2 - y^2 + 6x - 3y$。', en: 'Factorize $4x^2 - y^2 + 6x - 3y$.' },
        steps: [
          {
            title: { zh: '步驟 1：兩兩分組並各自因式分解', en: 'Step 1: Group in pairs and factorize each pair' },
            math: '$$= (\\color{#38bdf8}{4x^2 - y^2}) + (\\color{#f472b6}{6x - 3y}) = \\color{#38bdf8}{(2x - y)(2x + y)} + \\color{#f472b6}{3(2x - y)}$$',
            tip: { zh: '注意 $4x^2 = (2x)^2$，開平方是 $2x$ 而非 $4x$！', en: 'Note $4x^2 = (2x)^2$, so $4x^2 - y^2 = (2x - y)(2x + y)$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="15" y="25" width="330" height="90" rx="12" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="bold">
                <tspan fill="#fbbf24">(2x - y)</tspan>(2x + y) + 3<tspan fill="#fbbf24">(2x - y)</tspan>
              </text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '共同公因式 (2x - y)', en: 'Common factor (2x - y)' } }]
          },
          {
            title: { zh: '步驟 2：抽出公因式 $(2x - y)$', en: 'Step 2: Extract common factor $(2x - y)$' },
            math: '$$= \\color{#4ade80}{(2x - y)(2x + y + 3)}$$',
            tip: { zh: '兩組同時出現 $(2x - y)$，抽出來便得最終答案。', en: 'Pull out $(2x - y)$ to finish.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="20" font-weight="bold">(2x - y)(2x + y + 3)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '分解完成', en: 'Done' } }]
          }
        ]
      },
      {
        name: { zh: '進階：整體代換法分解高次括號', en: 'Advanced: Substitution Method' },
        prompt: { zh: '因式分解 $(2x - 1)^2 - 5(2x - 1) - 14$。', en: 'Factorize $(2x - 1)^2 - 5(2x - 1) - 14$.' },
        steps: [
          {
            title: { zh: '步驟 1：設 $u = 2x - 1$，把原式變成簡單二次式', en: 'Step 1: Let $u = 2x - 1$ to form a simple quadratic' },
            math: '$$= \\color{#38bdf8}{u}^2 - 5\\color{#38bdf8}{u} - 14 = (u - 7)(u + 2)$$',
            tip: { zh: '切勿暴力展開 $(2x-1)^2$！把 $(2x-1)$ 視為一個整體 $u$ 直接十字相乘更快更準。', en: 'Do NOT expand $(2x-1)^2$! Treat $(2x-1)$ as a single block $u$ and factorize directly.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">u = 2x - 1</text>
              <text x="180" y="92" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="bold">(u - 7)(u + 2)</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '整體代換 u = 2x - 1', en: 'Substitution u = 2x - 1' } }]
          },
          {
            title: { zh: '步驟 2：代回 $u = 2x - 1$ 並化簡括號內同類項', en: 'Step 2: Substitute back $u = 2x - 1$ and simplify' },
            math: '$$= (2x - 1 - 7)(2x - 1 + 2) = \\color{#4ade80}{(2x - 8)(2x + 1)} = \\color{#4ade80}{2(x - 4)(2x + 1)}$$',
            tip: { zh: 'DSE 終極伏位：$(2x - 8)$ 還可以再抽出公因式 $2$ 變成 $2(x - 4)$！沒抽盡會扣 1 分！', en: 'DSE Ultimate Trap: $(2x - 8)$ still has a common factor $2$! Factor it out to get $2(x - 4)(2x + 1)$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="20" font-weight="bold">2(x - 4)(2x + 1)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '徹底分解（抽盡公因式 2）', en: 'Completely factorized' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '四項分組分解', en: '4-Term Grouping' },
        gen: () => {
          const k = randInt(2, 7);
          return {
            prompt: { zh: `因式分解 $x^2 - y^2 + ${k}x - ${k}y$。`, en: `Factorize $x^2 - y^2 + ${k}x - ${k}y$.` },
            options: shuffleOptions(`(x - y)(x + y + ${k})`, [`(x - y)(x + y - ${k})`, `(x + y)(x - y + ${k})`, `(x - y)^2 + ${k}(x - y)`]),
            solution: {
              zh: [`1. $(x^2 - y^2) + ${k}(x - y) = (x - y)(x + y) + ${k}(x - y) = (x - y)(x + y + ${k})$。`],
              en: [`1. $(x - y)(x + y) + ${k}(x - y) = (x - y)(x + y + ${k})$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '抽公因式與平方差', en: 'Common Factor + Diff. of Squares' },
        gen: () => {
          const c = randInt(2, 5), n = randInt(2, 5);
          return {
            prompt: { zh: `因式分解 $${c}x^2y - ${c * n * n}y^3$。`, en: `Factorize $${c}x^2y - ${c * n * n}y^3$.` },
            options: shuffleOptions(`${c}y(x - ${n}y)(x + ${n}y)`, [`${c}y(x - ${n * n}y)(x + ${n * n}y)`, `${c}y(x - ${n}y)^2`, `${c}(xy - ${n}y^2)(x + ${n}y)`]),
            solution: {
              zh: [`1. 先抽公因式 $${c}y$ 得 $${c}y(x^2 - ${n * n}y^2) = ${c}y(x - ${n}y)(x + ${n}y)$。`],
              en: [`1. Extract $${c}y$ first: $${c}y(x - ${n}y)(x + ${n}y)$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '雙變數二次十字相乘', en: 'Two-Variable Quadratic' },
        gen: () => {
          const p = randInt(2, 4), q = randInt(1, 3), mid = p * q - 1;
          const midStr = mid === 1 ? '+ xy' : `+ ${mid}xy`;
          const qStr = q === 1 ? 'y^2' : `${q}y^2`;
          const correct = `(${p}x - y)(x + ${q === 1 ? '' : q}y)`;
          return {
            prompt: { zh: `因式分解 $${p}x^2 ${midStr} - ${qStr}$。`, en: `Factorize $${p}x^2 ${midStr} - ${qStr}$.` },
            options: shuffleOptions(correct, [`(${p}x + y)(x - ${q === 1 ? '' : q}y)`, `(${p}x - ${q === 1 ? '' : q}y)(x + y)`, `(x - y)(${p}x + ${q === 1 ? '' : q}y)`]),
            solution: {
              zh: [`1. 十字相乘得 $(${p}x - y)(x + ${q === 1 ? '' : q}y)$。`],
              en: [`1. Cross-method yields $(${p}x - y)(x + ${q === 1 ? '' : q}y)$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '完全平方減平方 (3+1 分組)', en: '3+1 Grouping' },
        gen: () => {
          const a = randInt(2, 5);
          return {
            prompt: { zh: `因式分解 $x^2 + ${2 * a}x + ${a * a} - y^2$。`, en: `Factorize $x^2 + ${2 * a}x + ${a * a} - y^2$.` },
            options: shuffleOptions(`(x + ${a} - y)(x + ${a} + y)`, [`(x - ${a} - y)(x - ${a} + y)`, `(x + ${a} - y)^2`, `(x + y + ${a})(x - y - ${a})`]),
            solution: {
              zh: [`1. 前三項化為 $(x + ${a})^2 - y^2 = (x + ${a} - y)(x + ${a} + y)$。`],
              en: [`1. $(x + ${a})^2 - y^2 = (x + ${a} - y)(x + ${a} + y)$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 03: 主項變換（不含根式）Change of Subject
  // -----------------------------------------------------------------------
  {
    id: 'subject',
    num: '03',
    title: { zh: '主項變換（不含根式）', en: 'Change of Subject' },
    tag: { zh: '甲部(1) 必考3-4分', en: 'Paper 1 (3-4 Marks)' },
    subtitle: {
      zh: '熟練去分母、展開括號、移項集中、抽公因式及負號分母處理技巧。',
      en: 'Master clearing denominators, expanding brackets, grouping target terms, and handling negative signs.'
    },
    examples: [
      {
        name: { zh: '基礎：線性分式主項變換', en: 'Foundation: Linear Rational Formula' },
        prompt: { zh: '令 $x$ 成為公式 $y = \\dfrac{3x - 2}{x + 4}$ 的主項。', en: 'Make $x$ the subject of $y = \\dfrac{3x - 2}{x + 4}$.' },
        steps: [
          {
            title: { zh: '步驟 1：兩邊同乘分母 $(x + 4)$ 並展開', en: 'Step 1: Multiply by $(x + 4)$ and expand' },
            math: '$$y(x + 4) = 3x - 2 \\implies \\color{#f472b6}{xy} + 4y = \\color{#f472b6}{3x} - 2$$',
            tip: { zh: '標記所有含 $x$ 的項，準備集中到同一邊。', en: 'Highlight all $x$-terms to group them on one side.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#1e293b" stroke="#f472b6"/>
              <text x="180" y="75" text-anchor="middle" fill="#fff" font-size="19" font-weight="bold"><tspan fill="#f472b6">xy</tspan> + 4y = <tspan fill="#f472b6">3x</tspan> - 2</text>
            </svg>`,
            legend: [{ color: '#f472b6', label: { zh: '含主項 x 的項', en: 'Terms with x' } }]
          },
          {
            title: { zh: '步驟 2：移項集中並抽公因式 $x$', en: 'Step 2: Collect $x$-terms and factorize $x$' },
            math: '$$4y + 2 = 3x - xy \\implies x(3 - y) = 4y + 2 \\implies \\color{#4ade80}{x = \\frac{4y + 2}{3 - y}}$$',
            tip: { zh: '寫成 $\\frac{4y + 2}{3 - y}$ 或 $\\frac{-4y - 2}{y - 3}$ 均為滿分！', en: 'Both $\\frac{4y+2}{3-y}$ and $\\frac{-4y-2}{y-3}$ earn full marks!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="21" font-weight="bold">x = (4y + 2) / (3 - y)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '主項變換完成', en: 'Subject isolated' } }]
          }
        ]
      },
      {
        name: { zh: '標準：光學/倒數和公式變換主項', en: 'Standard: Reciprocal Sum Formula' },
        prompt: { zh: '令 $u$ 成為公式 $\\dfrac{1}{f} = \\dfrac{1}{u} + \\dfrac{1}{v}$ 的主項。', en: 'Make $u$ the subject of $\\dfrac{1}{f} = \\dfrac{1}{u} + \\dfrac{1}{v}$.' },
        steps: [
          {
            title: { zh: '步驟 1：孤立 $\\frac{1}{u}$ 並將另一邊通分母', en: 'Step 1: Isolate $\\frac{1}{u}$ and combine the other side' },
            math: '$$\\frac{1}{u} = \\frac{1}{f} - \\frac{1}{v} = \\frac{v - f}{fv}$$',
            tip: { zh: '必須先通分母合併成單一分式 $\\frac{v-f}{fv}$，切勿逐項倒數！', en: 'Combine into a single fraction $\\frac{v-f}{fv}$ before taking the reciprocal!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="75" text-anchor="middle" fill="#38bdf8" font-size="20" font-weight="bold">1 / u = (v - f) / fv</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '通分母合併成單一分式', en: 'Single fraction' } }]
          },
          {
            title: { zh: '步驟 2：兩邊同時上下顛倒（取倒數）', en: 'Step 2: Take reciprocals of both sides' },
            math: '$$\\color{#4ade80}{u = \\frac{fv}{v - f}}$$',
            tip: { zh: '單一分式等於單一分式時，直接上下倒轉即得 $u = \\frac{fv}{v-f}$！', en: 'Flip both fractions directly to get $u = \\frac{fv}{v-f}$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">u = fv / (v - f)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最終主項', en: 'Final subject' } }]
          }
        ]
      },
      {
        name: { zh: '進階：負係數分母與移項陷阱', en: 'Advanced: Negative Denominator Trap' },
        prompt: { zh: '令 $m$ 成為公式 $k = \\dfrac{2m - 3n}{4 - m}$ 的主項。', en: 'Make $m$ the subject of $k = \\dfrac{2m - 3n}{4 - m}$.' },
        steps: [
          {
            title: { zh: '步驟 1：去分母並小心負號展開 $k(4 - m)$', en: 'Step 1: Clear denominator $k(4 - m) = 4k - km$' },
            math: '$$k(4 - m) = 2m - 3n \\implies 4k - km = 2m - 3n$$',
            tip: { zh: '注意 $-km$ 移到右邊變成 $+km$，把 $m$ 集中到右邊可避免出現多個負號！', en: 'Move $-km$ to RHS as $+km$ to keep coefficients positive!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#1e293b" stroke="#fbbf24"/>
              <text x="180" y="75" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="bold">4k + 3n = 2m + km</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '正係數集中右側', en: 'Positive grouping on RHS' } }]
          },
          {
            title: { zh: '步驟 2：抽公因式 $m$ 並除過去', en: 'Step 2: Factor out $m$ and divide' },
            math: '$$4k + 3n = m(2 + k) \\implies \\color{#4ade80}{m = \\frac{4k + 3n}{k + 2}}$$',
            tip: { zh: '向右集中令分子分母全為正號，大幅減低粗心失分風險！', en: 'Grouping on RHS keeps every sign positive and clean!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="21" font-weight="bold">m = (4k + 3n) / (k + 2)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '變換完成', en: 'Complete' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '分式左右兩邊含主項', en: 'Subject in Fraction' },
        gen: () => {
          const m = randInt(2, 6), n = randInt(2, 6);
          return {
            prompt: { zh: `令 $x$ 成為公式 $y = \\dfrac{${m}x - a}{x + ${n}}$ 的主項。`, en: `Make $x$ the subject of $y = \\dfrac{${m}x - a}{x + ${n}}$.` },
            options: shuffleOptions(`x = \\dfrac{a + ${n}y}{${m} - y}`, [`x = \\dfrac{a - ${n}y}{${m} - y}`, `x = \\dfrac{a + ${n}y}{y - ${m}}`, `x = \\dfrac{${n}y - a}{${m} + y}`]),
            solution: {
              zh: [`1. $xy + ${n}y = ${m}x - a \\implies x(${m} - y) = a + ${n}y \\implies x = \\dfrac{a + ${n}y}{${m} - y}$。`],
              en: [`1. $xy + ${n}y = ${m}x - a \\implies x = \\dfrac{a + ${n}y}{${m} - y}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '兩分數相加變換主項', en: 'Sum of Fractions Subject' },
        gen: () => {
          const k = randInt(2, 5), c = randInt(2, 5);
          return {
            prompt: { zh: `令 $b$ 成為公式 $\\dfrac{1}{a} + \\dfrac{${k}}{b} = ${c}$ 的主項。`, en: `Make $b$ the subject of $\\dfrac{1}{a} + \\dfrac{${k}}{b} = ${c}$.` },
            options: shuffleOptions(`b = \\dfrac{${k}a}{${c}a - 1}`, [`b = \\dfrac{${k}a}{1 - ${c}a}`, `b = ${k}\\left(\\dfrac{1}{${c}} - a\\right)`, `b = \\dfrac{${c}a - 1}{${k}a}`]),
            solution: {
              zh: [`1. $\\dfrac{${k}}{b} = \\dfrac{${c}a - 1}{a} \\implies b = \\dfrac{${k}a}{${c}a - 1}$。`],
              en: [`1. $\\dfrac{${k}}{b} = \\dfrac{${c}a - 1}{a} \\implies b = \\dfrac{${k}a}{${c}a - 1}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '線性括號展開變換主項', en: 'Linear Bracket Expansion' },
        gen: () => {
          const p = randInt(3, 6), q = randInt(1, 2);
          return {
            prompt: { zh: `令 $x$ 成為公式 $${p}(x - y) = ${q}(x + 2)$ 的主項。`, en: `Make $x$ the subject of $${p}(x - y) = ${q}(x + 2)$.` },
            options: shuffleOptions(`x = \\dfrac{${p}y + ${2 * q}}{${p - q}}`, [`x = \\dfrac{${2 * q} - ${p}y}{${p - q}}`, `x = \\dfrac{${p}y + ${2 * q}}{${p + q}}`, `x = \\dfrac{${p}y + 2}{${p - q}}`]),
            solution: {
              zh: [`1. $${p}x - ${p}y = ${q}x + ${2 * q} \\implies x = \\dfrac{${p}y + ${2 * q}}{${p - q}}$。`],
              en: [`1. $${p}x - ${p}y = ${q}x + ${2 * q} \\implies x = \\dfrac{${p}y + ${2 * q}}{${p - q}}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '負分母公式變換主項', en: 'Negative Denominator Subject' },
        gen: () => {
          const a = randInt(2, 5);
          return {
            prompt: { zh: `令 $m$ 成為公式 $k = \\dfrac{${a}m - n}{3 - m}$ 的主項。`, en: `Make $m$ the subject of $k = \\dfrac{${a}m - n}{3 - m}$.` },
            options: shuffleOptions(`m = \\dfrac{3k + n}{k + ${a}}`, [`m = \\dfrac{3k - n}{k + ${a}}`, `m = \\dfrac{3k + n}{${a} - k}`, `m = \\dfrac{n - 3k}{k + ${a}}`]),
            solution: {
              zh: [`1. $3k - km = ${a}m - n \\implies 3k + n = m(k + ${a}) \\implies m = \\dfrac{3k + n}{k + ${a}}$。`],
              en: [`1. $3k - km = ${a}m - n \\implies m = \\dfrac{3k + n}{k + ${a}}$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 04: 上捨入、下捨入、捨入 Rounding Up, Down & Off
  // -----------------------------------------------------------------------
  {
    id: 'rounding',
    num: '04',
    title: { zh: '上捨入、下捨入、捨入', en: 'Rounding Up, Down & Off' },
    tag: { zh: '甲部(1) 估算與範圍', en: 'Paper 1 Estimation' },
    subtitle: {
      zh: '區分「四捨五入 (Round off)」、「上捨入 (Round up)」與「下捨入 (Round down)」及不等式取值範圍。',
      en: 'Distinguish Round off, Round up, and Round down along with inequality bounds and budget estimation.'
    },
    examples: [
      {
        name: { zh: '基礎：三種捨入法同場對比', en: 'Foundation: All 3 Rounding Methods' },
        prompt: {
          zh: '將 $438.624$ 分別按要求取近似值：(a) 捨入至一位小數；(b) 上捨入至一位小數；(c) 下捨入至二位有效數字。',
          en: 'Approximate $438.624$ by: (a) rounding off to 1 d.p.; (b) rounding up to 1 d.p.; (c) rounding down to 2 sig. fig.'
        },
        steps: [
          {
            title: { zh: '步驟 1：(a) 捨入至一位小數 $= 438.6$；(b) 上捨入至一位小數 $= 438.7$', en: 'Step 1: (a) Round off to 1 d.p. $= 438.6$; (b) Round up to 1 d.p. $= 438.7$' },
            math: '$$\\text{(a) } \\color{#4ade80}{438.6}, \\qquad \\text{(b) } \\color{#fbbf24}{438.7}$$',
            tip: { zh: '上捨入只要 $438.6$ 後面有任何非零尾數（如 $.624$），一律進位成 $438.7$！', en: 'Round up forces $438.624$ up to $438.7$ because of the non-zero trailing digits.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <line x1="35" y1="80" x2="325" y2="80" stroke="#64748b" stroke-width="3"/>
              <circle cx="80" cy="80" r="6" fill="#4ade80"/><text x="80" y="108" text-anchor="middle" fill="#4ade80" font-size="13" font-weight="bold">438.6 (Off)</text>
              <circle cx="280" cy="80" r="7" fill="#fbbf24"/><text x="280" y="108" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="bold">438.7 (Up)</text>
              <circle cx="128" cy="80" r="7" fill="#38bdf8"/><text x="128" y="52" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="bold">438.624</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '捨入 438.6', en: 'Round off 438.6' } }, { color: '#fbbf24', label: { zh: '上捨入 438.7', en: 'Round up 438.7' } }]
          },
          {
            title: { zh: '步驟 2：(c) 下捨入至二位有效數字 $= 430$', en: 'Step 2: (c) Round down to 2 sig. fig. $= 430$' },
            math: '$$43\\color{#ef4444}{8.624} \\xrightarrow{\\text{下捨入 / Round down}} \\color{#38bdf8}{430}$$',
            tip: { zh: '二位有效數字看首兩位「$43$」，後面直接無條件捨去並補零成 $430$！', en: 'Keep the first 2 significant digits "$43$" and replace the rest with $0$ to get $430$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="75" text-anchor="middle" fill="#38bdf8" font-size="22" font-weight="bold">438.624 → 430</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '下捨入至 2 位有效數字', en: 'Round down to 2 s.f.' } }]
          }
        ]
      },
      {
        name: { zh: 'DSE MC 陷阱：捨入 vs 下捨入不等式範圍', en: 'MC Trap: Inequality Bounds Comparison' },
        prompt: {
          zh: '比較以下兩者：(i) $x = 3.6$（準確至一位小數）；(ii) $y$ 下捨入至一位小數得 $3.6$。分別寫出 $x$ 與 $y$ 的取值範圍。',
          en: 'Compare: (i) $x = 3.6$ (correct to 1 d.p.); (ii) $y$ is rounded down to 1 d.p. to give $3.6$. Find the ranges of $x$ and $y$.'
        },
        steps: [
          {
            title: { zh: '步驟 1：準確至一位小數（四捨五入）：上下各半格 $0.05$', en: 'Step 1: Correct to 1 d.p. (Round off): $\\pm 0.05$' },
            math: '$$\\color{#38bdf8}{3.55 \\le x < 3.65}$$',
            tip: { zh: '四捨五入是「左右對稱」各半個刻度（$3.6 \\pm 0.05$），下限有等號，上限無等號！', en: 'Round off is symmetric ($3.6 \\pm 0.05$): inclusive lower bound, exclusive upper bound.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="30" y="25" width="300" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="65" text-anchor="middle" fill="#38bdf8" font-size="18" font-weight="bold">3.55 ≤ x &lt; 3.65</text>
              <text x="180" y="95" text-anchor="middle" fill="#94a3b8" font-size="12">Round off (Symmetric ±0.05)</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '捨入範圍 3.55 ≤ x < 3.65', en: 'Round off range' } }]
          },
          {
            title: { zh: '步驟 2：下捨入至一位小數：整格向右延伸 $0.1$', en: 'Step 2: Round down to 1 d.p.: full interval $[3.6, 3.7)$' },
            math: '$$\\color{#fbbf24}{3.6 \\le y < 3.7}$$',
            tip: { zh: '高頻伏位：下捨入得 $3.6$ 的數必須大於或等於 $3.6$ 且小於 $3.7$，千萬不要寫 $3.55$！', en: 'Trap Alert: Numbers rounding down to $3.6$ lie in $3.6 \\le y < 3.7$, NOT $3.55$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="30" y="25" width="300" height="90" rx="14" fill="#064e3b" stroke="#fbbf24" stroke-width="2"/>
              <text x="180" y="65" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="bold">3.6 ≤ y &lt; 3.7</text>
              <text x="180" y="95" text-anchor="middle" fill="#a7f3d0" font-size="12">Round down (Asymmetric +0.1)</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '下捨入範圍 3.6 ≤ y < 3.7', en: 'Round down range' } }]
          }
        ]
      },
      {
        name: { zh: '進階：實際購物預算估算應用', en: 'Advanced: Real-Life Budget Estimation' },
        prompt: {
          zh: '每盒果汁售 $\\$14.3$，每包餅乾售 $\\$8.6$。志明有 $\\$100$，欲購買 $4$ 盒果汁及 $4$ 包餅乾。利用「上捨入至整數元」估算總額，判斷他是否足夠付款。',
          en: 'Juice costs $\\$14.3$/box and biscuits cost $\\$8.6$/pack. Ming has $\\$100$ and wants $4$ boxes of juice and $4$ packs of biscuits. Round up prices to the nearest dollar to determine if he has enough money.'
        },
        steps: [
          {
            title: { zh: '步驟 1：將每件單價上捨入至整數元', en: 'Step 1: Round up each unit price to the nearest dollar' },
            math: '$$\\$14.3 \\to \\color{#fbbf24}{\\$15}, \\qquad \\$8.6 \\to \\color{#fbbf24}{\\$9}$$',
            tip: { zh: '用上捨入把單價估高，算出的上限總額若仍 $\\le \\$100$，就百分之百足夠付款！', en: 'Overestimating via round-up proves sufficiency if the upper-bound total $\\le \\$100$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#fbbf24"/>
              <text x="180" y="65" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="bold">$14.3 → $15  |  $8.6 → $9</text>
              <text x="180" y="95" text-anchor="middle" fill="#94a3b8" font-size="12">Round up to nearest dollar</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '上捨入單價', en: 'Rounded-up prices' } }]
          },
          {
            title: { zh: '步驟 2：計算估算總額並與 $\\$100$ 比較', en: 'Step 2: Compute estimated total and compare with $\\$100$' },
            math: '$$\\text{估算總額} = 4(\\$15) + 4(\\$9) = \\$60 + \\$36 = \\color{#4ade80}{\\$96} < \\$100 \\text{ (足夠 / Enough)}$$',
            tip: { zh: '實際金額必定比 $\\$96$ 更小，而 $\\$96 < \\$100$，故必足夠付款！', en: 'Actual cost $< \\$96 < \\$100$, so Ming definitely has enough money!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">$96 &lt; $100 (足夠)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '估算總額 $96 < $100', en: 'Estimate $96 < $100' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '小數的上捨入與下捨入', en: 'Round Up & Down Decimals' },
        gen: () => {
          const integer = randInt(15, 89), d1 = randInt(1, 8), d2 = randInt(6, 9), d3 = randInt(1, 4);
          const numStr = `${integer}.${d1}${d2}${d3}`;
          return {
            prompt: { zh: `將 $${numStr}$ 上捨入至一位小數，以及下捨入至二位小數，結果分別為何？`, en: `Round up $${numStr}$ to 1 d.p. and round down to 2 d.p. respectively.` },
            options: shuffleOptions(`${integer}.${d1 + 1} \\text{ , } ${integer}.${d1}${d2}`, [`${integer}.${d1} \\text{ , } ${integer}.${d1}${d2 + 1}`, `${integer}.${d1 + 1} \\text{ , } ${integer}.${d1}${d2 + 1}`, `${integer}.${d1} \\text{ , } ${integer}.${d1}${d2}`]),
            solution: {
              zh: [`1. 上捨入至一位小數得 $${integer}.${d1 + 1}$；下捨入至二位小數得 $${integer}.${d1}${d2}$。`],
              en: [`1. Round up to 1 d.p.: $${integer}.${d1 + 1}$; round down to 2 d.p.: $${integer}.${d1}${d2}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '負數的下捨入陷阱', en: 'Negative Number Rounding Trap' },
        gen: () => {
          const k = randInt(3, 9);
          return {
            prompt: { zh: `將 $-${k}.24$ 下捨入至一位小數。`, en: `Round down $-${k}.24$ to 1 decimal place.` },
            options: shuffleOptions(`-${k}.3`, [`-${k}.2`, `-${k}.0`, `${k}.2`]),
            solution: {
              zh: [`1. 負數向更左邊（較小方向）下捨入，得 $-${k}.3$。`],
              en: [`1. Moving toward the smaller (more negative) value gives $-${k}.3$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '下捨入至一位小數的取值範圍', en: 'Range After Rounding Down' },
        gen: () => {
          const n = randInt(2, 8);
          return {
            prompt: { zh: `若數 $x$ 下捨入至一位小數得 $${n}.4$，求 $x$ 的取值範圍。`, en: `If $x$ is rounded down to 1 d.p. to give $${n}.4$, find the range of $x$.` },
            options: shuffleOptions(`${n}.4 \\le x < ${n}.5`, [`${n}.35 \\le x < ${n}.45`, `${n}.4 < x \\le ${n}.5`, `${n}.3 \\le x < ${n}.4`]),
            solution: {
              zh: [`1. 下捨入得 $${n}.4$ 代表 $${n}.4 \\le x < ${n}.5$。`],
              en: [`1. Rounding down to $${n}.4$ means $${n}.4 \\le x < ${n}.5$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '上捨入至整數的取值範圍', en: 'Range After Rounding Up' },
        gen: () => {
          const m = randInt(12, 45);
          return {
            prompt: { zh: `若數 $x$ 上捨入至最接近的整數得 $${m}$，求 $x$ 的取值範圍。`, en: `If $x$ is rounded up to the nearest integer to give $${m}$, find the range of $x$.` },
            options: shuffleOptions(`${m - 1} < x \\le ${m}`, [`${m} \\le x < ${m + 1}`, `${m - 0.5} \\le x < ${m + 0.5}`, `${m - 1} \\le x < ${m}`]),
            solution: {
              zh: [`1. 凡大於 $${m - 1}$ 且小於或等於 $${m}$ 的數，上捨入至整數均為 $${m}$，故 $${m - 1} < x \\le ${m}$。`],
              en: [`1. Numbers strictly above $${m - 1}$ up to $${m}$ round up to $${m}$: $${m - 1} < x \\le ${m}$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 05: 分式化簡 Simplification of Algebraic Fractions
  // -----------------------------------------------------------------------
  {
    id: 'fractions',
    num: '05',
    title: { zh: '分式化簡（通分母加減後約簡）', en: 'Simplification of Algebraic Fractions' },
    tag: { zh: '甲部(1) 熱門進階題', en: 'Paper 1 Classic' },
    subtitle: {
      zh: '先因式分解分母 → 找 LCM 通分母 → 合併並分解分子 → 約去上下公因式。',
      en: 'Factorize denominators → Find LCM → Combine & factorize numerator → Cancel common binomial factor.'
    },
    examples: [
      {
        name: { zh: '基礎：平方差與二次分母通分後約簡', en: 'Foundation: Factorize Denominators & Cancel' },
        prompt: { zh: '化簡 $\\dfrac{3}{x^2 - 4} - \\dfrac{1}{x^2 + 3x + 2}$。', en: 'Simplify $\\dfrac{3}{x^2 - 4} - \\dfrac{1}{x^2 + 3x + 2}$.' },
        steps: [
          {
            title: { zh: '步驟 1：分別因式分解兩個分母，找出 LCM', en: 'Step 1: Factorize both denominators to find LCM' },
            math: '$$= \\frac{3}{\\color{#38bdf8}{(x - 2)(x + 2)}} - \\frac{1}{\\color{#f472b6}{(x + 1)(x + 2)}}$$',
            tip: { zh: '兩個分母共有 $(x+2)$，因此 $\\text{LCM} = (x-2)(x+2)(x+1)$。', en: 'Both share $(x+2)$, so $\\text{LCM} = (x-2)(x+2)(x+1)$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="25" y="25" width="310" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="bold">LCM = (x - 2)(x + 2)(x + 1)</text>
              <text x="180" y="92" text-anchor="middle" fill="#94a3b8" font-size="12">Common factor: (x + 2)</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '最小公倍式 LCM', en: 'Denominator LCM' } }]
          },
          {
            title: { zh: '步驟 2：通分母合併分子並展開同類項', en: 'Step 2: Combine over LCM and simplify numerator' },
            math: '$$= \\frac{3(x + 1) - 1(x - 2)}{(x - 2)(x + 2)(x + 1)} = \\frac{3x + 3 - x + 2}{(x - 2)(x + 2)(x + 1)} = \\color{#4ade80}{\\frac{2x + 5}{(x - 2)(x + 2)(x + 1)}}$$',
            tip: { zh: '減去 $(x - 2)$ 時記得變號：$-1(x - 2) = -x + 2$！', en: 'Watch the sign: $-1(x - 2) = -x + 2$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="16" font-weight="bold">(2x + 5) / [(x-2)(x+2)(x+1)]</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最簡分式', en: 'Simplified fraction' } }]
          }
        ]
      },
      {
        name: { zh: '標準：相反數分母變號約簡', en: 'Standard: Opposite Denominator Sign Flip' },
        prompt: { zh: '化簡 $\\dfrac{2x}{x - 3} + \\dfrac{6}{3 - x}$。', en: 'Simplify $\\dfrac{2x}{x - 3} + \\dfrac{6}{3 - x}$.' },
        steps: [
          {
            title: { zh: '步驟 1：利用 $3 - x = -(x - 3)$ 把加號變減號', en: 'Step 1: Rewrite $3 - x = -(x - 3)$ to flip $+$ to $-$' },
            math: '$$= \\frac{2x}{x - 3} - \\frac{6}{x - 3} = \\frac{2x - 6}{x - 3}$$',
            tip: { zh: '相反數分母只需抽一個負號即可統一分母！', en: 'Flip the middle sign using $3 - x = -(x - 3)$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#1e293b" stroke="#f472b6"/>
              <text x="180" y="75" text-anchor="middle" fill="#f472b6" font-size="20" font-weight="bold">3 - x = -(x - 3)</text>
            </svg>`,
            legend: [{ color: '#f472b6', label: { zh: '相反數變號', en: 'Sign flip' } }]
          },
          {
            title: { zh: '步驟 2：分子抽公因式 $2$ 並約去 $(x - 3)$', en: 'Step 2: Factor out $2$ and cancel $(x - 3)$' },
            math: '$$= \\frac{2\\cancel{(x - 3)}}{\\cancel{(x - 3)}} = \\color{#4ade80}{2}$$',
            tip: { zh: '上下約去整個括號 $(x - 3)$，化簡成整數 $2$！', en: 'Cancel $(x - 3)$ top and bottom to get $2$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="26" font-weight="bold">= 2</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '約簡結果 = 2', en: 'Cancels to 2' } }]
          }
        ]
      },
      {
        name: { zh: '進階：通分後分子分解約去 $(2x - 1)$', en: 'Advanced: Cancel $(2x - 1)$ After Combining' },
        prompt: { zh: '化簡 $\\dfrac{4x}{2x - 1} - \\dfrac{2x + 1}{2x^2 + x - 1}$。', en: 'Simplify $\\dfrac{4x}{2x - 1} - \\dfrac{2x + 1}{2x^2 + x - 1}$.' },
        steps: [
          {
            title: { zh: '步驟 1：十字相乘分解 $2x^2 + x - 1 = (2x - 1)(x + 1)$', en: 'Step 1: Factorize $2x^2 + x - 1 = (2x - 1)(x + 1)$' },
            math: '$$= \\frac{4x(x + 1) - (2x + 1)}{(2x - 1)(x + 1)} = \\frac{4x^2 + 2x - 1}{(2x - 1)(x + 1)}$$',
            tip: { zh: '減去整個分子 $(2x + 1)$ 時要加括號，變成 $-2x - 1$！', en: 'Bracket $(2x + 1)$ when subtracting so it becomes $-2x - 1$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="16" font-weight="bold">(4x² + 2x - 1) / [(2x-1)(x+1)]</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '通分化簡完成', en: 'Combined & simplified' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '平方差通分母後約簡', en: 'LCM with Diff. of Squares' },
        gen: () => {
          const a = randInt(2, 6), k = randInt(2, 5);
          return {
            prompt: { zh: `化簡 $\\dfrac{${k}}{x - ${a}} - \\dfrac{${2 * k * a}}{x^2 - ${a * a}}$。`, en: `Simplify $\\dfrac{${k}}{x - ${a}} - \\dfrac{${2 * k * a}}{x^2 - ${a * a}}$.` },
            options: shuffleOptions(`\\dfrac{${k}}{x + ${a}}`, [`\\dfrac{${k}}{x - ${a}}`, `\\dfrac{${k}(x + ${a})}{x - ${a}}`, `\\dfrac{${2 * k}}{x + ${a}}`]),
            solution: {
              zh: [`1. $\\dfrac{${k}(x + ${a}) - ${2 * k * a}}{(x - ${a})(x + ${a})} = \\dfrac{${k}(x - ${a})}{(x - ${a})(x + ${a})} = \\dfrac{${k}}{x + ${a}}$。`],
              en: [`1. $\\dfrac{${k}(x - ${a})}{(x - ${a})(x + ${a})} = \\dfrac{${k}}{x + ${a}}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '相反數分母變號約簡', en: 'Opposite Denominator Sign Flip' },
        gen: () => {
          const k = randInt(2, 7), a = randInt(2, 6);
          return {
            prompt: { zh: `化簡 $\\dfrac{${k}x}{x - ${a}} + \\dfrac{${k * a}}{${a} - x}$。`, en: `Simplify $\\dfrac{${k}x}{x - ${a}} + \\dfrac{${k * a}}{${a} - x}$.` },
            options: shuffleOptions(`${k}`, [`\\dfrac{${k}(x + ${a})}{x - ${a}}`, `-${k}`, `\\dfrac{${k}}{x - ${a}}`]),
            solution: {
              zh: [`1. $\\dfrac{${k}x - ${k * a}}{x - ${a}} = \\dfrac{${k}(x - ${a})}{x - ${a}} = ${k}$。`],
              en: [`1. $\\dfrac{${k}(x - ${a})}{x - ${a}} = ${k}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '兩一次分式相減', en: 'Subtracting Linear Fractions' },
        gen: () => {
          const a = randInt(1, 4), b = randInt(2, 5), numConst = 3 * b + 2 * a;
          return {
            prompt: { zh: `化簡 $\\dfrac{3}{x - ${a}} - \\dfrac{2}{x + ${b}}$。`, en: `Simplify $\\dfrac{3}{x - ${a}} - \\dfrac{2}{x + ${b}}$.` },
            options: shuffleOptions(`\\dfrac{x + ${numConst}}{(x - ${a})(x + ${b})}`, [`\\dfrac{x + ${3 * b - 2 * a}}{(x - ${a})(x + ${b})}`, `\\dfrac{1}{(x - ${a})(x + ${b})}`, `\\dfrac{5x + ${numConst}}{(x - ${a})(x + ${b})}`]),
            solution: {
              zh: [`1. $\\dfrac{3(x + ${b}) - 2(x - ${a})}{(x - ${a})(x + ${b})} = \\dfrac{x + ${numConst}}{(x - ${a})(x + ${b})}$。`],
              en: [`1. $\\dfrac{3(x + ${b}) - 2(x - ${a})}{(x - ${a})(x + ${b})} = \\dfrac{x + ${numConst}}{(x - ${a})(x + ${b})}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '二次分母十字相乘後通分約簡', en: 'Quadratic Denominator Cancel' },
        gen: () => {
          const k = randInt(2, 5);
          return {
            prompt: { zh: `化簡 $\\dfrac{${k - 1}}{x^2 + ${k + 1}x + ${k}} + \\dfrac{1}{x + ${k}}$。`, en: `Simplify $\\dfrac{${k - 1}}{x^2 + ${k + 1}x + ${k}} + \\dfrac{1}{x + ${k}}$.` },
            options: shuffleOptions(`\\dfrac{1}{x + 1}`, [`\\dfrac{1}{x + ${k}}`, `\\dfrac{${k}}{x + 1}`, `\\dfrac{x + 1}{x + ${k}}`]),
            solution: {
              zh: [`1. 分母分解為 $(x + 1)(x + ${k})$，通分後分子為 $x + ${k}$，約簡得 $\\dfrac{1}{x + 1}$。`],
              en: [`1. Factorize denominator as $(x + 1)(x + ${k})$, combine and cancel $(x + ${k})$ to get $\\dfrac{1}{x + 1}$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 06: 率及比 Rates and Ratios
  // -----------------------------------------------------------------------
  {
    id: 'ratio',
    num: '06',
    title: { zh: '率及比', en: 'Rates and Ratios' },
    tag: { zh: '甲部(1) 連比與比例尺', en: 'Paper 1 Ratios & Scales' },
    subtitle: {
      zh: '用最小公倍數合併三連比 $a:b:c$、設 $k$ 法代入分式，以及地圖比例尺面積平方換算。',
      en: 'Merge continued ratios via LCM, apply the $k$-method, and convert map area scales using length ratio squared.'
    },
    examples: [
      {
        name: { zh: '基礎：三連比合併與代數求值', en: 'Foundation: Continued Ratio & k-Method' },
        prompt: { zh: '已知 $a : b = 3 : 4$ 及 $b : c = 6 : 5$，求 $(2a + c) : (b + 3c)$。', en: 'Given $a : b = 3 : 4$ and $b : c = 6 : 5$, find $(2a + c) : (b + 3c)$.' },
        steps: [
          {
            title: { zh: '步驟 1：統一橋樑項 $b$ 為 $\\text{LCM}(4, 6) = 12$', en: 'Step 1: Scale bridge variable $b$ to $\\text{LCM}(4, 6) = 12$' },
            math: '$$a : b = 9 : \\color{#fbbf24}{12}, \\quad b : c = \\color{#fbbf24}{12} : 10 \\implies a : b : c = \\color{#38bdf8}{9 : 12 : 10}$$',
            tip: { zh: '第一個比全乘 $3$，第二個比全乘 $2$，合併成三連比 $9 : 12 : 10$。', en: 'Multiply first ratio by $3$ and second by $2$ to merge into $9 : 12 : 10$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#fbbf24"/>
              <text x="180" y="75" text-anchor="middle" fill="#38bdf8" font-size="22" font-weight="bold">a : b : c = 9 : 12 : 10</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '三連比 9 : 12 : 10', en: 'Continued ratio' } }]
          },
          {
            title: { zh: '步驟 2：設 $a = 9k, b = 12k, c = 10k$ 代入求比', en: 'Step 2: Substitute $a = 9k, b = 12k, c = 10k$' },
            math: '$$(2a + c) : (b + 3c) = (18k + 10k) : (12k + 30k) = 28 : 42 = \\color{#4ade80}{2 : 3}$$',
            tip: { zh: '最後記得約簡到最簡整數比 $28 : 42 = 2 : 3$！', en: 'Always simplify the final ratio: $28 : 42 = 2 : 3$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">2 : 3</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最簡整數比', en: 'Simplest integer ratio' } }]
          }
        ]
      },
      {
        name: { zh: '標準：線性分式方程求兩數之比', en: 'Standard: Ratio from Linear Equation' },
        prompt: { zh: '若 $\\dfrac{3x - 2y}{x + 4y} = \\dfrac{1}{3}$（$x, y \\neq 0$），求 $x : y$。', en: 'If $\\dfrac{3x - 2y}{x + 4y} = \\dfrac{1}{3}$ ($x, y \\neq 0$), find $x : y$.' },
        steps: [
          {
            title: { zh: '步驟 1：交叉相乘並整理成 $ax = by$', en: 'Step 1: Cross-multiply into $ax = by$' },
            math: '$$3(3x - 2y) = 1(x + 4y) \\implies 9x - 6y = x + 4y \\implies \\color{#38bdf8}{8x = 10y}$$',
            tip: { zh: '化簡係數得 $4x = 5y$，交叉互換係數得 $x : y = 5 : 4$！', en: '$4x = 5y \\implies x : y = 5 : 4$ (swap coefficients!).' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16">4x = 5y</text>
              <text x="180" y="94" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">x : y = 5 : 4</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最終比值 5 : 4', en: 'Ratio 5 : 4' } }]
          }
        ]
      },
      {
        name: { zh: '進階：地圖比例尺面積平方換算', en: 'Advanced: Map Scale Area Trap' },
        prompt: { zh: '某地圖的比例尺為 $1 : 25\\,000$。若某湖泊在地圖上的面積為 $8\\text{ cm}^2$，求其實際面積（以 $\\text{km}^2$ 表示）。', en: 'The scale of a map is $1 : 25\\,000$. If a lake has an area of $8\\text{ cm}^2$ on the map, find its actual area in $\\text{km}^2$.' },
        steps: [
          {
            title: { zh: '步驟 1：先把長度比例尺單位換算成 $\\text{cm}$ 對 $\\text{km}$', en: 'Step 1: Convert linear scale from $\\text{cm}$ to $\\text{km}$' },
            math: '$$1\\text{ cm} : 25\\,000\\text{ cm} = 1\\text{ cm} : 250\\text{ m} = \\color{#38bdf8}{1\\text{ cm} : 0.25\\text{ km}}$$',
            tip: { zh: '$1\\text{ km} = 100\\,000\\text{ cm}$（$5$ 個零），因此 $25\\,000\\text{ cm} = 0.25\\text{ km}$！', en: '$1\\text{ km} = 100\\,000\\text{ cm}$, so $25\\,000\\text{ cm} = 0.25\\text{ km}$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">Length: 1 cm → 0.25 km</text>
              <text x="180" y="92" text-anchor="middle" fill="#fbbf24" font-size="16" font-weight="bold">Area: 1 cm² → (0.25)² = 0.0625 km²</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '面積比例尺必須平方！', en: 'Square the linear scale for area!' } }]
          },
          {
            title: { zh: '步驟 2：面積比例尺平方後乘以 $8\\text{ cm}^2$', en: 'Step 2: Multiply $8\\text{ cm}^2$ by $(0.25)^2$' },
            math: '$$\\text{Actual Area} = 8 \\times (0.25)^2 = 8 \\times 0.0625 = \\color{#4ade80}{0.5\\text{ km}^2}$$',
            tip: { zh: 'DSE 必考陷阱：面積換算必須把比例尺平方，切勿直接用 $8 \\times 0.25$！', en: 'Exam Trap: Area scale = $(\\text{linear scale})^2$, never multiply by $0.25$ directly!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">0.5 km²</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '實際面積 0.5 km²', en: 'Actual area 0.5 km²' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '合併三連比', en: 'Merging Continued Ratios' },
        gen: () => {
          const x = randInt(2, 5), z = randInt(2, 5), a = x * 2, b = 6, c = z * 3;
          const g = gcd(gcd(a, b), c);
          const correct = `${a / g} : ${b / g} : ${c / g}`;
          return {
            prompt: { zh: `若 $a : b = ${x} : 3$ 及 $b : c = 2 : ${z}$，則 $a : b : c =$`, en: `If $a : b = ${x} : 3$ and $b : c = 2 : ${z}$, then $a : b : c =$` },
            options: shuffleOptions(correct, [`${x} : 6 : ${z}`, `${x * 3} : 6 : ${z * 2}`, `${x} : 5 : ${z}`]),
            solution: {
              zh: [`1. $\\text{LCM}(3,2)=6$，合併約簡得 $${correct}$。`],
              en: [`1. $\\text{LCM}(3,2)=6$, giving $${correct}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '線性方程求兩數之比', en: 'Ratio from Linear Equation' },
        gen: () => {
          const m2 = pick([3, 4, 5]), n = randInt(2, 5), lhs = m2 - 2, rhs = 2 * n - 1, g = gcd(lhs, rhs);
          const correct = `${rhs / g} : ${lhs / g}`;
          return {
            prompt: { zh: `已知 $x, y \\neq 0$。若 $\\dfrac{${m2}x + y}{x + ${n}y} = 2$，求 $x : y$。`, en: `If $\\dfrac{${m2}x + y}{x + ${n}y} = 2$ ($x, y \\neq 0$), find $x : y$.` },
            options: shuffleOptions(correct, [`${lhs / g} : ${rhs / g}`, `${m2} : ${n}`, `${n} : ${m2}`]),
            solution: {
              zh: [`1. $${m2}x + y = 2x + ${2 * n}y \\implies ${lhs}x = ${rhs}y \\implies x : y = ${correct}$。`],
              en: [`1. $${lhs}x = ${rhs}y \\implies x : y = ${correct}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '三連比代入代數分式', en: 'Ratio Substitution' },
        gen: () => {
          const p = randInt(1, 3), q = randInt(2, 4), r = randInt(3, 6);
          const correct = fmtFrac(2 * p + q, q + r);
          return {
            prompt: { zh: `若 $a : b : c = ${p} : ${q} : ${r}$，求 $\\dfrac{2a + b}{b + c}$ 的值。`, en: `If $a : b : c = ${p} : ${q} : ${r}$, find $\\dfrac{2a + b}{b + c}$.` },
            options: shuffleOptions(correct, [fmtFrac(p + q, q + r), fmtFrac(2 * p + q, p + r), fmtFrac(q + r, 2 * p + q)]),
            solution: {
              zh: [`1. 設 $a=${p}k, b=${q}k, c=${r}k$，代入得 $${correct}$。`],
              en: [`1. Let $a=${p}k, b=${q}k, c=${r}k$, giving $${correct}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '地圖比例尺面積換算', en: 'Map Scale Area Conversion' },
        gen: () => {
          const scale = pick([2000, 5000, 10000]), mapArea = randInt(3, 8), mPerCm = scale / 100, actualM2 = mapArea * mPerCm * mPerCm;
          return {
            prompt: { zh: `某地圖的比例尺為 $1 : ${scale}$。若某公園在地圖上的面積為 $${mapArea}\\text{ cm}^2$，求其實際面積（以 $\\text{m}^2$ 表示）。`, en: `A map has scale $1 : ${scale}$. If a park has area $${mapArea}\\text{ cm}^2$ on the map, find its actual area in $\\text{m}^2$.` },
            options: shuffleOptions(`${actualM2.toLocaleString()} \\text{ m}^2`, [`${(mapArea * mPerCm).toLocaleString()} \\text{ m}^2`, `${(actualM2 * 100).toLocaleString()} \\text{ m}^2`, `${(mapArea * scale).toLocaleString()} \\text{ m}^2`]),
            solution: {
              zh: [`1. $1\\text{ cm} = ${mPerCm}\\text{ m} \\implies 1\\text{ cm}^2 = ${mPerCm * mPerCm}\\text{ m}^2$，實際面積 $= ${actualM2}\\text{ m}^2$。`],
              en: [`1. $1\\text{ cm}^2 = ${mPerCm * mPerCm}\\text{ m}^2$, so actual area $= ${actualM2}\\text{ m}^2$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 07: 變分（通常部分變）Variation - Partial Variation
  // -----------------------------------------------------------------------
  {
    id: 'variation',
    num: '07',
    title: { zh: '變分（通常部分變）', en: 'Variation (Partial Variation)' },
    tag: { zh: '甲部(2) 必考5-6分大題', en: 'Paper 1 Section A(2)' },
    subtitle: {
      zh: '設出兩個不同變分常數 $y = k_1 + k_2 x^2$，代入兩組條件解聯立方程並解決實際應用題。',
      en: 'Set up two distinct constants $y = k_1 + k_2 x^2$, solve simultaneous equations, and apply to real contexts.'
    },
    examples: [
      {
        name: { zh: '基礎：常數部分 + 隨 x² 正變', en: 'Foundation: Constant + Direct as x²' },
        prompt: { zh: '已知 $y$ 一部分為常數，一部分隨 $x^2$ 正變。當 $x = 1$ 時，$y = 7$；當 $x = 2$ 時，$y = 19$。求當 $x = 3$ 時 $y$ 的值。', en: '$y$ is partly constant and partly varies directly as $x^2$. When $x = 1$, $y = 7$; when $x = 2$, $y = 19$. Find $y$ when $x = 3$.' },
        steps: [
          {
            title: { zh: '步驟 1：設 $y = k_1 + k_2 x^2$（必須用兩個不同常數）', en: 'Step 1: Set $y = k_1 + k_2 x^2$ ($k_1, k_2 \\neq 0$)' },
            math: '$$k_1 + k_2 = 7 \\; \\text{ 及 } \\; k_1 + 4k_2 = 19 \\implies \\color{#f472b6}{k_2 = 4}, \\; \\color{#38bdf8}{k_1 = 3}$$',
            tip: { zh: '切勿寫成 $y = k + kx^2$！解得 $y = 3 + 4x^2$。', en: 'Never use the same constant $k$ for both parts! Here $y = 3 + 4x^2$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="75" text-anchor="middle" fill="#38bdf8" font-size="22" font-weight="bold">y = 3 + 4x²</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '變分方程 y = 3 + 4x²', en: 'Equation y = 3 + 4x²' } }]
          },
          {
            title: { zh: '步驟 2：代入 $x = 3$ 求 $y$', en: 'Step 2: Substitute $x = 3$' },
            math: '$$y = 3 + 4(3)^2 = 3 + 36 = \\color{#4ade80}{39}$$',
            tip: { zh: '先算 $3^2 = 9$ 再乘 $4$ 得 $36$。', en: 'Compute $3^2 = 9$ first, then $4 \\times 9 + 3 = 39$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">y = 39</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最終答案 39', en: 'Final value 39' } }]
          }
        ]
      },
      {
        name: { zh: '標準：DSE 成本文字應用題', en: 'Standard: Production Cost Word Problem' },
        prompt: { zh: '印刷 $n$ 本書的總成本 $\\$C$ 一部分為常數，一部分隨 $n$ 正變。若印 $100$ 本成本為 $\\$2500$，印 $300$ 本成本為 $\\$5500$，求印 $200$ 本的成本。', en: 'The cost $\\$C$ of printing $n$ books is partly constant and partly varies directly as $n$. If $C = 2500$ when $n = 100$ and $C = 5500$ when $n = 300$, find $C$ when $n = 200$.' },
        steps: [
          {
            title: { zh: '步驟 1：設 $C = a + bn$ 並聯立求解', en: 'Step 1: Let $C = a + bn$ and solve simultaneously' },
            math: '$$\\begin{cases} a + 100b = 2500 \\\\ a + 300b = 5500 \\end{cases} \\implies 200b = 3000 \\implies \\color{#f472b6}{b = 15}, \\; \\color{#38bdf8}{a = 1000}$$',
            tip: { zh: '固定開機費 $a = \\$1000$，每本書邊際印刷費 $b = \\$15$。', en: 'Fixed setup cost $a = \\$1000$, marginal cost per book $b = \\$15$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#fbbf24"/>
              <text x="180" y="75" text-anchor="middle" fill="#fbbf24" font-size="20" font-weight="bold">C = 1000 + 15n</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '成本公式 C = 1000 + 15n', en: 'Cost formula' } }]
          },
          {
            title: { zh: '步驟 2：代入 $n = 200$ 計算總成本', en: 'Step 2: Substitute $n = 200$' },
            math: '$$C = 1000 + 15(200) = 1000 + 3000 = \\color{#4ade80}{\\$4000}$$',
            tip: { zh: '注意答題寫上貨幣單位 $\\$$。', en: 'Include the dollar sign $\\$$ in your final statement.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">$4000</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '總成本 $4000', en: 'Total cost $4000' } }]
          }
        ]
      },
      {
        name: { zh: '進階：正變 + 反變組合部分變', en: 'Advanced: Direct + Inverse Partial Variation' },
        prompt: { zh: '已知 $z$ 一部分隨 $x$ 正變，另一部分隨 $y$ 反變。當 $x = 2, y = 3$ 時，$z = 8$；當 $x = 5, y = 6$ 時，$z = 16$。求當 $x = 3, y = 2$ 時 $z$ 的值。', en: '$z$ partly varies directly as $x$ and partly varies inversely as $y$. When $x = 2, y = 3$, $z = 8$; when $x = 5, y = 6$, $z = 16$. Find $z$ when $x = 3, y = 2$.' },
        steps: [
          {
            title: { zh: '步驟 1：設 $z = k_1 x + \\frac{k_2}{y}$ 並消元求解', en: 'Step 1: Set $z = k_1 x + \\frac{k_2}{y}$ and solve' },
            math: '$$2k_1 + \\frac{k_2}{3} = 8 \\; \\text{ 及 } \\; 5k_1 + \\frac{k_2}{6} = 16 \\implies \\color{#38bdf8}{k_1 = 3}, \\; \\color{#f472b6}{k_2 = 6}$$',
            tip: { zh: '第一式乘 $3$ 得 $6k_1 + k_2 = 24$，第二式乘 $6$ 得 $30k_1 + k_2 = 96$，相減得 $24k_1 = 72 \\implies k_1 = 3$！', en: 'Multiply equations by $3$ and $6$ to clear denominators before subtracting!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="75" text-anchor="middle" fill="#38bdf8" font-size="20" font-weight="bold">z = 3x + 6/y</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '公式 z = 3x + 6/y', en: 'Formula z = 3x + 6/y' } }]
          },
          {
            title: { zh: '步驟 2：代入 $x = 3, y = 2$', en: 'Step 2: Substitute $x = 3, y = 2$' },
            math: '$$z = 3(3) + \\frac{6}{2} = 9 + 3 = \\color{#4ade80}{12}$$',
            tip: { zh: '兩變數部分變只需按部就班清分母即可滿分！', en: 'Clear denominators first for effortless simultaneous solving!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">z = 12</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最終答案 12', en: 'Final value 12' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '部分變：常數 + 正變 (x²)', en: 'Partial Variation: Constant + x²' },
        gen: () => {
          const k1 = randInt(2, 6), k2 = randInt(2, 5), y1 = k1 + k2, y2 = k1 + 4 * k2, ans = k1 + 9 * k2;
          return {
            prompt: { zh: `已知 $y$ 一部分為常數，一部分隨 $x^2$ 正變。當 $x = 1$ 時，$y = ${y1}$；當 $x = 2$ 時，$y = ${y2}$。求當 $x = 3$ 時 $y$ 的值。`, en: `$y$ is partly constant and partly varies directly as $x^2$. When $x = 1$, $y = ${y1}$; when $x = 2$, $y = ${y2}$. Find $y$ when $x = 3$.` },
            options: shuffleOptions(`${ans}`, [`${k1 + 3 * k2}`, `${ans + k1}`, `${ans - k2}`]),
            solution: {
              zh: [`1. $y = ${k1} + ${k2}x^2$，當 $x = 3$ 時，$y = ${ans}$。`],
              en: [`1. $y = ${k1} + ${k2}x^2$, so when $x = 3$, $y = ${ans}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '聯變百分數增減', en: 'Percentage Change in Joint Variation' },
        gen: () => {
          const cases = [
            { dx: '+20\\%', dy: '-20\\%', ans: '\\text{增加 / Increases by } 80\\%', w1: '\\text{增加 / Increases by } 40\\%', w2: '\\text{增加 / Increases by } 60\\%', w3: '\\text{減少 / Decreases by } 20\\%' },
            { dx: '-20\\%', dy: '-20\\%', ans: '\\text{減少 / Decreases by } 20\\%', w1: '\\text{不變 / Unchanged}', w2: '\\text{減少 / Decreases by } 40\\%', w3: '\\text{增加 / Increases by } 20\\%' }
          ];
          const c = pick(cases);
          return {
            prompt: { zh: `已知 $z$ 隨 $x^2$ 正變且隨 $y$ 反變。若 $x$ 改變 $${c.dx}$ 且 $y$ 改變 $${c.dy}$，求 $z$ 的百分數變化。`, en: `$z$ varies directly as $x^2$ and inversely as $y$. If $x$ changes by $${c.dx}$ and $y$ changes by $${c.dy}$, find the percentage change in $z$.` },
            options: shuffleOptions(c.ans, [c.w1, c.w2, c.w3]),
            solution: {
              zh: [`1. 代入變化因子 $\\dfrac{(1+\\Delta x)^2}{1+\\Delta y}$ 計算百分數變化。`],
              en: [`1. Substitute change factors into $\\dfrac{(1+\\Delta x)^2}{1+\\Delta y}$ to obtain the percentage change.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '部分變：正變 + 反變', en: 'Partial Variation: Direct + Inverse' },
        gen: () => {
          const k1 = randInt(2, 4), k2 = randInt(4, 8), y1 = k1 + k2, y2 = 2 * k1 + k2 / 2, ans = 4 * k1 + k2 / 4;
          return {
            prompt: { zh: `已知 $y$ 一部分隨 $x$ 正變，一部分隨 $x$ 反變。當 $x = 1$ 時，$y = ${y1}$；當 $x = 2$ 時，$y = ${y2}$。求當 $x = 4$ 時 $y$ 的值。`, en: `$y$ partly varies directly as $x$ and partly inversely as $x$. When $x = 1$, $y = ${y1}$; when $x = 2$, $y = ${y2}$. Find $y$ when $x = 4$.` },
            options: shuffleOptions(`${ans}`, [`${ans + 2}`, `${k1 * 4 + k2}`, `${ans - 1.5}`]),
            solution: {
              zh: [`1. $y = ${k1}x + \\dfrac{${k2}}{x}$，當 $x = 4$ 時，$y = ${ans}$。`],
              en: [`1. $y = ${k1}x + \\dfrac{${k2}}{x}$, giving $y = ${ans}$ when $x = 4$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '部分變求方程式本身', en: 'Finding Partial Variation Formula' },
        gen: () => {
          const a = randInt(3, 8), b = randInt(2, 5), y1 = a + 2 * b, y2 = a + 5 * b;
          return {
            prompt: { zh: `已知 $y$ 一部分為常數，一部分隨 $x$ 正變。當 $x = 2$ 時，$y = ${y1}$；當 $x = 5$ 時，$y = ${y2}$。以 $x$ 表示 $y$。`, en: `$y$ is partly constant and partly varies directly as $x$. When $x = 2$, $y = ${y1}$; when $x = 5$, $y = ${y2}$. Express $y$ in terms of $x$.` },
            options: shuffleOptions(`y = ${a} + ${b}x`, [`y = ${b} + ${a}x`, `y = ${a} - ${b}x`, `y = ${a + b}x`]),
            solution: {
              zh: [`1. 解聯立方程得 $k_1 = ${a}, k_2 = ${b}$，故 $y = ${a} + ${b}x$。`],
              en: [`1. Solving gives $k_1 = ${a}, k_2 = ${b}$, so $y = ${a} + ${b}x$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 08: 基本多項式 Basic Polynomials
  // -----------------------------------------------------------------------
  {
    id: 'polynomials',
    num: '08',
    title: { zh: '基本多項式（因式、餘式定理及長除法）', en: 'Basic Polynomials' },
    tag: { zh: '甲部(2) 必考大題', en: 'Paper 1 Section A(2)' },
    subtitle: {
      zh: '運用因式定理 $f(a)=0$、長除法、餘式定理系統方程及二次除式餘數技巧。',
      en: 'Apply Factor Theorem $f(a)=0$, Long Division, Remainder Theorem systems, and quadratic divisors.'
    },
    examples: [
      {
        name: { zh: '基礎：因式定理求 k + 長除法徹底分解', en: 'Foundation: Factor Theorem + Long Division' },
        prompt: { zh: '設 $f(x) = 2x^3 + kx^2 - 5x - 6$。已知 $x - 2$ 為 $f(x)$ 的因式，求 $k$ 的值並徹底因式分解 $f(x)$。', en: 'Let $f(x) = 2x^3 + kx^2 - 5x - 6$. Given $x - 2$ is a factor of $f(x)$, find $k$ and factorize $f(x)$ completely.' },
        steps: [
          {
            title: { zh: '步驟 1：令 $f(2) = 0$ 求出 $k = -1$', en: 'Step 1: Set $f(2) = 0$ to find $k = -1$' },
            math: '$$f(2) = 2(8) + 4k - 10 - 6 = 0 \\implies 4k = 0 \\implies \\color{#38bdf8}{k = 0}$$',
            tip: { zh: '$16 - 10 - 6 = 0$，因此 $k = 0$，即 $f(x) = 2x^3 - 5x - 6$（注意欠 $x^2$ 項，長除法要補 $0x^2$）！', en: '$k = 0$, so $f(x) = 2x^3 + 0x^2 - 5x - 6$. Insert $0x^2$ during long division!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="18" font-weight="bold">k = 0 → 2x³ + 0x² - 5x - 6</text>
              <text x="180" y="92" text-anchor="middle" fill="#fbbf24" font-size="12">Always insert 0x² for missing terms!</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '缺項補零 0x²', en: 'Insert 0x² placeholder' } }]
          },
          {
            title: { zh: '步驟 2：長除法得商式 $2x^2 + 4x + 3$', en: 'Step 2: Long division yields quotient $2x^2 + 4x + 3$' },
            math: '$$f(x) = \\color{#4ade80}{(x - 2)(2x^2 + 4x + 3)}$$',
            tip: { zh: '檢查判別式 $\\Delta = 4^2 - 4(2)(3) = 16 - 24 = -8 < 0$，二次商式不能再分解！', en: 'Since $\\Delta = 4^2 - 4(2)(3) = -8 < 0$, the quadratic cannot be factorized further!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="19" font-weight="bold">(x - 2)(2x² + 4x + 3)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '徹底因式分解完成', en: 'Completely factorized' } }]
          }
        ]
      },
      {
        name: { zh: '標準：二次除式餘數 (設 Ax + B)', en: 'Standard: Quadratic Divisor Remainder (Ax + B)' },
        prompt: { zh: '多項式 $P(x)$ 除以 $x - 1$ 及 $x + 2$ 時，餘數分別為 $5$ 及 $-7$。求 $P(x)$ 除以 $(x - 1)(x + 2)$ 時的餘式。', en: 'When $P(x)$ is divided by $x - 1$ and $x + 2$, the remainders are $5$ and $-7$ respectively. Find the remainder when $P(x)$ is divided by $(x - 1)(x + 2)$.' },
        steps: [
          {
            title: { zh: '步驟 1：設餘式為一次式 $Ax + B$（比二次除式低一次）', en: 'Step 1: Let remainder be $Ax + B$ (degree $< 2$)' },
            math: '$$P(x) = (x - 1)(x + 2)Q(x) + \\color{#38bdf8}{Ax + B}$$',
            tip: { zh: '除式是二次式，餘式最高只能是一次式 $Ax + B$！', en: 'Dividing by a quadratic leaves a remainder of at most degree 1: $Ax + B$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">P(1) = A + B = 5</text>
              <text x="180" y="92" text-anchor="middle" fill="#f472b6" font-size="16" font-weight="bold">P(-2) = -2A + B = -7</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '餘式定理聯立方程', en: 'Remainder theorem system' } }]
          },
          {
            title: { zh: '步驟 2：代入 $x = 1$ 及 $x = -2$ 解聯立方程', en: 'Step 2: Substitute $x = 1$ and $x = -2$ to solve for $A, B$' },
            math: '$$3A = 12 \\implies A = 4, \\; B = 1 \\implies \\text{Remainder} = \\color{#4ade80}{4x + 1}$$',
            tip: { zh: '記得最後寫出完整多項式餘式 $4x + 1$，不要只寫 $A=4, B=1$！', en: 'Write the final remainder expression $4x + 1$, not just $A=4, B=1$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">Remainder = 4x + 1</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '餘式 4x + 1', en: 'Remainder 4x + 1' } }]
          }
        ]
      },
      {
        name: { zh: '進階：解三次方程並判斷有理根數目', en: 'Advanced: Solving Cubic & Rational Roots' },
        prompt: { zh: '設 $g(x) = x^3 - 4x^2 + x + 2$。已知 $g(2) = 0$，問方程 $g(x) = 0$ 有多少個有理根？', en: 'Let $g(x) = x^3 - 4x^2 + x + 2$. Given $g(2) = 0$, how many rational roots does $g(x) = 0$ have?' },
        steps: [
          {
            title: { zh: '步驟 1：長除法分解 $g(x) = (x - 2)(x^2 - 2x - 1)$', en: 'Step 1: Factorize $g(x) = (x - 2)(x^2 - 2x - 1)$' },
            math: '$$x - 2 = 0 \\implies \\color{#38bdf8}{x = 2}; \\qquad x^2 - 2x - 1 = 0 \\implies \\color{#f472b6}{x = 1 \\pm \\sqrt{2}}$$',
            tip: { zh: '$1 \\pm \\sqrt{2}$ 是無理數（含開方不盡的根號），只有 $x = 2$ 是有理根，故答案為 $1$ 個！', en: '$1 \\pm \\sqrt{2}$ are irrational! Only $x = 2$ is a rational root, so there is just $1$ rational root!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="35" y="25" width="290" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">x = 2 (Rational ✓)</text>
              <text x="180" y="92" text-anchor="middle" fill="#f472b6" font-size="15">x = 1 ± √2 (Irrational ✗)</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '1 個有理根', en: '1 rational root' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '餘式定理直接求餘數', en: 'Direct Remainder Theorem' },
        gen: () => {
          const k = randInt(2, 7), a = randInt(1, 3), R = 2 * Math.pow(a, 3) - k * Math.pow(a, 2) + 5;
          return {
            prompt: { zh: `當 $f(x) = 2x^3 - ${k}x^2 + 5$ 除以 $x - ${a}$ 時，求餘數。`, en: `Find the remainder when $f(x) = 2x^3 - ${k}x^2 + 5$ is divided by $x - ${a}$.` },
            options: shuffleOptions(`${R}`, [`${2 * Math.pow(-a, 3) - k * Math.pow(-a, 2) + 5}`, `${R - 5}`, `${R + k}`]),
            solution: {
              zh: [`1. 餘數 $= f(${a}) = 2(${a})^3 - ${k}(${a})^2 + 5 = ${R}$。`],
              en: [`1. Remainder $= f(${a}) = ${R}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '已知餘數反求係數 k', en: 'Find Coefficient from Remainder' },
        gen: () => {
          const k = randInt(2, 6), R = k - 5;
          return {
            prompt: { zh: `當 $f(x) = x^3 + kx^2 - 4$ 除以 $x + 1$ 時，餘數為 $${R}$。求 $k$。`, en: `When $f(x) = x^3 + kx^2 - 4$ is divided by $x + 1$, the remainder is $${R}$. Find $k$.` },
            options: shuffleOptions(`${k}`, [`${R + 3}`, `${-k}`, `${k + 2}`]),
            solution: {
              zh: [`1. $f(-1) = -1 + k - 4 = ${R} \\implies k = ${k}$。`],
              en: [`1. $f(-1) = k - 5 = ${R} \\implies k = ${k}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '一次式 (2x - 1) 除多項式餘數', en: 'Divisor (2x - 1) Remainder' },
        gen: () => {
          const c = randInt(3, 9), num = 2 * c - 1;
          return {
            prompt: { zh: `當 $f(x) = 4x^3 - 2x + ${c}$ 除以 $2x - 1$ 時，求餘數。`, en: `Find the remainder when $f(x) = 4x^3 - 2x + ${c}$ is divided by $2x - 1$.` },
            options: shuffleOptions(`\\dfrac{${num}}{2}`, [`${2 + c}`, `\\dfrac{${2 * c + 1}}{2}`, `${c}`]),
            solution: {
              zh: [`1. $f\\left(\\dfrac{1}{2}\\right) = 4\\left(\\dfrac{1}{8}\\right) - 1 + ${c} = \\dfrac{${num}}{2}$。`],
              en: [`1. $f\\left(\\dfrac{1}{2}\\right) = \\dfrac{1}{2} - 1 + ${c} = \\dfrac{${num}}{2}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '除法算式恆等式求值', en: 'Division Algorithm Identity' },
        gen: () => {
          const q = randInt(2, 5), r = randInt(3, 8);
          return {
            prompt: { zh: `多項式 $f(x)$ 除以 $x^2 - 1$ 時，商式為 $x + ${q}$ 且餘數為 $${r}$。求 $f(1)$。`, en: `When $f(x)$ is divided by $x^2 - 1$, the quotient is $x + ${q}$ and remainder is $${r}$. Find $f(1)$.` },
            options: shuffleOptions(`${r}`, [`${r + q + 1}`, `${q + 1}`, `${-r}`]),
            solution: {
              zh: [`1. $f(1) = (1^2 - 1)(1 + ${q}) + ${r} = ${r}$。`],
              en: [`1. $f(1) = 0 + ${r} = ${r}$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 09: 統計 Statistics
  // -----------------------------------------------------------------------
  {
    id: 'statistics',
    num: '09',
    title: { zh: '統計（集中趨勢與離差）', en: 'Statistics & Dispersion' },
    tag: { zh: '甲部/乙部 必考概念', en: 'Paper 1 & 2 Essential' },
    subtitle: {
      zh: '掌握四分位數間距 (IQR)、標準差，以及數據線性變換 $y = mx + c$ 對位置與離差的影響。',
      en: 'Master IQR, Standard Deviation, linear transformation $y = mx + c$, and unknown integer dataset constraints.'
    },
    examples: [
      {
        name: { zh: '基礎：有序數據求中位數與 IQR', en: 'Foundation: Median & IQR' },
        prompt: { zh: '求數據集 $\\{12, 15, 18, 21, 24, 29, 33, 40\\}$ 的中位數及四分位數間距 (IQR)。', en: 'Find the median and inter-quartile range (IQR) of $\\{12, 15, 18, 21, 24, 29, 33, 40\\}$.' },
        steps: [
          {
            title: { zh: '步驟 1：8 個數據平分上下兩半（各 4 個）', en: 'Step 1: Split 8 ordered data into lower 4 and upper 4' },
            math: '$$\\text{Median} = \\frac{21 + 24}{2} = \\color{#38bdf8}{22.5}, \\quad Q_1 = \\frac{15 + 18}{2} = 16.5, \\quad Q_3 = \\frac{29 + 33}{2} = 31$$',
            tip: { zh: '偶數個數據時，上下兩半各取中間兩個數的平均作為 $Q_1$ 和 $Q_3$！', en: 'For 8 data points, $Q_1$ is the mean of 2nd & 3rd, and $Q_3$ is the mean of 6th & 7th.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="25" y="25" width="310" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">Q₁ = 16.5  |  Med = 22.5  |  Q₃ = 31</text>
              <text x="180" y="92" text-anchor="middle" fill="#4ade80" font-size="18" font-weight="bold">IQR = 31 - 16.5 = 14.5</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: 'IQR = Q₃ - Q₁ = 14.5', en: 'IQR = 14.5' } }]
          },
          {
            title: { zh: '步驟 2：計算 $\\text{IQR} = Q_3 - Q_1 = 31 - 16.5 = 14.5$', en: 'Step 2: Compute $\\text{IQR} = Q_3 - Q_1 = 14.5$' },
            math: '$$\\text{IQR} = 31 - 16.5 = \\color{#4ade80}{14.5}$$',
            tip: { zh: '記住 IQR 是「上四分位數減下四分位數」，不是最大值減最小值（那是分佈域 Range）。', en: 'IQR $= Q_3 - Q_1$, whereas Range $= \\text{Max} - \\text{Min}$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">Med = 22.5, IQR = 14.5</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '計算完成', en: 'Done' } }]
          }
        ]
      },
      {
        name: { zh: '標準：線性變換 y = 2x - 5 對位置與離差影響', en: 'Standard: Linear Transformation y = 2x - 5' },
        prompt: { zh: '一組數據的平均值為 $18$，中位數為 $16$，IQR 為 $6$，標準差為 $3$。若每個數據變為 $2x - 5$，求新平均值、新中位數、新 IQR 及新標準差。', en: 'A data set has mean $18$, median $16$, IQR $6$, and SD $3$. If each datum $x$ becomes $2x - 5$, find the new mean, median, IQR, and SD.' },
        steps: [
          {
            title: { zh: '步驟 1：集中趨勢（平均值、中位數）受 $\\times 2$ 與 $-5$ 雙重影響', en: 'Step 1: Mean & Median follow BOTH $\\times 2$ and $-5$' },
            math: '$$\\text{New Mean} = 2(18) - 5 = \\color{#38bdf8}{31}, \\qquad \\text{New Median} = 2(16) - 5 = \\color{#38bdf8}{27}$$',
            tip: { zh: '位置量度直接代入 $2x - 5$ 即可！', en: 'Substitute directly into $2x - 5$ for location measures!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="30" y="25" width="300" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">Mean: 31  |  Median: 27</text>
              <text x="180" y="92" text-anchor="middle" fill="#fbbf24" font-size="16" font-weight="bold">IQR: 12   |  SD: 6 (Ignore -5!)</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '離差無視 -5，只乘 |2|', en: 'Dispersion ignores -5' } }]
          },
          {
            title: { zh: '步驟 2：離差（IQR、標準差）只乘 $|2|$，無視 $-5$', en: 'Step 2: IQR & SD multiply by $|2|$ only; ignore $-5$' },
            math: '$$\\text{New IQR} = 6 \\times 2 = \\color{#4ade80}{12}, \\qquad \\text{New SD} = 3 \\times 2 = \\color{#4ade80}{6}$$',
            tip: { zh: '平移 $-5$ 不改變數據間的闊度，所以離差不減 $5$！', en: 'Shifting by $-5$ does not change spread!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="18" font-weight="bold">31, 27, 12, 6</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '四項新統計量', en: 'All 4 new statistics' } }]
          }
        ]
      },
      {
        name: { zh: '進階：已知中位數、眾數與平均值求未知數據', en: 'Advanced: Unknown Data from Median & Mode' },
        prompt: { zh: '已知五個正整數 $4, 6, a, b, 11$（已按由小至大排列）的平均值為 $7$，且眾數為 $6$。求 $a$ 及 $b$ 的值。', en: 'Five positive integers $4, 6, a, b, 11$ (in ascending order) have mean $7$ and mode $6$. Find $a$ and $b$.' },
        steps: [
          {
            title: { zh: '步驟 1：利用眾數為 $6$ 確定 $a = 6$', en: 'Step 1: Since mode is $6$, $a$ must be $6$' },
            math: '$$\\text{Mode} = 6 \\implies \\color{#38bdf8}{a = 6}; \\qquad \\frac{4 + 6 + 6 + b + 11}{5} = 7 \\implies 27 + b = 35 \\implies \\color{#4ade80}{b = 8}$$',
            tip: { zh: '若 $b = 6$ 則會出現三個 $6$ 導致 $b = 8$ 不成立；唯一解為 $a = 6, b = 8$！', en: 'Mode $= 6$ forces $a = 6$, and the sum $35$ gives $b = 8$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">a = 6, b = 8</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '求得 a=6, b=8', en: 'Found a=6, b=8' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '數據乘 m 加 c 的平均值與標準差', en: 'Mean & SD under mx + c' },
        gen: () => {
          const mean = randInt(12, 30), sd = randInt(2, 6), m = randInt(2, 4), c = randInt(3, 10);
          const newMean = mean * m + c, newSd = sd * m;
          return {
            prompt: { zh: `一組數據的平均值為 $${mean}$，標準差為 $${sd}$。若把每個數據乘以 $${m}$ 再加上 $${c}$，求新平均值及新標準差。`, en: `A data set has mean $${mean}$ and SD $${sd}$. Each datum is multiplied by $${m}$ and added by $${c}$. Find the new mean and new SD.` },
            options: shuffleOptions(`${newMean} \\text{ , } ${newSd}`, [`${newMean} \\text{ , } ${newSd + c}`, `${mean * m} \\text{ , } ${newSd}`, `${newMean} \\text{ , } ${sd}`]),
            solution: {
              zh: [`1. 新平均值 $= ${mean}\\times ${m}+${c}=${newMean}$，新標準差 $= ${sd}\\times ${m}=${newSd}$。`],
              en: [`1. New mean $= ${newMean}$, new SD $= ${newSd}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '中位數與四分位數間距', en: 'Median & IQR' },
        gen: () => {
          const base = randInt(10, 20), arr = [base, base + 2, base + 4, base + 7, base + 9, base + 12, base + 15];
          return {
            prompt: { zh: `求數據集 $\\{${arr.join(', ')}\\}$ 的中位數及四分位數間距 (IQR)。`, en: `Find the median and IQR of $\\{${arr.join(', ')}\\}$.` },
            options: shuffleOptions(`${arr[3]} \\text{ , } ${arr[5] - arr[1]}`, [`${arr[3]} \\text{ , } ${arr[6] - arr[0]}`, `${arr[2]} \\text{ , } ${arr[5] - arr[1]}`, `${arr[3]} \\text{ , } ${arr[4] - arr[2]}`]),
            solution: {
              zh: [`1. 中位數 $= ${arr[3]}$，IQR $= ${arr[5]} - ${arr[1]} = ${arr[5] - arr[1]}$。`],
              en: [`1. Median $= ${arr[3]}$, IQR $= ${arr[5]} - ${arr[1]} = ${arr[5] - arr[1]}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '負倍數 (-mx + c) 與方差', en: 'Negative Multiplier & Variance' },
        gen: () => {
          const m = randInt(2, 4), c = randInt(5, 15), newVar = 4 * m * m;
          return {
            prompt: { zh: `若數據集 $\\{x_i\\}$ 的方差為 $4$，求新數據集 $\\{-${m}x_i + ${c}\\}$ 的方差。`, en: `If the variance of $\\{x_i\\}$ is $4$, find the variance of $\\{-${m}x_i + ${c}\\}$.` },
            options: shuffleOptions(`${newVar}`, [`${-newVar}`, `${4 * m}`, `${newVar + c}`]),
            solution: {
              zh: [`1. 新方差 $= 4 \\times (-${m})^2 = ${newVar}$。`],
              en: [`1. New variance $= 4 \\times (-${m})^2 = ${newVar}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '加入等於平均值的數據', en: 'Adding a Datum Equal to Mean' },
        gen: (lang = 'zh') => {
              const mean = randInt(25, 60);
              const isZh = lang === 'zh';
              const zhChoices = [
                '\\text{平均分不變，標準差減少}',
                '\\text{平均分不變，標準差不變}',
                '\\text{平均分增加，標準差減少}',
                '\\text{平均分不變，標準差增加}'
              ];
              const enChoices = [
                '\\text{Mean unchanged, SD decreases}',
                '\\text{Mean unchanged, SD unchanged}',
                '\\text{Mean increases, SD decreases}',
                '\\text{Mean unchanged, SD increases}'
              ];
              const order = [0, 1, 2, 3];
              for (let i = order.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [order[i], order[j]] = [order[j], order[i]];
              }
              const zhOrdered = order.map(i => zhChoices[i]);
              const enOrdered = order.map(i => enChoices[i]);
              return {
                prompt: {
                  zh: `某班平均分為 $${mean}$ 分，標準差為 $8$ 分。現加入一名得 $${mean}$ 分的新生，問新平均分及標準差有何變化？`,
                  en: `The mean and SD of a class are $${mean}$ and $8$. A new student scoring $${mean}$ joins. How do mean and SD change?`
                },
                options: {
                  choices: isZh ? zhOrdered : enOrdered,
                  answer: isZh ? zhChoices[0] : enChoices[0],
                  bilingualChoices: { zh: zhOrdered, en: enOrdered },
                  answerIndex: order.indexOf(0)
                },
                solution: {
                  zh: ['1. 加入等於平均值的數據，平均分不變；因總項數增加而離差平方和不變，標準差必然減少。'],
                  en: ['1. Adding a datum equal to the mean leaves the mean unchanged; since n increases while the sum of squared deviations stays constant, SD decreases.']
                }
              };
            }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 10: 求積法 Mensuration
  // -----------------------------------------------------------------------
  {
    id: 'mensuration',
    num: '10',
    title: { zh: '求積法（扇形與相似立體）', en: 'Mensuration (Sectors & Solids)' },
    tag: { zh: '甲部/乙部 幾何計算', en: 'Paper 1 & 2 Geometry' },
    subtitle: {
      zh: '熟記扇形弧長與面積公式、相似立體體積比 $(l_1:l_2)^3$ 及金屬熔鑄體積守恆。',
      en: 'Master sector arc length & area, similar solid volume ratios $(l_1:l_2)^3$, and volume conservation on melting.'
    },
    examples: [
      {
        name: { zh: '基礎：扇形面積反求圓心角及弧長', en: 'Foundation: Sector Angle & Arc Length' },
        prompt: { zh: '某扇形半徑為 $12\\text{ cm}$，面積為 $48\\pi\\text{ cm}^2$。求圓心角 $\\theta$ 及弧長（以 $\\pi$ 表示）。', en: 'A sector of radius $12\\text{ cm}$ has area $48\\pi\\text{ cm}^2$. Find angle $\\theta$ and arc length in terms of $\\pi$.' },
        steps: [
          {
            title: { zh: '步驟 1：代扇形面積公式求 $\\theta = 120^\\circ$，再求弧長 $= 8\\pi\\text{ cm}$', en: 'Step 1: Solve $\\theta = 120^\\circ$, then arc length $= 8\\pi\\text{ cm}$' },
            math: '$$\\frac{\\theta}{360^\\circ}\\pi(12)^2 = 48\\pi \\implies \\color{#38bdf8}{\\theta = 120^\\circ}; \\qquad \\text{Arc} = \\frac{120^\\circ}{360^\\circ}(2\\pi)(12) = \\color{#4ade80}{8\\pi\\text{ cm}}$$',
            tip: { zh: '扇形周界要記得加兩條半徑（$8\\pi + 24$），而「弧長」則只算彎曲部分 $8\\pi$！', en: 'Arc length is just $8\\pi$, whereas sector perimeter adds $2r$ ($8\\pi + 24$)!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <path d="M 180 115 L 110 55 A 90 90 0 0 1 250 55 Z" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="2.5"/>
              <text x="180" y="92" text-anchor="middle" fill="#fbbf24" font-size="14" font-weight="bold">θ = 120°</text>
              <text x="180" y="34" text-anchor="middle" fill="#4ade80" font-size="15" font-weight="bold">Arc = 8π cm</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '弧長 = 8π cm', en: 'Arc length = 8π cm' } }]
          }
        ]
      },
      {
        name: { zh: '標準：相似圓錐面積比轉體積比', en: 'Standard: Similar Cones Volume Ratio' },
        prompt: { zh: '兩個相似圓錐的曲面面積之比為 $4 : 9$。若小圓錐體積為 $32\\text{ cm}^3$，求大圓錐體積。', en: 'The curved surface areas of two similar cones are in ratio $4 : 9$. If the smaller volume is $32\\text{ cm}^3$, find the larger volume.' },
        steps: [
          {
            title: { zh: '步驟 1：面積比開方得長度比 $2 : 3$，再立方得體積比 $8 : 27$', en: 'Step 1: Area ratio $4:9 \\to$ Linear $2:3 \\to$ Volume $8:27$' },
            math: '$$\\frac{l_1}{l_2} = \\sqrt{\\frac{4}{9}} = \\frac{2}{3} \\implies \\frac{V_1}{V_2} = \\left(\\frac{2}{3}\\right)^3 = \\frac{8}{27} \\implies V_2 = 32 \\times \\frac{27}{8} = \\color{#4ade80}{108\\text{ cm}^3}$$',
            tip: { zh: '必須經過「長度比 $2:3$」中轉，切勿直接把 $4:9$ 立方！', en: 'Always pass through the linear ratio $2:3$ first!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#fbbf24" font-size="15">V₁ : V₂ = 8 : 27</text>
              <text x="180" y="94" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">V₂ = 108 cm³</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '大圓錐體積 108 cm³', en: 'Larger volume 108 cm³' } }]
          }
        ]
      },
      {
        name: { zh: '進階：熔鑄金屬球體積守恆', en: 'Advanced: Melting & Recasting Solids' },
        prompt: { zh: '將一個半徑為 $6\\text{ cm}$ 的實心金屬球體熔化，並重鑄成若干個底半徑為 $2\\text{ cm}$、高為 $3\\text{ cm}$ 的實心小圓錐體。求可鑄成多少個小圓錐體？', en: 'A solid metal sphere of radius $6\\text{ cm}$ is melted and recast into solid cones of base radius $2\\text{ cm}$ and height $3\\text{ cm}$. How many cones are formed?' },
        steps: [
          {
            title: { zh: '步驟 1：球體體積除以單個圓錐體積', en: 'Step 1: Divide sphere volume by single cone volume' },
            math: '$$N = \\frac{\\frac{4}{3}\\pi (6)^3}{\\frac{1}{3}\\pi (2)^2 (3)} = \\frac{288\\pi}{4\\pi} = \\color{#4ade80}{72}$$',
            tip: { zh: '兩邊保持 $\\pi$ 直接約簡，計算極快！', en: 'Keep $\\pi$ unexpanded so it cancels cleanly!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">72 cones</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '可鑄成 72 個', en: '72 cones formed' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '相似立體面積比轉體積比', en: 'Similar Solids Area to Volume' },
        gen: () => {
          const p = pick([{ a1: 4, a2: 9, l1: 2, l2: 3, v1: 16, v2: 54 }, { a1: 9, a2: 16, l1: 3, l2: 4, v1: 54, v2: 128 }]);
          return {
            prompt: { zh: `兩個相似立體的表面積之比為 $${p.a1} : ${p.a2}$。若較小立體體積為 $${p.v1}\\text{ cm}^3$，求較大立體體積。`, en: `Surface areas of two similar solids are in ratio $${p.a1} : ${p.a2}$. If smaller volume is $${p.v1}\\text{ cm}^3$, find larger volume.` },
            options: shuffleOptions(`${p.v2} \\text{ cm}^3`, [`${Math.round(p.v1 * p.a2 / p.a1)} \\text{ cm}^3`, `${Math.round(p.v1 * p.l2 / p.l1)} \\text{ cm}^3`, `${p.v2 * 2} \\text{ cm}^3`]),
            solution: {
              zh: [`1. 長度比 $${p.l1}:${p.l2} \\implies$ 體積比 $${Math.pow(p.l1, 3)}:${Math.pow(p.l2, 3)}$，得 $${p.v2}\\text{ cm}^3$。`],
              en: [`1. Volume ratio $${Math.pow(p.l1, 3)}:${Math.pow(p.l2, 3)}$ gives $${p.v2}\\text{ cm}^3$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '扇形面積計算', en: 'Sector Area' },
        gen: () => {
          const r = pick([6, 9, 12]), angle = pick([60, 120, 150]), areaNum = (angle / 360) * r * r;
          return {
            prompt: { zh: `某扇形半徑為 $${r}\\text{ cm}$，圓心角為 $${angle}^\\circ$。求扇形面積（以 $\\pi$ 表示）。`, en: `Find the area of a sector with radius $${r}\\text{ cm}$ and angle $${angle}^\\circ$ in terms of $\\pi$.` },
            options: shuffleOptions(`${areaNum}\\pi \\text{ cm}^2`, [`${(angle / 360) * 2 * r}\\pi \\text{ cm}^2`, `${areaNum * 2}\\pi \\text{ cm}^2`, `${r * r}\\pi \\text{ cm}^2`]),
            solution: {
              zh: [`1. 面積 $= \\dfrac{${angle}^\\circ}{360^\\circ}\\pi(${r})^2 = ${areaNum}\\pi\\text{ cm}^2$。`],
              en: [`1. Area $= \\dfrac{${angle}^\\circ}{360^\\circ}\\pi(${r})^2 = ${areaNum}\\pi\\text{ cm}^2$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '平截頭體 (Frustum) 體積差', en: 'Volume of a Frustum' },
        gen: () => {
          const smallV = randInt(4, 12), frustumV = smallV * 7;
          return {
            prompt: { zh: `某直立圓錐被平行於底面的平面截去頂部，頂部小圓錐的高是原大圓錐高的一半。若小圓錐體積為 $${smallV}\\text{ cm}^3$，求餘下平截頭體的體積。`, en: `A cone is cut parallel to its base so the top cone has half the original height. If the top cone has volume $${smallV}\\text{ cm}^3$, find the frustum volume.` },
            options: shuffleOptions(`${frustumV} \\text{ cm}^3`, [`${smallV * 8} \\text{ cm}^3`, `${smallV * 3} \\text{ cm}^3`, `${smallV * 4} \\text{ cm}^3`]),
            solution: {
              zh: [`1. 體積比 $1^3 : 2^3 = 1 : 8$，平截頭體體積 $= ${smallV} \\times (8 - 1) = ${frustumV}\\text{ cm}^3$。`],
              en: [`1. Volume ratio $1 : 8$, so frustum volume $= ${smallV} \\times 7 = ${frustumV}\\text{ cm}^3$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '圓柱熔鑄小球體', en: 'Melting Cylinder into Spheres' },
        gen: () => {
          const r = pick([2, 3]), R = 2 * r, h = 4 * r;
          return {
            prompt: { zh: `將底半徑 $${R}\\text{ cm}$、高 $${h}\\text{ cm}$ 的實心圓柱熔化重鑄成半徑 $${r}\\text{ cm}$ 的實心小球體，可鑄成多少個？`, en: `A solid cylinder of radius $${R}\\text{ cm}$ and height $${h}\\text{ cm}$ is melted into solid spheres of radius $${r}\\text{ cm}$. How many spheres are formed?` },
            options: shuffleOptions(`12`, [`8`, `16`, `6`]),
            solution: {
              zh: [`1. $\\dfrac{\\pi(${R})^2(${h})}{\\frac{4}{3}\\pi(${r})^3} = 12$ 個。`],
              en: [`1. Dividing volumes gives $12$ spheres.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 11: 含有排列與組合的概率 Probability with P & C
  // -----------------------------------------------------------------------
  {
    id: 'probability',
    num: '11',
    title: { zh: '含有排列與組合的概率', en: 'Probability with nPr & nCr' },
    tag: { zh: '乙部 必考重點', en: 'Paper 1 & 2 Section B' },
    subtitle: {
      zh: '用組合 $C^n_r$ 計算無順序抽樣、用 $P^n_r$ 與捆綁法處理排隊相鄰問題，善用互補事件 $1 - P(\\text{相反})$。',
      en: 'Use $C^n_r$ for unordered selections, $P^n_r$ bundling for queues, and $1 - P(\\text{complement})$ for "at least".'
    },
    examples: [
      {
        name: { zh: '基礎：委員會抽樣（「至少有1名女生」）', en: 'Foundation: Committee Selection' },
        prompt: { zh: '某班有 $6$ 男 $4$ 女，隨機選 $3$ 人組委員會，求至少有 $1$ 名女生的概率。', en: 'From $6$ boys and $4$ girls, $3$ are randomly chosen for a committee. Find the probability of at least $1$ girl.' },
        steps: [
          {
            title: { zh: '步驟 1：互補事件 $1 - P(\\text{3人全男})$', en: 'Step 1: Complement $1 - P(\\text{all 3 boys})$' },
            math: '$$P = 1 - \\frac{C^6_3}{C^{10}_3} = 1 - \\frac{20}{120} = \\color{#4ade80}{\\frac{5}{6}}$$',
            tip: { zh: '委員會無職位之分用組合 $C^n_r$，互補法比逐類相加快三倍！', en: 'Use $C^n_r$ and the complement rule for a 1-step solution!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">1 - 20/120 = 5/6</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '至少 1 女概率 5/6', en: 'Probability 5/6' } }]
          }
        ]
      },
      {
        name: { zh: '標準：排隊相鄰捆綁法 ($n!$)', en: 'Standard: Adjacent Bundling' },
        prompt: { zh: '$4$ 男 $2$ 女隨機排成一列，求 $2$ 名女生相鄰而排的概率。', en: '$4$ boys and $2$ girls line up randomly. Find the probability that the $2$ girls stand together.' },
        steps: [
          {
            title: { zh: '步驟 1：把 $2$ 名女生捆綁成 $1$ 個大單位 $\\implies 5! \\times 2!$', en: 'Step 1: Bundle $2$ girls as $1$ unit $\\implies 5! \\times 2!$' },
            math: '$$P = \\frac{5! \\times 2!}{6!} = \\frac{2}{6} = \\color{#4ade80}{\\frac{1}{3}}$$',
            tip: { zh: '捆綁後共 $5$ 個單位排隊有 $5!$ 種，捆綁內部 $2$ 人互換有 $2!$ 種！', en: '$5$ units line up in $5!$ ways and the $2$ girls swap in $2!$ ways.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">5! × 2! / 6! = 1/3</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '相鄰概率 1/3', en: 'Probability 1/3' } }]
          }
        ]
      },
      {
        name: { zh: '進階：特定兩人必須分開排隊（插空法）', en: 'Advanced: Separated Queue (Gap Method)' },
        prompt: { zh: '$4$ 名男生和 $3$ 名女生隨機排成一列，求沒有任何兩名女生相鄰的概率。', en: '$4$ boys and $3$ girls line up randomly in a row. Find the probability that no two girls stand next to each other.' },
        steps: [
          {
            title: { zh: '步驟 1：先排 $4$ 名男生 ($4!$)，產生 $5$ 個空隙插入 $3$ 名女生 ($P^5_3$)', en: 'Step 1: Arrange $4$ boys ($4!$), then place $3$ girls in $5$ gaps ($P^5_3$)' },
            math: '$$P = \\frac{4! \\times P^5_3}{7!} = \\frac{24 \\times 60}{5040} = \\color{#4ade80}{\\frac{2}{7}}$$',
            tip: { zh: '超過 $2$ 人不相鄰時，必須用「插空法」而非 $1 - \\text{捆綁法}$（因為部分相鄰也算違反規則）！', en: 'For $3+$ people separated, use the Gap Method ($P^5_3$), NOT $1 - \\text{bundling}$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="58" text-anchor="middle" fill="#38bdf8" font-size="14">_ B₁ _ B₂ _ B₃ _ B₄ _ (5 Gaps)</text>
              <text x="180" y="94" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">P = 2 / 7</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '插空法概率 2/7', en: 'Gap method P = 2/7' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '互補事件「至少抽到 1 個」', en: 'Complement Rule ("At least 1")' },
        gen: () => {
          const s = pick([
            { b: 5, g: 3, ans: '\\dfrac{9}{14}', w1: '\\dfrac{5}{14}', w2: '\\dfrac{3}{28}', w3: '\\dfrac{15}{28}' },
            { b: 4, g: 3, ans: '\\dfrac{5}{7}', w1: '\\dfrac{2}{7}', w2: '\\dfrac{3}{7}', w3: '\\dfrac{4}{7}' },
            { b: 4, g: 5, ans: '\\dfrac{5}{6}', w1: '\\dfrac{1}{6}', w2: '\\dfrac{5}{18}', w3: '\\dfrac{2}{3}' }
          ]);
          return {
            prompt: { zh: `袋中有 $${s.b}$ 個紅球和 $${s.g}$ 個白球。現隨機同時抽出 $2$ 個球，求至少抽到 $1$ 個白球的概率。`, en: `A bag has $${s.b}$ red and $${s.g}$ white balls. If $2$ balls are drawn simultaneously, find the probability of getting at least $1$ white ball.` },
            options: shuffleOptions(s.ans, [s.w1, s.w2, s.w3]),
            solution: {
              zh: [`1. $1 - \\dfrac{C^{${s.b}}_2}{C^{${s.b + s.g}}_2} = ${s.ans}$。`],
              en: [`1. $1 - \\dfrac{C^{${s.b}}_2}{C^{${s.b + s.g}}_2} = ${s.ans}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '一男一女組合抽樣', en: '1 Boy & 1 Girl Selection' },
        gen: () => {
          const b = randInt(4, 6), g = randInt(3, 5), total = ((b + g) * (b + g - 1)) / 2, fav = b * g;
          const correct = fmtFrac(fav, total);
          return {
            prompt: { zh: `某小組有 $${b}$ 名男生和 $${g}$ 名女生。隨機選出 $2$ 人，求選出 $1$ 男 $1$ 女的概率。`, en: `From $${b}$ boys and $${g}$ girls, $2$ are randomly selected. Find the probability of $1$ boy and $1$ girl.` },
            options: shuffleOptions(correct, [fmtFrac(fav, total * 2), fmtFrac(b + g, total), fmtFrac(fav * 2, total + 4)]),
            solution: {
              zh: [`1. $\\dfrac{C^{${b}}_1 C^{${g}}_1}{C^{${b + g}}_2} = ${correct}$。`],
              en: [`1. $\\dfrac{C^{${b}}_1 C^{${g}}_1}{C^{${b + g}}_2} = ${correct}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '排隊相鄰捆綁法', en: 'Adjacent Line-up Bundling' },
        gen: () => {
          const b = randInt(3, 6), correct = fmtFrac(2, b + 2);
          return {
            prompt: { zh: `$${b}$ 名男生和 $2$ 名女生隨機排成一列，求 $2$ 名女生相鄰的概率。`, en: `$${b}$ boys and $2$ girls line up randomly. Find the probability that the $2$ girls stand next to each other.` },
            options: shuffleOptions(correct, [fmtFrac(1, b + 2), fmtFrac(2, b + 1), fmtFrac(1, (b + 2) * (b + 1))]),
            solution: {
              zh: [`1. $\\dfrac{(${b + 1})! \\times 2!}{(${b + 2})!} = ${correct}$。`],
              en: [`1. $\\dfrac{(${b + 1})! \\times 2!}{(${b + 2})!} = ${correct}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '排隊不相鄰概率', en: 'Non-Adjacent Queue Probability' },
        gen: () => {
          const b = randInt(3, 5), correct = fmtFrac(b, b + 2);
          return {
            prompt: { zh: `$${b}$ 名男生和 $2$ 名女生隨機排成一列，求 $2$ 名女生互不相鄰的概率。`, en: `$${b}$ boys and $2$ girls line up randomly. Find the probability that the $2$ girls do NOT stand together.` },
            options: shuffleOptions(correct, [fmtFrac(2, b + 2), fmtFrac(b - 1, b + 2), fmtFrac(b, b + 1)]),
            solution: {
              zh: [`1. $1 - \\dfrac{2}{${b + 2}} = ${correct}$。`],
              en: [`1. $1 - \\dfrac{2}{${b + 2}} = ${correct}$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 12: 基本等差數列及等比數列 AS & GS
  // -----------------------------------------------------------------------
  {
    id: 'sequences',
    num: '12',
    title: { zh: '基本等差及等比數列', en: 'Arithmetic & Geometric Sequences' },
    tag: { zh: '乙部 必考重點', en: 'Paper 1 & 2 Section B' },
    subtitle: {
      zh: '掌握等差 $T_n = a+(n-1)d$、$S_n$ 公式、等比 $T_n = ar^{n-1}$、$S_\\infty = \\frac{a}{1-r}$ 及 $T_n = S_n - S_{n-1}$。',
      en: 'Master AS $T_n$ & $S_n$, GS $T_n$ & $S_\\infty = \\frac{a}{1-r}$, and finding $T_n = S_n - S_{n-1}$.'
    },
    examples: [
      {
        name: { zh: '基礎：等差數列由兩項求 a, d 與 S₂₀', en: 'Foundation: AS from Two Terms' },
        prompt: { zh: '某等差數列 (AS) 的第 $4$ 項為 $17$，第 $9$ 項為 $37$。求首項 $a$、公差 $d$ 及首 $20$ 項之和 $S_{20}$。', en: 'The 4th and 9th terms of an AS are $17$ and $37$ respectively. Find $a$, $d$, and $S_{20}$.' },
        steps: [
          {
            title: { zh: '步驟 1：相減求公差 $d = 4$，代回求首項 $a = 5$', en: 'Step 1: Subtract to find $d = 4$, then $a = 5$' },
            math: '$$(a + 8d) - (a + 3d) = 37 - 17 \\implies 5d = 20 \\implies \\color{#38bdf8}{d = 4}, \\; \\color{#f472b6}{a = 5}$$',
            tip: { zh: '$T_9 - T_4$ 剛好相差 $(9 - 4)d = 5d$，直接相減超快！', en: '$T_9 - T_4 = 5d = 20 \\implies d = 4$ immediately!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">a = 5, d = 4</text>
              <text x="180" y="94" text-anchor="middle" fill="#4ade80" font-size="20" font-weight="bold">S₂₀ = 10[10 + 19(4)] = 860</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: 'S₂₀ = 860', en: 'S₂₀ = 860' } }]
          }
        ]
      },
      {
        name: { zh: '標準：等比數列 (GS) 與無限項之和 S∞', en: 'Standard: GS & Sum to Infinity' },
        prompt: { zh: '某等比數列 (GS) 的第 $2$ 項為 $12$，第 $5$ 項為 $\\dfrac{3}{2}$。求公比 $r$ 及無限項之和 $S_\\infty$。', en: 'The 2nd and 5th terms of a GS are $12$ and $\\dfrac{3}{2}$ respectively. Find $r$ and $S_\\infty$.' },
        steps: [
          {
            title: { zh: '步驟 1：兩項相除求 $r^3 = \\frac{1}{8} \\implies r = \\frac{1}{2}$，$a = 24$', en: 'Step 1: Divide terms to get $r^3 = \\frac{1}{8} \\implies r = \\frac{1}{2}$, $a = 24$' },
            math: '$$\\frac{ar^4}{ar} = \\frac{3/2}{12} \\implies r^3 = \\frac{1}{8} \\implies \\color{#38bdf8}{r = \\frac{1}{2}}, \\quad \\color{#f472b6}{a = 24}$$',
            tip: { zh: '奇數次方 $r^3 = \\frac{1}{8}$ 只有一個實根 $r = \\frac{1}{2}$。', en: 'Odd power $r^3 = \\frac{1}{8}$ has unique real root $r = \\frac{1}{2}$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#1e293b" stroke="#38bdf8"/>
              <text x="180" y="75" text-anchor="middle" fill="#38bdf8" font-size="20" font-weight="bold">a = 24, r = 1/2</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '首項 24，公比 0.5', en: 'a = 24, r = 0.5' } }]
          },
          {
            title: { zh: '步驟 2：代入 $S_\\infty = \\frac{a}{1 - r} = 48$', en: 'Step 2: Substitute into $S_\\infty = \\frac{a}{1 - r} = 48$' },
            math: '$$S_\\infty = \\frac{24}{1 - \\frac{1}{2}} = \\color{#4ade80}{48}$$',
            tip: { zh: '注意公式分子是首項 $a = 24$，切勿誤代入第 $2$ 項 $12$！', en: 'Use the 1st term $a = 24$ in $S_\\infty = \\frac{a}{1-r}$, NOT $T_2 = 12$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">S∞ = 48</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '無限項之和 48', en: 'Sum to infinity 48' } }]
          }
        ]
      },
      {
        name: { zh: '進階：由 Sₙ 公式反求通項 Tₙ', en: 'Advanced: Finding Tₙ from Sₙ' },
        prompt: { zh: '已知某數列的首 $n$ 項之和為 $S_n = 3n^2 + 2n$。求通項 $T_n$。', en: 'The sum of the first $n$ terms of a sequence is $S_n = 3n^2 + 2n$. Find the general term $T_n$.' },
        steps: [
          {
            title: { zh: '步驟 1：利用 $T_n = S_n - S_{n-1}$ 展開化簡', en: 'Step 1: Compute $T_n = S_n - S_{n-1}$' },
            math: '$$T_n = (3n^2 + 2n) - [3(n - 1)^2 + 2(n - 1)] = \\color{#4ade80}{6n - 1}$$',
            tip: { zh: '最後必做驗證：代入 $n = 1$ 得 $T_1 = 6(1)-1 = 5$，與 $S_1 = 3(1)+2 = 5$ 吻合，故對所有 $n \\ge 1$ 成立！', en: 'Verify $n = 1$: $T_1 = 5 = S_1$, confirming $T_n = 6n - 1$ holds for all $n \\ge 1$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="24" font-weight="bold">Tₙ = 6n - 1</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '通項公式 6n - 1', en: 'General term 6n - 1' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '等差數列求第 n 項', en: 'AS nth Term' },
        gen: () => {
          const a = randInt(2, 9), d = randInt(3, 7), n = randInt(8, 16), tn = a + (n - 1) * d;
          return {
            prompt: { zh: `某等差數列首項為 $${a}$，公差為 $${d}$。求第 $${n}$ 項 $T_{${n}}$。`, en: `An AS has 1st term $${a}$ and common difference $${d}$. Find $T_{${n}}$.` },
            options: shuffleOptions(`${tn}`, [`${a + n * d}`, `${a + (n + 1) * d}`, `${tn - d}`]),
            solution: { zh: [`1. $T_{${n}} = ${a} + ${n - 1}(${d}) = ${tn}$。`], en: [`1. $T_{${n}} = ${a} + ${n - 1}(${d}) = ${tn}$.`] }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '等差數列首 n 項之和', en: 'AS Sum of First n Terms' },
        gen: () => {
          const a = randInt(2, 6), d = randInt(2, 5), n = pick([8, 10, 12]), sn = (n / 2) * (2 * a + (n - 1) * d);
          return {
            prompt: { zh: `某等差數列首項為 $${a}$，公差為 $${d}$。求首 $${n}$ 項之和 $S_{${n}}$。`, en: `An AS has 1st term $${a}$ and common difference $${d}$. Find $S_{${n}}$.` },
            options: shuffleOptions(`${sn}`, [`${(n / 2) * (a + (n - 1) * d)}`, `${sn + n * d}`, `${a + (n - 1) * d}`]),
            solution: { zh: [`1. $S_{${n}} = \\dfrac{${n}}{2}[2(${a}) + (${n}-1)(${d})] = ${sn}$。`], en: [`1. $S_{${n}} = ${sn}$.`] }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '等比數列無限項之和', en: 'GS Sum to Infinity' },
        gen: () => {
          const c = pick([{ a: 18, t3: 2, r: '\\dfrac{1}{3}', s: 27 }, { a: 24, t3: 6, r: '\\dfrac{1}{2}', s: 48 }, { a: 32, t3: 2, r: '\\dfrac{1}{4}', s: '\\dfrac{128}{3}' }]);
          return {
            prompt: { zh: `某等比數列首項為 $${c.a}$，第 $3$ 項為 $${c.t3}$，且公比為正數。求無限項之和 $S_\\infty$。`, en: `A GS has 1st term $${c.a}$, 3rd term $${c.t3}$, and positive common ratio. Find $S_\\infty$.` },
            options: shuffleOptions(`${c.s}`, [`${c.a * 2}`, `${c.a + c.t3}`, `${Math.round(c.a * 1.25)}`]),
            solution: { zh: [`1. 正公比 $r = ${c.r}$，故 $S_\\infty = \\dfrac{${c.a}}{1 - ${c.r}} = ${c.s}$。`], en: [`1. Positive $r = ${c.r}$, so $S_\\infty = ${c.s}$.`] }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '已知 Sₙ 反求第 5 項 T₅', en: 'Finding T₅ from Sₙ' },
        gen: () => {
          const p = randInt(2, 4), q = randInt(1, 5), ans = 9 * p + q;
          return {
            prompt: { zh: `已知某數列的首 $n$ 項之和為 $S_n = ${p}n^2 + ${q}n$。求第 $5$ 項 $T_5$。`, en: `Given $S_n = ${p}n^2 + ${q}n$, find the 5th term $T_5$.` },
            options: shuffleOptions(`${ans}`, [`${25 * p + 5 * q}`, `${11 * p + q}`, `${7 * p + q}`]),
            solution: { zh: [`1. $T_5 = S_5 - S_4 = ${ans}$。`], en: [`1. $T_5 = S_5 - S_4 = ${ans}$.`] }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 13: 三角學 2D 平面 2D Trigonometry
  // -----------------------------------------------------------------------
  {
    id: 'trigonometry',
    num: '13',
    title: { zh: '三角學 2D 平面（正餘弦公式）', en: '2D Trigonometry' },
    tag: { zh: '乙部 必考幾何題', en: 'Paper 1 & 2 Section B' },
    subtitle: {
      zh: '辨識 SAS 用餘弦公式、AAS 用正弦公式、面積 $\\frac{1}{2}ab\\sin C$、最短垂直距離及方位角應用。',
      en: 'Distinguish SAS (Cosine Law), AAS (Sine Law), area $\\frac{1}{2}ab\\sin C$, shortest distance, and bearings.'
    },
    examples: [
      {
        name: { zh: '基礎：SAS 餘弦公式與正弦公式', en: 'Foundation: SAS Cosine & Sine Formula' },
        prompt: { zh: '在 $\\triangle ABC$ 中，$AB = 5\\text{ cm}$，$AC = 8\\text{ cm}$，且 $\\angle BAC = 60^\\circ$。求 $BC$ 的長度。', en: 'In $\\triangle ABC$, $AB = 5\\text{ cm}$, $AC = 8\\text{ cm}$, and $\\angle BAC = 60^\\circ$. Find $BC$.' },
        steps: [
          {
            title: { zh: '步驟 1：兩邊一夾角 (SAS) 套用餘弦公式', en: 'Step 1: Apply Cosine Formula for SAS' },
            math: '$$BC^2 = 5^2 + 8^2 - 2(5)(8)\\cos 60^\\circ = 25 + 64 - 40 = 49 \\implies BC = \\color{#4ade80}{7\\text{ cm}}$$',
            tip: { zh: '記住最後要開平方 $\\sqrt{49} = 7$！', en: 'Remember to take the square root $\\sqrt{49} = 7$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <polygon points="85,115 275,115 145,30" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
              <text x="115" y="102" fill="#fbbf24" font-size="13" font-weight="bold">60°</text>
              <text x="95" y="68" fill="#38bdf8" font-size="13" font-weight="bold">5</text>
              <text x="180" y="132" fill="#f472b6" font-size="13" font-weight="bold">8</text>
              <text x="225" y="68" fill="#4ade80" font-size="14" font-weight="bold">BC = 7 cm</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '對邊長 BC = 7 cm', en: 'Opposite side BC = 7 cm' } }]
          }
        ]
      },
      {
        name: { zh: '標準：面積與頂點至對邊的最短距離', en: 'Standard: Area & Shortest Distance' },
        prompt: { zh: '承上題（$AB=5, AC=8, BC=7, \\angle A=60^\\circ$），求由 $A$ 至 $BC$ 的最短距離（以根式表示）。', en: 'Continuing ($AB=5, AC=8, BC=7, \\angle A=60^\\circ$), find the shortest distance from $A$ to $BC$ in surd form.' },
        steps: [
          {
            title: { zh: '步驟 1：利用「同一三角形面積相等」$\\frac{1}{2}(BC)(h) = \\frac{1}{2}ab\\sin A$', en: 'Step 1: Equate two area expressions $\\frac{1}{2}(BC)(h) = \\frac{1}{2}ab\\sin A$' },
            math: '$$\\frac{1}{2}(7)h = \\frac{1}{2}(5)(8)\\sin 60^\\circ = 10\\sqrt{3} \\implies \\color{#4ade80}{h = \\frac{20\\sqrt{3}}{7}\\text{ cm}}$$',
            tip: { zh: '「由一點至直線的最短距離」即「垂直高 $h$」，用面積法求高是 DSE 必考神技！', en: '"Shortest distance" means perpendicular height $h$—use the Area Method!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="21" font-weight="bold">h = 20√3 / 7 cm</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最短垂直距離 h', en: 'Shortest height h' } }]
          }
        ]
      },
      {
        name: { zh: '進階：2D 方位角 (Bearings) 航行三角形', en: 'Advanced: 2D Bearings Navigation' },
        prompt: { zh: '船隻由 $O$ 點出發向 $\\text{N}30^\\circ\\text{E}$ 航行 $10\\text{ km}$ 至 $A$，再向 $\\text{S}30^\\circ\\text{E}$ 航行 $10\\text{ km}$ 至 $B$。求 $O$ 與 $B$ 的距離。', en: 'A ship sails $10\\text{ km}$ from $O$ on bearing $\\text{N}30^\\circ\\text{E}$ to $A$, then $10\\text{ km}$ on bearing $\\text{S}30^\\circ\\text{E}$ to $B$. Find distance $OB$.' },
        steps: [
          {
            title: { zh: '步驟 1：利用平行線內錯角求出夾角 $\\angle OAB = 30^\\circ + 30^\\circ = 60^\\circ$', en: 'Step 1: Find included angle $\\angle OAB = 30^\\circ + 30^\\circ = 60^\\circ$' },
            math: '$$OA = AB = 10\\text{ km} \\text{ 且 } \\angle OAB = 60^\\circ \\implies \\triangle OAB \\text{ 為等邊三角形} \\implies \\color{#4ade80}{OB = 10\\text{ km}}$$',
            tip: { zh: '畫出南北垂直線利用內錯角求夾角是解決方位角題目的關鍵第一步！', en: 'Draw North-South reference lines to find interior angles via alternate angles!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <polygon points="75,110 180,30 285,110" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
              <text x="180" y="62" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="bold">60°</text>
              <text x="115" y="65" fill="#38bdf8" font-size="13">10 km</text>
              <text x="245" y="65" fill="#38bdf8" font-size="13">10 km</text>
              <text x="180" y="128" text-anchor="middle" fill="#4ade80" font-size="14" font-weight="bold">OB = 10 km</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '等邊三角形 OB = 10 km', en: 'Equilateral OB = 10 km' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '餘弦公式 (SAS) 求對邊長', en: 'Cosine Formula (SAS)' },
        gen: () => {
          const item = pick([{ a: 3, b: 8, angle: 60, c: 7 }, { a: 5, b: 8, angle: 60, c: 7 }, { a: 3, b: 5, angle: 120, c: 7 }]);
          return {
            prompt: { zh: `在 $\\triangle ABC$ 中，$AB = ${item.a}\\text{ cm}$，$AC = ${item.b}\\text{ cm}$，且 $\\angle BAC = ${item.angle}^\\circ$。求 $BC$。`, en: `In $\\triangle ABC$, $AB = ${item.a}\\text{ cm}$, $AC = ${item.b}\\text{ cm}$, $\\angle BAC = ${item.angle}^\\circ$. Find $BC$.` },
            options: shuffleOptions(`${item.c} \\text{ cm}`, [`${item.c * item.c} \\text{ cm}`, `${item.a + item.b - 2} \\text{ cm}`, `${item.c + 2} \\text{ cm}`]),
            solution: { zh: [`1. $BC^2 = ${item.a}^2 + ${item.b}^2 - 2(${item.a})(${item.b})\\cos ${item.angle}^\\circ = ${item.c * item.c} \\implies BC = ${item.c}\\text{ cm}$。`], en: [`1. $BC = ${item.c}\\text{ cm}$.`] }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '三角形面積公式 ½ab sin C', en: 'Triangle Area ½ab sin C' },
        gen: () => {
          const a = randInt(4, 10), b = randInt(6, 12), angle = pick([30, 150]), area = (a * b) / 4;
          return {
            prompt: { zh: `在 $\\triangle ABC$ 中，$AB = ${a}\\text{ cm}$，$AC = ${b}\\text{ cm}$，且 $\\angle BAC = ${angle}^\\circ$。求面積。`, en: `In $\\triangle ABC$, $AB = ${a}\\text{ cm}$, $AC = ${b}\\text{ cm}$, $\\angle BAC = ${angle}^\\circ$. Find the area.` },
            options: shuffleOptions(`${area} \\text{ cm}^2`, [`${area * 2} \\text{ cm}^2`, `${a * b} \\text{ cm}^2`, `${area + 4} \\text{ cm}^2`]),
            solution: { zh: [`1. 面積 $= \\dfrac{1}{2}(${a})(${b})\\sin ${angle}^\\circ = ${area}\\text{ cm}^2$。`], en: [`1. Area $= ${area}\\text{ cm}^2$.`] }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '正弦公式 (AAS) 求精確根式邊長', en: 'Sine Formula (AAS Surd)' },
        gen: () => {
          const side = pick([6, 8, 10, 12]);
          return {
            prompt: { zh: `在 $\\triangle PQR$ 中，$\\angle P = 60^\\circ$，$\\angle Q = 30^\\circ$，$PR = ${side}\\text{ cm}$。求 $QR$（以根式表示）。`, en: `In $\\triangle PQR$, $\\angle P = 60^\\circ$, $\\angle Q = 30^\\circ$, $PR = ${side}\\text{ cm}$. Find $QR$ in surd form.` },
            options: shuffleOptions(`${side}\\sqrt{3} \\text{ cm}`, [`${side}\\sqrt{2} \\text{ cm}`, `\\dfrac{${side}\\sqrt{3}}{2} \\text{ cm}`, `${side * 2} \\text{ cm}`]),
            solution: { zh: [`1. $\\dfrac{QR}{\\sin 60^\\circ} = \\dfrac{${side}}{\\sin 30^\\circ} \\implies QR = ${side}\\sqrt{3}\\text{ cm}$。`], en: [`1. $QR = ${side}\\sqrt{3}\\text{ cm}$.`] }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '已知三邊 (SSS) 餘弦公式求角', en: 'SSS Triangle Cosine Law' },
        gen: () => {
          const item = pick([{ a: 3, b: 5, c: 7, angle: '120^\\circ' }, { a: 5, b: 8, c: 7, angle: '60^\\circ' }]);
          return {
            prompt: { zh: `在 $\\triangle ABC$ 中，$a = ${item.a}$、$b = ${item.b}$、$c = ${item.c}$。求邊 $c$ 所對的角 $C$。`, en: `In $\\triangle ABC$, $a = ${item.a}, b = ${item.b}, c = ${item.c}$. Find angle $C$ opposite side $c$.` },
            options: shuffleOptions(item.angle, [`45^\\circ`, `90^\\circ`, `135^\\circ`]),
            solution: { zh: [`1. $\\cos C = \\dfrac{${item.a}^2+${item.b}^2-${item.c}^2}{2(${item.a})(${item.b})} \\implies C = ${item.angle}$。`], en: [`1. $C = ${item.angle}$.`] }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 14: 百分法（買賣折扣、盈利虧蝕及單利息/複利息）Percentage
  // -----------------------------------------------------------------------
  {
    id: 'percentage',
    num: '14',
    title: { zh: '百分法（買賣折扣及單/複利息）', en: 'Percentage (Sales, Cost & Interest)' },
    tag: { zh: '甲部(1) 必考5分大題', en: 'Paper 1 Core (4-5 Marks)' },
    subtitle: {
      zh: '掌握成本、標價與售價的三角關係鏈、連續百分數變化陷阱，以及單利息與複利息計算。',
      en: 'Master the Cost–Marked–Selling Price chain, successive % change traps, and Simple vs. Compound Interest.'
    },
    examples: [
      {
        name: { zh: '基礎：成本、標價與折扣售價關係鏈', en: 'Foundation: Cost, Marked & Selling Price' },
        prompt: {
          zh: '某外套的標價比成本高 $40\\%$。現該外套以標價的八折（$20\\%$ 折扣）售出，並賺得盈利 $\\$48$。求該外套的成本及標價。',
          en: 'The marked price of a jacket is $40\\%$ above its cost. It is sold at a $20\\%$ discount on its marked price, making a profit of $\\$48$. Find the cost and marked price.'
        },
        steps: [
          {
            title: { zh: '步驟 1：設成本為 $\\$C$，依次寫出標價與折扣售價', en: 'Step 1: Let cost be $\\$C$, express Marked Price & Selling Price' },
            math: '$$\\text{Marked Price} = \\color{#38bdf8}{1.4C}, \\qquad \\text{Selling Price} = 1.4C \\times (1 - 20\\%) = 1.4C \\times 0.8 = \\color{#fbbf24}{1.12C}$$',
            tip: { zh: '八折即「減價 $20\\%$」，所以乘以 $(1 - 0.20) = 0.8$！', en: 'A $20\\%$ discount multiplies the marked price by $(1 - 0.20) = 0.8$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="15" y="45" width="90" height="50" rx="10" fill="#1e293b" stroke="#94a3b8"/>
              <text x="60" y="75" text-anchor="middle" fill="#fff" font-size="14" font-weight="bold">Cost: C</text>
              <path d="M 108 70 L 132 70" stroke="#38bdf8" stroke-width="2.5"/>
              <rect x="135" y="45" width="95" height="50" rx="10" fill="#1e293b" stroke="#38bdf8"/>
              <text x="182" y="75" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="bold">MP: 1.4C</text>
              <path d="M 233 70 L 257 70" stroke="#fbbf24" stroke-width="2.5"/>
              <rect x="260" y="45" width="88" height="50" rx="10" fill="#1e293b" stroke="#fbbf24"/>
              <text x="304" y="75" text-anchor="middle" fill="#fbbf24" font-size="14" font-weight="bold">SP: 1.12C</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '標價 +40% → 1.4C', en: 'MP = 1.4C' } }, { color: '#fbbf24', label: { zh: '八折 → 1.12C', en: 'SP = 1.12C' } }]
          },
          {
            title: { zh: '步驟 2：利用「盈利 $=$ 售價 $-$ 成本 $= \\$48$」解出 $C$', en: 'Step 2: Use $\\text{Profit} = \\text{SP} - \\text{Cost} = \\$48$' },
            math: '$$1.12C - C = 48 \\implies 0.12C = 48 \\implies \\color{#4ade80}{C = \\$400}, \\quad \\text{Marked Price} = 1.4(400) = \\color{#4ade80}{\\$560}$$',
            tip: { zh: '注意盈利百分率永遠以「成本」作分母：$0.12C = 48 \\implies C = \\frac{48}{0.12} = \\$400$。', en: 'Profit % is always based on COST: $0.12C = 48 \\implies C = \\$400$, MP $= \\$560$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#4ade80" font-size="18" font-weight="bold">Cost = $400</text>
              <text x="180" y="92" text-anchor="middle" fill="#a7f3d0" font-size="17" font-weight="bold">Marked Price = $560</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '成本 $400，標價 $560', en: 'Cost $400, MP $560' } }]
          }
        ]
      },
      {
        name: { zh: 'DSE MC 伏位：同售價「一賺一蝕」總盈虧', en: 'MC Trap: Same Selling Price Profit & Loss' },
        prompt: {
          zh: '商人以相同售價 $\\$1200$ 售出兩部手機。第一部賺了 $20\\%$，第二部蝕了 $20\\%$。完成兩項交易後，商人總共賺或蝕了多少？',
          en: 'A merchant sells two phones at $\\$1200$ each. He gains $20\\%$ on the first and loses $20\\%$ on the second. What is his overall gain or loss?'
        },
        steps: [
          {
            title: { zh: '步驟 1：分別反求兩部手機的原本成本（切勿直接抵消！）', en: 'Step 1: Find the original cost of each phone separately (do NOT cancel!)' },
            math: '$$\\text{Cost}_1 = \\frac{1200}{1 + 20\\%} = \\color{#38bdf8}{\\$1000}, \\qquad \\text{Cost}_2 = \\frac{1200}{1 - 20\\%} = \\color{#f472b6}{\\$1500}$$',
            tip: { zh: '超經典 DSE MC 陷阱：兩部手機成本不同！蝕本那部原本值 $\\$1500$（蝕了 $\\$300$），賺錢那部原本值 $\\$1000$（只賺 $\\$200$）！', en: 'Classic DSE Trap: The costs are different ($1000 vs $1500)! He gains $200 on one but loses $300 on the other!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="25" y="25" width="145" height="90" rx="12" fill="#1e293b" stroke="#38bdf8"/>
              <text x="97" y="60" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="bold">Cost₁ = $1000</text>
              <text x="97" y="92" text-anchor="middle" fill="#4ade80" font-size="14">Profit: +$200</text>
              <rect x="190" y="25" width="145" height="90" rx="12" fill="#1e293b" stroke="#f472b6"/>
              <text x="262" y="60" text-anchor="middle" fill="#f472b6" font-size="14" font-weight="bold">Cost₂ = $1500</text>
              <text x="262" y="92" text-anchor="middle" fill="#ef4444" font-size="14">Loss: -$300</text>
            </svg>`,
            legend: [{ color: '#ef4444', label: { zh: '總成本 $2500 > 總售價 $2400', en: 'Total Cost $2500 > SP $2400' } }]
          },
          {
            title: { zh: '步驟 2：比較總售價與總成本', en: 'Step 2: Compare Total Selling Price vs. Total Cost' },
            math: '$$\\text{Total SP} - \\text{Total Cost} = \\$2400 - \\$2500 = -\\$100 \\implies \\color{#ef4444}{\\text{虧蝕 / Loss of } \\$100}$$',
            tip: { zh: '只要「同售價、一賺一蝕相同百分率」，結果必定是淨虧蝕！', en: 'Selling two items at the same price with equal profit % and loss % ALWAYS yields a net loss!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#450a0a" stroke="#ef4444" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#fca5a5" font-size="22" font-weight="bold">蝕 / Loss $100</text>
            </svg>`,
            legend: [{ color: '#ef4444', label: { zh: '淨虧蝕 $100', en: 'Net loss $100' } }]
          }
        ]
      },
      {
        name: { zh: '進階：單利息 vs 複利息（半年一結）', en: 'Advanced: Simple vs. Compound Interest' },
        prompt: {
          zh: '陳先生將 $\\$10\\,000$ 存入銀行，年利率為 $6\\%$，為期 $2$ 年。(a) 求單利息；(b) 若每半年計算複利息一次，求複利息（準確至最接近的元）。',
          en: 'Mr. Chan deposits $\\$10\\,000$ at $6\\%$ p.a. for $2$ years. Find (a) the simple interest; (b) the compound interest compounded half-yearly (nearest dollar).'
        },
        steps: [
          {
            title: { zh: '步驟 1：(a) 單利息 $I = P \\cdot r \\cdot t$', en: 'Step 1: (a) Simple Interest $I = P \\cdot r \\cdot t$' },
            math: '$$I_{\\text{simple}} = 10\\,000 \\times 6\\% \\times 2 = \\color{#38bdf8}{\\$1200}$$',
            tip: { zh: '單利息只按原本金 $P$ 計算，每年利息固定為 $\\$600$。', en: 'Simple interest calculates on the original principal $P$ only ($\\$600$/year).' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="25" y="25" width="145" height="90" rx="12" fill="#1e293b" stroke="#38bdf8"/>
              <text x="97" y="58" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="bold">Simple Interest</text>
              <text x="97" y="90" text-anchor="middle" fill="#fff" font-size="19" font-weight="bold">$1200</text>
              <rect x="190" y="25" width="145" height="90" rx="12" fill="#064e3b" stroke="#4ade80"/>
              <text x="262" y="58" text-anchor="middle" fill="#4ade80" font-size="13" font-weight="bold">Compound (n=4)</text>
              <text x="262" y="90" text-anchor="middle" fill="#fff" font-size="19" font-weight="bold">$1255</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '單利息 $1200', en: 'Simple $1200' } }, { color: '#4ade80', label: { zh: '複利息 $1255', en: 'Compound $1255' } }]
          },
          {
            title: { zh: '步驟 2：(b) 半年一結：每期利率 $\\frac{6\\%}{2} = 3\\%$，共 $2 \\times 2 = 4$ 期', en: 'Step 2: (b) Half-yearly: rate $= 3\\%$ per period, $n = 4$ periods' },
            math: '$$I_{\\text{compound}} = 10\\,000\\left(1 + \\frac{6\\%}{2}\\right)^{2 \\times 2} - 10\\,000 = 10\\,000(1.03)^4 - 10\\,000 \\approx \\color{#4ade80}{\\$1255}$$',
            tip: { zh: 'DSE 必考細節：公式 $P(1+r)^n$ 算出的是「本利和 $A$」，題目問「利息 $I$」時必須最後減去本金 $P$！', en: 'Exam Trap: $P(1+r)^n$ gives Amount $A$—remember to subtract $P$ to get Compound Interest!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="45" y="25" width="270" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#a7f3d0" font-size="13">A = $11,255.09</text>
              <text x="180" y="94" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">Interest = $1255</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '複利息比單利息多賺 $55', en: '$55 more than simple interest' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '標價與折扣求盈利百分率', en: 'Profit % after Discount' },
        gen: () => {
          // Marked +50%, discount 20% => SP = 1.5 * 0.8 = 1.2C => Profit 20%
          // Marked +60%, discount 25% => SP = 1.6 * 0.75 = 1.2C => Profit 20%
          // Marked +25%, discount 20% => SP = 1.25 * 0.8 = 1.0C => 0%
          // Marked +40%, discount 10% => SP = 1.4 * 0.9 = 1.26C => Profit 26%
          const c = pick([
            { up: 50, disc: 20, ans: '20\\%', w1: '30\\%', w2: '25\\%', w3: '10\\%' },
            { up: 60, disc: 25, ans: '20\\%', w1: '35\\%', w2: '15\\%', w3: '40\\%' },
            { up: 40, disc: 10, ans: '26\\%', w1: '30\\%', w2: '24\\%', w3: '14\\%' }
          ]);
          return {
            prompt: { zh: `某商品的標價比成本高 $${c.up}\\%$。若該商品以 $${c.disc}\\%$ 的折扣售出，求盈利百分率。`, en: `The marked price of a good is $${c.up}\\%$ above its cost. If it is sold at a $${c.disc}\\%$ discount, find the percentage profit.` },
            options: shuffleOptions(c.ans, [c.w1, c.w2, c.w3]),
            solution: {
              zh: [`1. 售價 $= (1 + ${c.up}\\%)(1 - ${c.disc}\\%)C = (1 + ${c.ans})C$，故盈利百分率為 $${c.ans}$。`],
              en: [`1. $\\text{SP} = (1 + ${c.up}\\%)(1 - ${c.disc}\\%)C$, giving a profit of $${c.ans}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '單利息本利和計算', en: 'Simple Interest Amount' },
        gen: () => {
          const P = pick([4000, 5000, 8000]), r = pick([3, 4, 5]), t = pick([2, 3, 4]);
          const interest = (P * r * t) / 100, amount = P + interest;
          return {
            prompt: { zh: `將 $\\$${P}$ 存入銀行，年利率為 $${r}\\%$，以單利息計算，求 $${t}$ 年後的本利和。`, en: `Find the simple interest amount on $\\$${P}$ at $${r}\\%$ p.a. for $${t}$ years.` },
            options: shuffleOptions(`\\$${amount}`, [`\\$${interest}`, `\\$${amount + 100}`, `\\$${P + r * t}`]),
            solution: {
              zh: [`1. 本利和 $= \\$${P} + \\$${P} \\times ${r}\\% \\times ${t} = \\$${amount}$。`],
              en: [`1. Amount $= \\$${P} + \\$${P} \\times ${r}\\% \\times ${t} = \\$${amount}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '同售價一賺一蝕總盈虧', en: 'Equal Selling Price Gain & Loss Trap' },
        gen: () => {
          // SP = 990 each: +10% (cost 900) and -10% (cost 1100) => total cost 2000, total SP 1980 => loss $20
          // SP = 2400 each: +20% (cost 2000) and -20% (cost 3000) => total cost 5000, total SP 4800 => loss $200
          const item = pick([
            { sp: 990, pct: 10, ans: '\\text{蝕 / Loss of } \\$20', w1: '\\text{賺 / Gain of } \\$20', w2: '\\text{不賺不蝕 / No gain or loss}', w3: '\\text{蝕 / Loss of } \\$10' },
            { sp: 2400, pct: 20, ans: '\\text{蝕 / Loss of } \\$200', w1: '\\text{賺 / Gain of } \\$200', w2: '\\text{不賺不蝕 / No gain or loss}', w3: '\\text{蝕 / Loss of } \\$100' }
          ]);
          return {
            prompt: { zh: `商店以相同售價 $\\$${item.sp}$ 售出兩件貨品，其中一件賺了 $${item.pct}\\%$，另一件蝕了 $${item.pct}\\%$。總括而言，商店賺或蝕了多少？`, en: `Two items are sold at $\\$${item.sp}$ each, one at a $${item.pct}\\%$ profit and the other at a $${item.pct}\\%$ loss. Overall, does the shop gain or lose, and by how much?` },
            options: shuffleOptions(item.ans, [item.w1, item.w2, item.w3]),
            solution: {
              zh: [`1. 兩件貨品成本分別為 $\\dfrac{${item.sp}}{1+${item.pct}\\%}$ 及 $\\dfrac{${item.sp}}{1-${item.pct}\\%}$，總成本大於總售價，結果為 $${item.ans}$。`],
              en: [`1. Computing both original costs shows total cost exceeds total selling price, resulting in $${item.ans}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '複利息（按季或按半年結算）', en: 'Compound Interest (Half-Yearly / Quarterly)' },
        gen: () => {
          const P = 20000, r = 8, years = 1; // half-yearly => 4% per period, n = 2 => 20000 * 1.04^2 = 21632 => interest = 1632
          return {
            prompt: { zh: `將 $\\$${P}$ 存入銀行，年利率為 $${r}\\%$，每半年計算複利息一次，求 $${years}$ 年後所得的複利息。`, en: `Find the compound interest on $\\$${P}$ at $${r}\\%$ p.a. compounded half-yearly for $${years}$ year.` },
            options: shuffleOptions(`\\$1632`, [`\\$1600`, `\\$21632`, `\\$1664`]),
            solution: {
              zh: [`1. 每半年利率 $= 4\\%$，期數 $= 2$。複利息 $= 20000(1.04)^2 - 20000 = \\$1632$。`],
              en: [`1. Period rate $= 4\\%$, $n = 2$. Compound interest $= 20000(1.04)^2 - 20000 = \\$1632$.`]
            }
          };
        }
      }
    ]
  },

  // -----------------------------------------------------------------------
  // TOPIC 15: 誤差與估算 Errors and Estimation
  // -----------------------------------------------------------------------
  {
    id: 'errors',
    num: '15',
    title: { zh: '誤差與估算', en: 'Errors and Estimation' },
    tag: { zh: '甲部(1) / 乙部 必考重點', en: 'Paper 1 & 2 Essential' },
    subtitle: {
      zh: '掌握最大絕對誤差 $\\frac{1}{2} \\times \\text{刻度間距}$、上下限範圍 $L \\le x < U$、相對/百分誤差及幾何極值。',
      en: 'Master Max Absolute Error $= \\frac{1}{2} \\times \\text{scale interval}$, bounds $L \\le x < U$, percentage error, and geometric bounds.'
    },
    examples: [
      {
        name: { zh: '基礎：最大絕對誤差、上下限及百分誤差', en: 'Foundation: Max Abs Error, Bounds & % Error' },
        prompt: {
          zh: '用一把刻度間距為 $0.2\\text{ cm}$ 的直尺量得某鉛筆的長度為 $12.4\\text{ cm}$。求：(a) 最大絕對誤差；(b) 實際長度 $x$ 的取值範圍；(c) 百分誤差（準確至三位有效數字）。',
          en: 'A pencil is measured as $12.4\\text{ cm}$ using a ruler with scale interval $0.2\\text{ cm}$. Find: (a) max absolute error; (b) range of actual length $x$; (c) percentage error (3 sig. fig.).'
        },
        steps: [
          {
            title: { zh: '步驟 1：(a) 最大絕對誤差 $= \\frac{1}{2} \\times 0.2 = 0.1\\text{ cm}$；(b) 範圍 $12.3 \\le x < 12.5$', en: 'Step 1: (a) Max Abs Error $= 0.1\\text{ cm}$; (b) Range $12.3 \\le x < 12.5$' },
            math: '$$\\text{Max Abs Error} = \\frac{1}{2}(0.2) = \\color{#38bdf8}{0.1\\text{ cm}}, \\qquad \\color{#fbbf24}{12.3\\text{ cm} \\le x < 12.5\\text{ cm}}$$',
            tip: { zh: '刻度間距是 $0.2\\text{ cm}$，所以最大誤差是 $0.1\\text{ cm}$（不是 $0.05\\text{ cm}$！）。', en: 'Since the scale interval is $0.2\\text{ cm}$, max error $= \\frac{1}{2}(0.2) = 0.1\\text{ cm}$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <line x1="40" y1="80" x2="320" y2="80" stroke="#64748b" stroke-width="3"/>
              <line x1="100" y1="80" x2="260" y2="80" stroke="#fbbf24" stroke-width="5"/>
              <circle cx="100" cy="80" r="6" fill="#fbbf24"/><text x="100" y="108" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="bold">12.3 (≤)</text>
              <circle cx="180" cy="80" r="6" fill="#38bdf8"/><text x="180" y="52" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="bold">12.4 cm</text>
              <circle cx="260" cy="80" r="6" fill="#0f172a" stroke="#fbbf24" stroke-width="2.5"/><text x="260" y="108" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="bold">12.5 (&lt;)</text>
            </svg>`,
            legend: [{ color: '#fbbf24', label: { zh: '下限實心 ≤，上限空心 <', en: 'Solid ≤ lower, hollow < upper' } }]
          },
          {
            title: { zh: '步驟 2：(c) 百分誤差 $= \\frac{\\text{最大絕對誤差}}{\\text{量度值}} \\times 100\\%$', en: 'Step 2: (c) Percentage Error $= \\frac{\\text{Max Abs Error}}{\\text{Measured Value}} \\times 100\\%$' },
            math: '$$\\text{Percentage Error} = \\frac{0.1}{12.4} \\times 100\\% \\approx \\color{#4ade80}{0.806\\%}$$',
            tip: { zh: '百分誤差分子是「最大絕對誤差 $0.1$」，分母是「量度值 $12.4$」！', en: 'Divide Max Absolute Error ($0.1$) by the Measured Value ($12.4$), then $\\times 100\\%$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="55" y="25" width="250" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">0.806%</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '百分誤差 0.806%', en: 'Percentage error 0.806%' } }]
          }
        ]
      },
      {
        name: { zh: 'DSE MC 必考：長方形實際面積的上下限範圍', en: 'MC Classic: Area Bounds of a Rectangle' },
        prompt: {
          zh: '某長方形的長及闊分別量得 $8\\text{ cm}$ 及 $5\\text{ cm}$（均準確至最接近的 $\\text{cm}$）。求該長方形實際面積 $A\\text{ cm}^2$ 的取值範圍。',
          en: 'The length and width of a rectangle are measured as $8\\text{ cm}$ and $5\\text{ cm}$ respectively (correct to the nearest $\\text{cm}$). Find the range of the actual area $A\\text{ cm}^2$.'
        },
        steps: [
          {
            title: { zh: '步驟 1：先分別寫出長與闊的上下限（誤差 $\\pm 0.5\\text{ cm}$）', en: 'Step 1: Find lower & upper bounds of length and width ($\\pm 0.5\\text{ cm}$)' },
            math: '$$7.5 \\le L < 8.5, \\qquad 4.5 \\le W < 5.5$$',
            tip: { zh: '永遠先求每條邊的上下限再相乘，切勿用 $8 \\times 5 \\pm 0.5$！', en: 'Always find individual side bounds BEFORE multiplying—never do $40 \\pm 0.5$!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="25" y="25" width="145" height="90" rx="12" fill="#1e293b" stroke="#38bdf8"/>
              <text x="97" y="58" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="bold">Min Area</text>
              <text x="97" y="90" text-anchor="middle" fill="#fff" font-size="16" font-weight="bold">7.5 × 4.5 = 33.75</text>
              <rect x="190" y="25" width="145" height="90" rx="12" fill="#1e293b" stroke="#f472b6"/>
              <text x="262" y="58" text-anchor="middle" fill="#f472b6" font-size="13" font-weight="bold">Max Area</text>
              <text x="262" y="90" text-anchor="middle" fill="#fff" font-size="16" font-weight="bold">8.5 × 5.5 = 46.75</text>
            </svg>`,
            legend: [{ color: '#38bdf8', label: { zh: '最小邊 × 最小邊', en: 'Min × Min' } }, { color: '#f472b6', label: { zh: '最大邊 × 最大邊', en: 'Max × Max' } }]
          },
          {
            title: { zh: '步驟 2：下限乘下限，上限乘上限', en: 'Step 2: Multiply lower bounds and upper bounds' },
            math: '$$7.5 \\times 4.5 \\le A < 8.5 \\times 5.5 \\implies \\color{#4ade80}{33.75 \\le A < 46.75}$$',
            tip: { zh: '最小面積 $33.75\\text{ cm}^2$ 包含等號，最大面積 $46.75\\text{ cm}^2$ 不含等號！', en: 'Lower bound $33.75$ uses $\\le$, while upper bound $46.75$ uses $<$.' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="75" text-anchor="middle" fill="#4ade80" font-size="20" font-weight="bold">33.75 ≤ A &lt; 46.75</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '實際面積範圍', en: 'Actual area interval' } }]
          }
        ]
      },
      {
        name: { zh: '進階：除法極值陷阱（最少可分裝多少瓶？）', en: 'Advanced: Division Bound Trap (Containers)' },
        prompt: {
          zh: '一桶果汁的體積量得 $5.0\\text{ L}$（準確至最接近的 $0.1\\text{ L}$）。現把果汁倒入容量為 $250\\text{ mL}$（準確至最接近的 $10\\text{ mL}$）的杯中，求最少可倒滿多少杯？',
          en: 'A barrel of juice is measured as $5.0\\text{ L}$ (nearest $0.1\\text{ L}$). It is poured into cups of capacity $250\\text{ mL}$ (nearest $10\\text{ mL}$). Find the least possible number of full cups.'
        },
        steps: [
          {
            title: { zh: '步驟 1：求「最少杯數」$=$ 最小總果汁量 $\\div$ 最大單杯容量', en: 'Step 1: Least cups $= \\frac{\\text{Min Total Volume}}{\\text{Max Cup Capacity}}$' },
            math: '$$\\text{Min Juice} = 4950\\text{ mL}, \\quad \\text{Max Cup} = 255\\text{ mL} \\implies \\frac{4950}{255} \\approx 19.41 \\implies \\color{#4ade80}{19\\text{ 杯 / cups}}$$',
            tip: { zh: '除法極值金律：要使商 $\\frac{A}{B}$ 最小，必須取「最小分子 $\\div$ 最大分母」，最後完整杯數向下取整為 $19$ 杯！', en: 'Division Bound Rule: Minimize $\\frac{A}{B}$ using $\\frac{\\text{Min } A}{\\text{Max } B} = \\frac{4950}{255} \\approx 19.41 \\implies 19$ full cups!' },
            visual: (lang) => `<svg viewBox="0 0 360 140" class="w-full max-w-sm">
              <rect x="40" y="25" width="280" height="90" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="180" y="60" text-anchor="middle" fill="#a7f3d0" font-size="14">4950 mL ÷ 255 mL = 19.41</text>
              <text x="180" y="94" text-anchor="middle" fill="#4ade80" font-size="22" font-weight="bold">最少 19 杯 (Min 19 cups)</text>
            </svg>`,
            legend: [{ color: '#4ade80', label: { zh: '最少可倒滿 19 杯', en: 'At least 19 full cups' } }]
          }
        ]
      }
    ],
    archetypes: [
      {
        level: 'foundation',
        name: { zh: '刻度間距與最大絕對誤差', en: 'Scale Interval & Max Absolute Error' },
        gen: () => {
          const step = pick([0.1, 0.2, 0.5, 2]), err = step / 2, val = randInt(10, 40);
          return {
            prompt: { zh: `某儀器的刻度間距為 $${step}\\text{ cm}$，量得某物件長度為 $${val}\\text{ cm}$。求最大絕對誤差。`, en: `An instrument has scale interval $${step}\\text{ cm}$ and measures an object as $${val}\\text{ cm}$. Find the maximum absolute error.` },
            options: shuffleOptions(`${err} \\text{ cm}`, [`${step} \\text{ cm}`, `${err / 2} \\text{ cm}`, `${step * 2} \\text{ cm}`]),
            solution: {
              zh: [`1. 最大絕對誤差 $= \\dfrac{1}{2} \\times ${step} = ${err}\\text{ cm}$。`],
              en: [`1. Max absolute error $= \\dfrac{1}{2} \\times ${step} = ${err}\\text{ cm}$.`]
            }
          };
        }
      },
      {
        level: 'foundation',
        name: { zh: '百分誤差計算', en: 'Percentage Error Calculation' },
        gen: () => {
          // Measured 20 cm (nearest cm) => max abs err 0.5 => % error = 0.5/20 * 100% = 2.5%
          // Measured 25 cm (nearest cm) => 0.5/25 * 100% = 2%
          // Measured 50 cm (nearest cm) => 0.5/50 * 100% = 1%
          const c = pick([{ val: 20, ans: '2.5\\%', w1: '5\\%', w2: '0.5\\%', w3: '1.25\\%' }, { val: 25, ans: '2\\%', w1: '4\\%', w2: '0.5\\%', w3: '2.5\\%' }, { val: 50, ans: '1\\%', w1: '2\\%', w2: '0.5\\%', w3: '5\\%' }]);
          return {
            prompt: { zh: `某線段量得 $${c.val}\\text{ cm}$（準確至最接近的 $\\text{cm}$）。求量度的百分誤差。`, en: `A segment is measured as $${c.val}\\text{ cm}$ (correct to the nearest $\\text{cm}$). Find the percentage error.` },
            options: shuffleOptions(c.ans, [c.w1, c.w2, c.w3]),
            solution: {
              zh: [`1. 百分誤差 $= \\dfrac{0.5}{${c.val}} \\times 100\\% = ${c.ans}$。`],
              en: [`1. Percentage error $= \\dfrac{0.5}{${c.val}} \\times 100\\% = ${c.ans}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '長方形實際面積上下限', en: 'Rectangle Actual Area Bounds' },
        gen: () => {
          const l = randInt(6, 10), w = randInt(3, 5);
          const minA = (l - 0.5) * (w - 0.5), maxA = (l + 0.5) * (w + 0.5);
          return {
            prompt: { zh: `某長方形的長及闊分別量得 $${l}\\text{ cm}$ 及 $${w}\\text{ cm}$（均準確至最接近的 $\\text{cm}$）。求實際面積 $A\\text{ cm}^2$ 的取值範圍。`, en: `The length and width of a rectangle are measured as $${l}\\text{ cm}$ and $${w}\\text{ cm}$ (nearest $\\text{cm}$). Find the range of actual area $A\\text{ cm}^2$.` },
            options: shuffleOptions(`${minA} \\le A < ${maxA}`, [`${l * w - 0.5} \\le A < ${l * w + 0.5}`, `${minA} < A \\le ${maxA}`, `${(l - 1) * (w - 1)} \\le A < ${(l + 1) * (w + 1)}`]),
            solution: {
              zh: [`1. 最小面積 $= ${l - 0.5} \\times ${w - 0.5} = ${minA}$，最大面積 $= ${l + 0.5} \\times ${w + 0.5} = ${maxA}$，故 $${minA} \\le A < ${maxA}$。`],
              en: [`1. Min $= ${minA}$, Max $= ${maxA}$, so $${minA} \\le A < ${maxA}$.`]
            }
          };
        }
      },
      {
        level: 'advanced',
        name: { zh: '三角形面積上下限計算', en: 'Triangle Area Bounds' },
        gen: () => {
          // Base 10 cm, Height 6 cm (nearest cm) => min = 0.5 * 9.5 * 5.5 = 26.125, max = 0.5 * 10.5 * 6.5 = 34.125
          return {
            prompt: { zh: `某三角形的底及高分別量得 $10\\text{ cm}$ 及 $6\\text{ cm}$（均準確至最接近的 $\\text{cm}$）。求實際面積 $A\\text{ cm}^2$ 的取值範圍。`, en: `The base and height of a triangle are measured as $10\\text{ cm}$ and $6\\text{ cm}$ (nearest $\\text{cm}$). Find the range of actual area $A\\text{ cm}^2$.` },
            options: shuffleOptions(`26.125 \\le A < 34.125`, [`29.5 \\le A < 30.5`, `52.25 \\le A < 68.25`, `27 \\le A < 33`]),
            solution: {
              zh: [`1. 最小面積 $= \\dfrac{1}{2}(9.5)(5.5) = 26.125\\text{ cm}^2$，最大面積 $= \\dfrac{1}{2}(10.5)(6.5) = 34.125\\text{ cm}^2$。`],
              en: [`1. Min $= \\dfrac{1}{2}(9.5)(5.5) = 26.125$, Max $= \\dfrac{1}{2}(10.5)(6.5) = 34.125$.`]
            }
          };
        }
      }
    ]
  }
];

  // Attach syllabus strand to each topic
  TOPICS.forEach((topic) => {
    topic.strand = STRAND_BY_TOPIC[topic.id] || 'algebra';
  });

  global.HKDSE_DATA = {
    TOPICS,
    STRANDS,
    FORMULA_SHEET,
    helpers: { randInt, pick, gcd, fmtFrac, shuffleOptions }
  };
})(window);
