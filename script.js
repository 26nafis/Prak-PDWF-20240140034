/* =====================================================
   UMY Student ID Card Generator — script.js
   ===================================================== */
 
// ── Prodi Data ──────────────────────────────────────────────────────────────
const prodiMap = {
  FK:    ['Pendidikan Dokter', 'Profesi Dokter'],
  FH:    ['Ilmu Hukum'],
  FE:    ['Manajemen', 'Akuntansi', 'Ekonomi Pembangunan', 'Bisnis Digital'],
  FKIK:  ['Keperawatan', 'Farmasi', 'Ilmu Gizi', 'Kedokteran Gigi'],
  FT:    ['Teknik Sipil', 'Teknik Elektro', 'Teknik Mesin', 'Informatika'],
  FISIP: ['Ilmu Komunikasi', 'Ilmu Pemerintahan', 'Hubungan Internasional'],
  FAI:   ['Pendidikan Agama Islam', 'Hukum Ekonomi Syariah', 'Komunikasi Penyiaran Islam'],
  FP:    ['Agroteknologi', 'Agribisnis'],
};
 
// ── State ───────────────────────────────────────────────────────────────────
let photoDataUrl = null;
 
// ── DOM Helpers ─────────────────────────────────────────────────────────────
function el(id) {
  return document.getElementById(id);
}
 
function setText(id, value) {
  el(id).textContent = value;
}
 
// ── Update Prodi Dropdown ───────────────────────────────────────────────────
function updateProdi() {
  const fakValue = el('fakultas').value;
  const prodiSelect = el('prodi');
 
  // Clear existing options
  prodiSelect.innerHTML = '<option value="">Pilih Prodi</option>';
 
  // Populate based on faculty
  const list = prodiMap[fakValue] || [];
  list.forEach(function(p) {
    const option = document.createElement('option');
    option.value = p;
    option.textContent = p;
    prodiSelect.appendChild(option);
  });
}
 
// ── Barcode Generator ───────────────────────────────────────────────────────
function genBarcode(container, seed) {
  seed = seed || 'UMY';
  container.innerHTML = '';
 
  // Generate pseudo-random heights from seed string
  let hashVal = 0;
  for (let i = 0; i < seed.length; i++) {
    hashVal += seed.charCodeAt(i);
  }
 
  const heights = [14, 10, 18, 8, 16, 12, 20, 8, 14, 10, 18, 12, 16, 8, 14, 10, 18, 20, 10, 14];
 
  for (let i = 0; i < 20; i++) {
    const bar = document.createElement('div');
    bar.className = 'barcode-bar';
    bar.style.height = heights[(i + hashVal) % heights.length] + 'px';
 
    // Wider bar every 3rd
    if (i % 3 === 0) {
      bar.style.width = '3px';
    }
 
    container.appendChild(bar);
  }
}
 
// ── Update Card Preview ─────────────────────────────────────────────────────
function updateCard() {
  const nim      = el('nim').value.trim()      || '—';
  const nama     = el('nama').value.trim()     || '—';
  const prodiVal = el('prodi').value           || '—';
  const darah    = el('gol_darah').value;
  const angkatan = el('angkatan').value;
  const tgl      = el('tanggal_lahir').value;
 
  // Fakultas text from selected option
  const fakSel  = el('fakultas');
  const fakText = fakSel.options[fakSel.selectedIndex]
    ? fakSel.options[fakSel.selectedIndex].text
    : '—';
 
  // Set text content via DOM
  setText('c_nim',      nim);
  setText('c_nama',     nama);
  setText('c_prodi',    prodiVal);
  setText('c_darah',    darah);
  setText('c_angkatan', angkatan);
  setText('c_fakultas', fakText === 'Pilih Fakultas' ? '—' : fakText);
 
  // Format tanggal lahir
  if (tgl) {
    const dateObj = new Date(tgl);
    setText('c_tgl', dateObj.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }));
  } else {
    setText('c_tgl', '—');
  }
 
  // Masa berlaku: 4 tahun dari angkatan
  const expYear = parseInt(angkatan) + 4;
  setText('c_berlaku', '30 Sep ' + expYear);
 
  // Regenerate barcode
  genBarcode(el('cardBarcode'), nim + nama);
}
 
// ── Load & Display Photo ────────────────────────────────────────────────────
function loadPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
 
  const reader = new FileReader();
 
  reader.onload = function(e) {
    photoDataUrl = e.target.result;
 
    // Update card photo
    const wrap = el('cardPhotoWrap');
    const img  = document.createElement('img');
    img.src    = photoDataUrl;
    img.alt    = 'Foto Mahasiswa';
    wrap.innerHTML = '';
    wrap.appendChild(img);
 
    // Update photo zone preview
    const zone    = el('photoZone');
    const preview = document.createElement('img');
    preview.src   = photoDataUrl;
    preview.alt   = 'Preview';
    preview.style.cssText = 'width:60px;height:70px;object-fit:cover;border-radius:6px;margin:auto;';
 
    const fname = document.createElement('p');
    fname.className   = 'text-xs text-gray-400 mt-1';
    fname.textContent = file.name;
 
    zone.innerHTML = '';
    zone.appendChild(preview);
    zone.appendChild(fname);
  };
 
  reader.readAsDataURL(file);
}
 
// ── Download Card as PNG ────────────────────────────────────────────────────
async function downloadCard() {
  const card = document.getElementById('id-card');
  
  // Berikan loading sebentar agar browser siap merender
  const btn = event.target;
  btn.innerText = "Sedang Memproses...";

  try {
    const canvas = await html2canvas(card, {
      scale: 3, // Membuat hasil download tajam
      useCORS: true,
      allowTaint: true,
      backgroundColor: null, // Membuat background transparan di luar sudut membulat
      logging: false
    });

    const link = document.createElement('a');
    link.download = `KTM_UMY_${document.getElementById('nim').value || 'Student'}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
    
    btn.innerHTML = "⬇ &nbsp; Unduh ID Card";
  } catch (err) {
    console.error(err);
    alert("Terjadi kesalahan saat mengunduh.");
  }
}
 
// ── Trigger photo input from zone click ─────────────────────────────────────
function triggerPhotoInput() {
  el('photoInput').click();
}
 
// ── Initialise on DOM Ready ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  // Attach event listeners via DOM (not inline HTML attributes)
  el('nim').addEventListener('input',           updateCard);
  el('nama').addEventListener('input',          updateCard);
  el('fakultas').addEventListener('change',     function() { updateProdi(); updateCard(); });
  el('prodi').addEventListener('change',        updateCard);
  el('tanggal_lahir').addEventListener('input', updateCard);
  el('gender').addEventListener('change',       updateCard);
  el('angkatan').addEventListener('change',     updateCard);
  el('gol_darah').addEventListener('change',    updateCard);
  el('photoInput').addEventListener('change',   loadPhoto);
  el('photoZone').addEventListener('click',     triggerPhotoInput);
  el('btnDownload').addEventListener('click',   downloadCard);
 
  // Initial render
  genBarcode(el('cardBarcode'), 'UMY2024');
  updateCard();
});
 