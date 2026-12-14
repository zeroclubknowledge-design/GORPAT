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
    ['NT31', 'Glossy Black', '#141414'], ['NT32', 'Glossy Dark Grey', '#55595c'], ['NT33', 'Glossy Red Coffee', '#3b2228'],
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
    ['JX-8801', 'Silver Grey', '#b3b5b8'], ['JX-8802', 'Flash Silver', '#c3c4c6'], ['JX-8803', 'Champagne Silver', '#b0aa9e'],
    ['JX-8804', 'Champagne Gold', '#b6aa96'], ['JX-8805', 'Gold Metallic', '#c8b07a'], ['JX-8806', 'Palm Copper', '#b98a55'],
    ['JX-8807', 'Milk White', '#f1f1ee'], ['JX-8809', 'Pure White', '#f6f6f4'], ['JX-8810', 'Matte White', '#e9e9e4'],
    ['JX-8811', 'Ivory White', '#d9d4c0'], ['JX-8812', 'Light Grey', '#a9abab'], ['JX-8813', 'Bank Grey', '#6c7276'],
    ['JX-8814', 'Mouse Grey', '#4a4f52'], ['JX-8815', 'Deep Grey', '#353a3e'], ['JX-8817', 'Bright Yellow', '#e9d39c'],
    ['JX-8818', 'Yellow', '#f2b22e'], ['JX-8819', 'Orange Yellow', '#e9782a'], ['JX-8820', 'Light Coffee', '#6c5a4c'],
    ['JX-8821', 'Red Coffee', '#2e1d1d'], ['JX-8822', 'Deep Coffee', '#2f2a28'], ['JX-8823', 'Black', '#1e2224'],
    ['JX-8824', 'Sparkling Black', '#232a28'], ['JX-8826', 'Pink', '#f0b4c8'], ['JX-8827', 'Rose Red', '#c85a7c'],
    ['JX-8828', 'Orange', '#f26b3a'], ['JX-8829', 'Red', '#d4202e'], ['JX-8830', 'Jujube Red', '#6a1e22'],
    ['JX-8831', 'Deep Rose', '#4a2228'], ['JX-8832', 'Violet', '#6b3fa0'], ['JX-8833', 'Bloom White', '#a8e6c4'],
    ['JX-8834', 'Shoots Green', '#bfe6c4'], ['JX-8835', 'Apple Green', '#7fd0a8'], ['JX-8836', 'Jade Green', '#2e9a7c'],
    ['JX-8837', 'Post Green', '#116a4e'], ['JX-8838', 'Finland Green', '#14a39a'], ['JX-8839', 'Grid Green', '#0b6656'],
    ['JX-8840', 'Jade Metallic', '#5cc4a0'], ['JX-8842', 'Sky Blue', '#6cc4e8'], ['JX-8843', 'Light Blue', '#48a4d4'],
    ['JX-8844', 'Telecom Blue', '#2c7cc0'], ['JX-8845', 'Deep Blue', '#1e3a6e'], ['JX-8846', 'Police Blue', '#173a48'],
    ['JX-8849', 'Glossy White', '#f8f8f8'], ['JX-8850', 'Glossy Ivory White', '#ece8d6'], ['JX-8851', 'Glossy Light Green', '#5cbc4c'],
    ['JX-8852', 'Glossy Apple Green', '#1e9a48'], ['JX-8854', 'Glossy Light Blue', '#a8cce8'], ['JX-8855', 'Glossy Telecom Blue', '#8cb4e0'],
    ['JX-8857', 'Glossy Yellow', '#f6c21c'], ['JX-8858', 'Glossy Orange Yellow', '#f08a2a'], ['JX-8859', 'Glossy Orange', '#f08a78'],
    ['JX-8860', 'Glossy Rose Red', '#c03a6a'], ['JX-8861', 'Glossy Red', '#b8202e'], ['JX-8862', 'Glossy Jujube Red', '#4a1420'],
    ['JX-8863', 'Glossy Black', '#141820'], ['JX-8865', 'Glossy Deep Blue', '#1c3c9c'], ['JX-8866', 'Silver Mirror', '#d0d4d8'],
    ['JX-8867', 'Gold Mirror', '#e8b820'], ['JX-8868', 'Tea Mirror', '#6a3818'], ['JX-8869', 'Rose Mirror', '#a85a3a'],
    ['JX-8872', 'White Oak', '#dccfb4'], ['JX-8873', 'Large Flower White', '#eceae6'], ['JX-8879', 'Dark Maple Wood', '#4a2e20'],
    ['JX-8880', 'Teak', '#6a3a22'], ['JX-8881', 'Red Oak', '#8a3a1e'], ['JX-8882', 'Red Walnut', '#5a1e16'],
    ['JX-8889', 'Brush Silver', '#d8d8d8'], ['JX-8890', 'Brush Gold', '#c8b04a'], ['JX-8891', 'Brush Brown', '#6a5048'],
    ['JX-8892', 'Brush Black', '#14181c'], ['JX-8893', 'Pearl White', '#d8dcdc'], ['JX-8894', 'Pearl Red', '#d01818'],
  ];

  // every option as { value, hex, chart }; value is what is saved, e.g. "NT12 Black"
  const chart = (rows, name) => rows.map(([code, n, hex]) => ({ value: `${code} ${n}`, hex, chart: name }));
  const OPTIONS = BASIC.map(([value, hex]) => ({ value, hex, chart: 'Plain colour' }))
    .concat(chart(TINONG, 'Tinong chart'), chart(JX, 'JX chart (Ella Bond / GORPAT)'));
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const BY = new Map(OPTIONS.map((o) => [norm(o.value), o]));

  const find = (v) => BY.get(norm(v)) || null;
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

  const api = { BASIC, TINONG, JX, OPTIONS, find, hexOf, isSize, split, tinong: () => chart(TINONG, 'Tinong chart'), jx: () => chart(JX, 'JX chart (Ella Bond / GORPAT)') };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GT_COLOURS = api;
})(typeof window !== 'undefined' ? window : globalThis);
