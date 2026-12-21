// かわいい猫（ガチャ用）：mode = sleep / sit / happy / cool / hug（hug は capColor のカプセルを抱える）
function catSVG(mode, capColor) {
  const O = '#5b3a2a', F = '#ffb35c', D = '#f0913f', W = '#fff4e6', P = '#ff9fb0';
  const tail = '<path d="M70 88q22-2 20-24q-1-10-9-12" stroke="' + O + '" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M70 88q22-2 20-24q-1-10-9-12" stroke="' + F + '" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M86 70l6 1M88 62l6-1" stroke="' + D + '" stroke-width="3" stroke-linecap="round"/>';
  const body = '<path d="M28 92Q22 62 50 57Q78 62 72 92Z" fill="' + F + '" stroke="' + O + '" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="50" cy="80" rx="13" ry="12" fill="' + W + '"/><path d="M30 70q4 2 6 0M66 70q-4 2-6 0" stroke="' + D + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  const paws = '<ellipse cx="41" cy="91" rx="7.5" ry="4.8" fill="' + W + '" stroke="' + O + '" stroke-width="2"/><ellipse cx="59" cy="91" rx="7.5" ry="4.8" fill="' + W + '" stroke="' + O + '" stroke-width="2"/>';
  const ears = '<path d="M27 33L24 9Q35 12 43 22Z" fill="' + F + '" stroke="' + O + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M73 33L76 9Q65 12 57 22Z" fill="' + F + '" stroke="' + O + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M29 27L28 15Q34 17 38 22Z" fill="' + P + '"/><path d="M71 27L72 15Q66 17 62 22Z" fill="' + P + '"/>';
  const head = '<ellipse cx="50" cy="40" rx="28" ry="23" fill="' + F + '" stroke="' + O + '" stroke-width="2.4"/><path d="M44 20q1 5 0 9M50 19v10M56 20q-1 5 0 9" stroke="' + D + '" stroke-width="2.8" stroke-linecap="round" fill="none"/><ellipse cx="50" cy="51" rx="12" ry="8" fill="' + W + '"/>';
  let eyes;
  if (mode === 'sleep') eyes = '<path d="M34 42q5 4 10 0M56 42q5 4 10 0" stroke="' + O + '" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  else if (mode === 'happy' || mode === 'hug') eyes = '<path d="M34 44q5-6 10 0M56 44q5-6 10 0" stroke="' + O + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
  else eyes = '<ellipse cx="39" cy="42" rx="5.2" ry="6.4" fill="#2c2433"/><ellipse cx="61" cy="42" rx="5.2" ry="6.4" fill="#2c2433"/><circle cx="41" cy="39.5" r="2.2" fill="#fff"/><circle cx="63" cy="39.5" r="2.2" fill="#fff"/><circle cx="37.6" cy="45" r="1.1" fill="#fff"/><circle cx="59.6" cy="45" r="1.1" fill="#fff"/>';
  const face = '<ellipse cx="31" cy="50" rx="5" ry="3" fill="' + P + '" opacity=".8"/><ellipse cx="69" cy="50" rx="5" ry="3" fill="' + P + '" opacity=".8"/>' +
    '<path d="M48 48.5h4l-2 2.4z" fill="#ff7a8a" stroke="' + O + '" stroke-width="1" stroke-linejoin="round"/><path d="M45.5 53q2.2 2.6 4.5 0q2.3 2.6 4.5 0" stroke="' + O + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M24 48l-10-2M24 52l-10 2M76 48l10-2M76 52l10 2" stroke="' + O + '" stroke-width="1.3" opacity=".55" stroke-linecap="round"/>';
  const cool = mode === 'cool' ? '<path d="M29 37h19v5q0 7-9.5 7T29 42zM52 37h19v5q0 7-9.5 7T52 42z" fill="#2c2433"/><path d="M48 39h4" stroke="#2c2433" stroke-width="3"/><path d="M32 40l6 0M55 40l6 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>' : '';
  const zz = mode === 'sleep' ? '<text x="78" y="20" font-size="14" font-weight="900" fill="#7a5cb8">z</text><text x="88" y="10" font-size="10" font-weight="900" fill="#7a5cb8">z</text>' : '';
  let hug = '';
  if (mode === 'hug') {
    const c = capColor || '#ff5a5f';
    hug = '<g><circle cx="50" cy="78" r="17" fill="#fff" stroke="' + O + '" stroke-width="2"/><path d="M33 78a17 17 0 0 1 34 0z" fill="' + c + '" stroke="' + O + '" stroke-width="2"/><ellipse cx="43" cy="70" rx="5" ry="3" fill="#fff" opacity=".6"/></g>' +
      '<ellipse cx="35" cy="76" rx="7" ry="5.5" fill="' + W + '" stroke="' + O + '" stroke-width="2" transform="rotate(-25 35 76)"/><ellipse cx="65" cy="76" rx="7" ry="5.5" fill="' + W + '" stroke="' + O + '" stroke-width="2" transform="rotate(25 65 76)"/>' +
      '<path d="M14 66l3 3M12 74h4M86 66l-3 3M88 74h-4" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/>';
  }
  return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><ellipse cx="50" cy="95" rx="30" ry="5" fill="#000" opacity=".14"/>' + tail + body + paws + ears + head + eyes + face + cool + zz + hug + '</svg>';
}
if (typeof module !== 'undefined') module.exports = { catSVG };
