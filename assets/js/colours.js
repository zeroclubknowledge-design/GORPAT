/* GORPAT colour list: the colours offered on the item form and the board form.
 * Taken from the two aluminium composite panel colour charts in the office:
 *   - Tinong Nigeria Limited chart, NT01 to NT57
 *   - JX-88xx chart (printed under both the Ella Bond and the GORPAT covers)
 * plus the plain colours used for accessories (Black, Silver, Gold, ...).
 * The hex values are only approximations of the sample chips, used for the small swatch
 * next to each colour; the chart code and name are what gets saved.
 * Chart spellings kept as printed, except two obvious misprints: "Sliver Grey" -> Silver Grey,
 * "Drak Maple Wood" -> Dark Maple Wood. NT54, NT56 and NT57 have no name printed on the
 * chart, so they are named by their chip colour. */
(function (root) {
  const BASIC = [
    ['Black', '#1c1c1e'], ['White', '#f6f6f4'], ['Silver', '#c4c6c9'], ['Gold', '#c9a646'], ['Cream', '#ece3c8'],
    ['Brown', '#6b4a33'], ['Grey', '#8a8d90'], ['Bronze', '#8c6239'], ['Champagne', '#c9b994'], ['Transparent', ''],
    ['B/W', '#1c1c1e'],
  ];
  const TINONG = [
    ['NT01', 'Flash Silver', '#c9c9c6'], ['NT02', 'White Silver Grey', '#b9bcc0'], ['NT03', 'Champagne Silver', '#a8a59e'],
    ['NT04', 'Champagne Gold', '#a39d92'], ['NT05', 'Jade Silver', '#3e8577'], ['NT06', 'Flash Gold', '#b59a4e'],
    ['NT07', 'Palm Copper', '#c27f4f'], ['NT08', 'Sparking Black', '#2b2b2d'], ['NT09', 'Pure White', '#f2f2ef'],
    ['NT10', 'Off White', '#e6e5dc'], ['NT11', 'Cream White', '#ece8dc'], ['NT12', 'Black', '#1c1c1e'],
    ['NT13', 'Dark Grey', '#6f7273'], ['NT14', 'Coffee', '#4a413d'], ['NT15', 'Red Coffee', '#3a2a2a'],
    ['NT16', 'Chinese Red', '#c8202c'], ['NT17', 'Rose Red', '#c42a5c'], ['NT18', 'Orange Red', '#f04e23'],
    ['NT19', 'Dark Blue', '#1f3d8f'], ['NT20', 'Telecom Blue', '#1f86c4'], ['NT21', 'Purple', '#5b3a6e'],
    ['NT22', 'Lemon Yellow', '#f5a623'], ['NT23', 'Orange Yellow', '#f07f1e'], ['NT24', 'Apple Green', '#1fa03c'],
    ['NT25', 'Jade Green', '#0d6e45'], ['NT26', 'Light Green', '#8cc63f'], ['NT27', 'Lemon Green', '#b5c82b'],
    ['NT28', 'Glossy White', '#f4f4f2'], ['NT29', 'Glossy Off White', '#ece6da'], ['NT30', 'Glossy Cream White', '#eadcc6'],
    ['NT31', 'Glossy Black', '#141414'], ['NT32', 'Glossy Dark Grey', '#55595c'], ['NT33', 'Glossy Red Copper', '#3b2228'],
    ['NT34', 'Glossy Red', '#e5303e'], ['NT35', 'Glossy Rose Red', '#c93273'], ['NT36', 'Glossy Orange Red', '#f2602b'],
    ['NT37', 'Glossy Dark Blue', '#20398f'], ['NT38', 'Glossy Telecom Blue', '#1f80c8'], ['NT39', 'Glossy Purple', '#6a2f88'],
    ['NT40', 'Glossy Lemon Yellow', '#f6b81c'], ['NT41', 'Glossy Jade Green', '#137a4a'], ['NT42', 'Glossy Light Green', '#85c540'],
    ['NT43', 'Glossy Lemon Green', '#c2dc32'], ['NT44', 'Gold Mirror', '#b8823a'], ['NT45', 'Silver Mirror', '#a7a9ab'],
    ['NT46', 'Tea Mirror', '#a8482a'], ['NT47', 'Brushed Gold', '#d3c58f'], ['NT48', 'Brushed Silver', '#b5b6b8'],
    ['NT49', 'Brushed Red', '#c8283a'], ['NT50', 'Arabescato Normal', '#e8e8e6'], ['NT51', 'Walnut Wood', '#4a3a30'],
    ['NT52', 'Teak Wood', '#9a4a2a'], ['NT53', 'Sunny Yellow', '#f0d2b0'], ['NT54', 'Green', '#1e9a3a'],
    ['NT55', 'Finland Green', '#1b98a0'], ['NT56', 'Pink', '#e58bb5'], ['NT57', 'Orange', '#f28a1c'],
  ];
  const JX = [
    ['JX-8801', 'Silver Grey', '#b3b5b8'], ['JX-8802', 'Flash Silver', '#c3c4c6'], ['JX-8803', 'Champagne Silver', '#c9c5ad'],
    ['JX-8804', 'Champagne Gold', '#d0c3a1'], ['JX-8805', 'Gold Metallic', '#ebcf7c'], ['JX-8806', 'Palm Copper', '#c48b3e'],
    ['JX-8807', 'Milk White', '#f1f1ee'], ['JX-8809', 'Pure White', '#f6f6f4'], ['JX-8810', 'Matte White', '#e9e9e4'],
    ['JX-8811', 'Ivory White', '#d6ca99'], ['JX-8812', 'Light Grey', '#a9abab'], ['JX-8813', 'Bank Grey', '#6c7276'],
    ['JX-8814', 'Mouse Grey', '#4e4e46'], ['JX-8815', 'Deep Grey', '#414750'], ['JX-8817', 'Bright Yellow', '#eed369'],
    ['JX-8818', 'Yellow', '#ffc501'], ['JX-8819', 'Orange Yellow', '#ea811f'], ['JX-8820', 'Light Coffee', '#8e7354'],
    ['JX-8821', 'Red Coffee', '#48332d'], ['JX-8822', 'Deep Coffee', '#3a332e'], ['JX-8823', 'Black', '#1e2224'],
    ['JX-8824', 'Sparkling Black', '#272424'], ['JX-8826', 'Pink', '#cf7488'], ['JX-8827', 'Rose Red', '#ac3148'],
    ['JX-8828', 'Orange', '#de4d1b'], ['JX-8829', 'Red', '#b52024'], ['JX-8830', 'Jujube Red', '#691f23'],
    ['JX-8831', 'Deep Rose', '#491b26'], ['JX-8832', 'Violet', '#5a335c'], ['JX-8833', 'Bloom White', '#a4d1b4'],
    ['JX-8834', 'Shoots Green', '#71b02c'], ['JX-8835', 'Apple Green', '#378d4d'], ['JX-8836', 'Jade Green', '#2b6356'],
    ['JX-8837', 'Post Green', '#235049'], ['JX-8838', 'Finland Green', '#276d73'], ['JX-8839', 'Grid Green', '#124950'],
    ['JX-8840', 'Jade Metallic', '#72a196'], ['JX-8842', 'Sky Blue', '#4b93c2'], ['JX-8843', 'Light Blue', '#23629a'],
    ['JX-8844', 'Telecom Blue', '#235295'], ['JX-8845', 'Deep Blue', '#283b61'], ['JX-8846', 'Police Blue', '#2d3a49'],
    ['JX-8849', 'Glossy White', '#f8f8f8'], ['JX-8850', 'Glossy Ivory White', '#e5e0b7'], ['JX-8851', 'Glossy Light Green', '#6fac2c'],
    ['JX-8852', 'Glossy Apple Green', '#45914c'], ['JX-8854', 'Glossy Light Blue', '#2b68a7'], ['JX-8855', 'Glossy Telecom Blue', '#30589d'],
    ['JX-8857', 'Glossy Yellow', '#fabd00'], ['JX-8858', 'Glossy Orange Yellow', '#db731a'], ['JX-8859', 'Glossy Orange', '#f0643a'],
    ['JX-8860', 'Glossy Rose Red', '#c23f59'], ['JX-8861', 'Glossy Red', '#b23339'], ['JX-8862', 'Glossy Jujube Red', '#742f39'],
    ['JX-8863', 'Glossy Black', '#141820'], ['JX-8865', 'Glossy Deep Blue', '#212f66'], ['JX-8866', 'Silver Mirror', '#a89ca3'],
    ['JX-8867', 'Gold Mirror', '#975b2a'], ['JX-8868', 'Tea Mirror', '#562516'], ['JX-8869', 'Rose Mirror', '#68271a'],
    ['JX-8872', 'White Oak', '#d8c7a8'], ['JX-8873', 'Large Flower White', '#eceae6'], ['JX-8879', 'Dark Maple Wood', '#744636'],
    ['JX-8880', 'Teak', '#79402a'], ['JX-8881', 'Red Oak', '#813215'], ['JX-8882', 'Red Walnut', '#65160e'],
    ['JX-8889', 'Brush Silver', '#b2b0b0'], ['JX-8890', 'Brush Gold', '#d0b15a'], ['JX-8891', 'Brush Brown', '#996858'],
    ['JX-8892', 'Brush Black', '#14181c'], ['JX-8893', 'Pearl White', '#d8dcdc'], ['JX-8894', 'Pearl Red', '#be1215'],
  ];

  /* Ella board category of each chart colour, as marked on the chart by the office. Everything not listed
   * here is a Normal colour. 'Exclusive colours' is the saved name of the group shown as Special colours. */
  const JX_GROUPS = {
    'Mirror colours': ['JX-8866', 'JX-8867', 'JX-8868', 'JX-8869'],
    'Formica colours': ['JX-8872', 'JX-8879', 'JX-8880', 'JX-8881', 'JX-8882'],
    'Brushed colours': ['JX-8889', 'JX-8890', 'JX-8891', 'JX-8892'],
    'Exclusive colours': ['JX-8873', 'JX-8893', 'JX-8894'],
  };
  /* Tinong cladding category of each chart colour, from the office's marks on NT31-NT57. NT01-NT30 (plain
   * colours) and NT50 (printed "Arabescato Normal") were not marked and are kept as Normal colours. */
  const NT_GROUPS = {
    'Mirror colours': ['NT44', 'NT45', 'NT46'],
    'Brushed colours': ['NT47', 'NT48', 'NT49'],
    'Formica colours': ['NT51', 'NT52', 'NT53'],
  };
  const ntCategory = (code) => Object.keys(NT_GROUPS).find((c) => NT_GROUPS[c].includes(code)) || 'Normal colours';
  const jxCategory = (code) => Object.keys(JX_GROUPS).find((c) => JX_GROUPS[c].includes(code)) || 'Normal colours';

  // every option as { value, hex, chart }; value is what is saved, e.g. "NT12 Black"
  const chart = (rows, name) => rows.map(([code, n, hex]) => ({ value: `${code} ${n}`, hex, chart: name }));
  const OPTIONS = BASIC.map(([value, hex]) => ({ value, hex, chart: 'Plain colour' }))
    .concat(chart(TINONG, 'Tinong chart'), chart(JX, 'JX chart (Ella Bond / GORPAT)'));
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const BY = new Map(OPTIONS.map((o) => [norm(o.value), o]));

  const find = (v) => BY.get(norm(v)) || null;
  const full = (rows, name, category) => rows.map(([code, n, hex]) => ({ value: `${code} ${n}`, code, name: n, hex, chart: name, category: category(code) }));
  const jx = () => full(JX, 'JX chart (Ella Bond / GORPAT)', jxCategory);
  const tinong = () => full(TINONG, 'Tinong chart', ntCategory);
  // the colour chart of a board brand; [] for a brand without one
  const brandChart = (brand) => (brand === 'Ella' ? jx() : brand === 'Tinong' ? tinong() : []);
  // the chart colour meant by a saved finish: by its code ("JX8823", "nt 5"), else by its exact name ("Tea Mirror")
  function chartOf(brand, v) {
    const m = (brand === 'Ella' ? /\bjx[\s-]*(\d{4})\b/i : /\bnt[\s-]*(\d{1,2})\b/i).exec(String(v || '')), n = norm(v);
    const code = m && (brand === 'Ella' ? 'JX-' + m[1] : 'NT' + m[1].padStart(2, '0'));
    return brandChart(brand).find((o) => (m ? o.code === code : norm(o.name) === n)) || null;
  }
  const jxOf = (v) => chartOf('Ella', v);

  // swatch colour for a saved value: exact option, else a plain colour word inside it ("Matt black" -> black)
  function hexOf(v) {
    const o = find(v); if (o) return o.hex;
    const n = norm(v); const b = BASIC.find(([w]) => w !== 'B/W' && new RegExp('\\b' + w.toLowerCase() + '\\b').test(n));
    return b ? b[1] : null;
  }
  // older rows kept sizes in the colour field ("10x½", "Big", "Local"): those are not colours
  const SIZE_WORDS = /^(big|medium|small|local|foreign|b-?\s?\d.*|b\d.*)$/i;
  const isSize = (v) => !!v && !find(v) && (/\d/.test(v) || SIZE_WORDS.test(String(v).trim()));
  // { colour, size } for an item, reading old rows where the size sat in `colour`
  function split(item) {
    const c = (item && item.colour) || '', s = (item && item.size) || '';
    return isSize(c) ? { colour: '', size: s || c } : { colour: c, size: s };
  }

  const api = { BASIC, TINONG, JX, OPTIONS, find, hexOf, isSize, split, tinong, jx, jxOf, brandChart, chartOf };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GT_COLOURS = api;
})(typeof window !== 'undefined' ? window : globalThis);
