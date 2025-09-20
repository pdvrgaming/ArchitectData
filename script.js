const apiURL = "https://script.google.com/macros/s/AKfycbzuz3PRPcdAh2GmRzfChO8g0Cof0PTF_ui0KlBoidOLp5FgPKMkm9YPs2YkpKTJTbca/exec?sheet=Sheet1";
let allData = [], filtered = [], currentPage = 1;

function el(id) { return document.getElementById(id); }
function uniq(arr) { return [...new Set(arr.filter(Boolean))]; }
function sanitize(text) { return (text || "").toString(); }

async function fetchData() {
  el('results').innerHTML = '<div class="loading"><div class="spinner"></div>Loading architecture firms...</div>';
  
  try {
    if (apiURL.includes("YOUR_GOOGLE_SHEET_WEBAPP_URL")) {
      // Demo data - replace apiURL with your Google Apps Script URL to load real data
      allData = [
        {Firm: "Skyline Architects", Specialty: "Residential, Commercial", Area: "Banjara Hills", Website: "www.skylinearchitects.com", inActive: 1},
        {Firm: "Modern Design Studio", Specialty: "Interior Design, Luxury Homes", Area: "Jubilee Hills", Website: "moderndesignstudio.in", inActive: 1},
        {Firm: "Urban Planning Co.", Specialty: "Urban Design, Landscape", Area: "Gachibowli", Website: "https://urbanplanning.co.in", inActive: 1},
        {Firm: "Heritage Architects", Specialty: "Restoration, Traditional", Area: "Old City", Website: "heritage-architects.in", inActive: 1},
        {Firm: "Green Building Solutions", Specialty: "Sustainable Design, LEED", Area: "Kondapur", Website: "greenbuilding.co.in", inActive: 1},
        {Firm: "Zen Architects", Specialty: "Minimalist Design, Apartments", Area: "Madhapur", Website: "zenarchitects.in", inActive: 1},
        {Firm: "Royal Designers", Specialty: "Palace Restoration, Heritage", Area: "Charminar", Website: "royaldesigners.co.in", inActive: 1},
        {Firm: "Tech Space Solutions", Specialty: "IT Offices, Corporate", Area: "Cyberabad", Website: "techspace.com", inActive: 1},
        {Firm: "Smart Homes Ltd", Specialty: "Home Automation, Smart Design", Area: "Miyapur", Website: "smarthomes.co.in", inActive: 1},
        {Firm: "Artisan Architects", Specialty: "Boutique Hotels, Restaurants", Area: "Begumpet", Website: "artisanarch.com", inActive: 1},
        {Firm: "Future Living", Specialty: "Sustainable Homes, Solar", Area: "Uppal", Website: "futureliving.in", inActive: 1},
        {Firm: "Metro Architects", Specialty: "High-rise, Commercial Towers", Area: "Financial District", Website: "metroarchitects.com", inActive: 1},
        {Firm: "Boutique Interiors", Specialty: "Retail Design, Showrooms", Area: "Somajiguda", Website: "boutiqueinteriors.in", inActive: 1},
        {Firm: "Eco Builders", Specialty: "Green Buildings, IGBC", Area: "Kukatpally", Website: "ecobuilders.co.in", inActive: 1},
        {Firm: "Luxury Spaces", Specialty: "Premium Villas, Penthouses", Area: "Kokapet", Website: "luxuryspaces.com", inActive: 1},
        {Firm: "Urban Edge", Specialty: "Mixed-use, Transit-oriented", Area: "Raidurg", Website: "urbanedje.in", inActive: 1},
        {Firm: "Creative Spaces", Specialty: "Office Design, Retail", Area: "Hitech City", Website: "creativespaces.com", inActive: 0},
        {Firm: "Elite Interiors", Specialty: "Luxury Interiors, Villas", Area: "Film Nagar", Website: "eliteinteriors.com", inActive: 0},
        {Firm: "Garden City Planners", Specialty: "Landscape, Parks", Area: "Secunderabad", Website: "gardencity.in", inActive: 0},
        {Firm: "Classic Constructions", Specialty: "Traditional Homes, Vastu", Area: "Ameerpet", Website: "classicconstructions.co.in", inActive: 0}
      ];
    } else {
      const r = await fetch(apiURL, {cache: "no-store"});
      const data = await r.json();
      allData = data.map(d => ({
        Firm: sanitize(d.Firm || d['Firm / Designer'] || ""),
        Specialty: sanitize(d.Specialty || d['What They Do (Specialty)'] || ""),
        Area: sanitize(d.Area || d['Area / Location'] || ""),
        Website: sanitize(d.Website || d['Contact Notes'] || d['Website/Contact'] || d['Contact'] || ""),
        isActive: (d.inActive === 1 || d.inActive === '1' || d.inActive === 'Yes' || d.inActive === 'yes') ? 1 : 0
      })).filter(i => i.Firm);
    }
    
    el('totalCount').innerText = allData.length;
    console.log('Loaded data:', allData.map(d => ({firm: d.Firm, active: d.isActive})));
    resetFilters();
  } catch(err) {
    console.error(err);
    el('results').innerHTML = `<div class="loading">❌ Failed to load data. Please check your connection.</div>`;
  }
}

function resetFilters() {
  currentPage = 1;
  const areas = uniq(allData.flatMap(a => (a.Area||"").split(',').map(s=>s.trim()))).sort();
  const specs = uniq(allData.flatMap(a => (a.Specialty||"").split(',').map(s=>s.trim()))).sort();

  const areaBox = el('areas'); areaBox.innerHTML='';
  areas.forEach(a => {
    const btn = document.createElement('button');
    btn.className='chip'; btn.innerText=a; btn.dataset.value=a;
    btn.onclick = () => { btn.classList.toggle('selected'); applyFilters(); }
    areaBox.appendChild(btn);
  });

  const specBox = el('specialties'); specBox.innerHTML='';
  specs.forEach(s => {
    const btn = document.createElement('button');
    btn.className='chip'; btn.innerText=s; btn.dataset.value=s;
    btn.onclick = () => { btn.classList.toggle('selected'); applyFilters(); }
    specBox.appendChild(btn);
  });

  // Populate mobile filters
  const mobileAreaBox = el('mobileAreas'); 
  if(mobileAreaBox) {
    mobileAreaBox.innerHTML='';
    areas.forEach(a => {
      const btn = document.createElement('button');
      btn.className='chip'; btn.innerText=a; btn.dataset.value=a;
      btn.onclick = () => { btn.classList.toggle('selected'); applyFilters(); }
      mobileAreaBox.appendChild(btn);
    });
  }

  const mobileSpecBox = el('mobileSpecialties');
  if(mobileSpecBox) {
    mobileSpecBox.innerHTML='';
    specs.forEach(s => {
      const btn = document.createElement('button');
      btn.className='chip'; btn.innerText=s; btn.dataset.value=s;
      btn.onclick = () => { btn.classList.toggle('selected'); applyFilters(); }
      mobileSpecBox.appendChild(btn);
    });
  }

  el('txtSearch').value = '';
  applyFilters();
}

function applyFilters() {
  const query = el('txtSearch').value.trim().toLowerCase();
  const selectedAreas = [
    ...el('areas').querySelectorAll('.chip.selected'),
    ...(el('mobileAreas') ? el('mobileAreas').querySelectorAll('.chip.selected') : [])
  ].map(n=>n.dataset.value);
  const selectedSpecs = [
    ...el('specialties').querySelectorAll('.chip.selected'),
    ...(el('mobileSpecialties') ? el('mobileSpecialties').querySelectorAll('.chip.selected') : [])
  ].map(n=>n.dataset.value);

  filtered = allData.filter(item => {
    const matchesQuery = !query || (item.Firm + ' ' + item.Specialty + ' ' + item.Area).toLowerCase().includes(query);
    const matchesArea = selectedAreas.length === 0 || selectedAreas.some(a => (item.Area||"").toLowerCase().includes(a.toLowerCase()));
    const matchesSpec = selectedSpecs.length === 0 || selectedSpecs.some(s => (item.Specialty||"").toLowerCase().includes(s.toLowerCase()));
    return matchesQuery && matchesArea && matchesSpec;
  });

  el('filteredCount').innerText = filtered.length;
  currentPage = 1;
  render();
}

function render() {
  const view = el('viewMode').value;
  const perPage = parseInt(el('perPage').value,10) || 12;
  const sort = el('sortBy').value;
  
  filtered.sort((a,b) => {
    // First sort by active status (active firms first)
    if (a.isActive !== b.isActive) {
      return b.isActive - a.isActive; // 1 (active) comes before 0 (inactive)
    }
    // Then sort by selected criteria
    if(sort === 'firm_asc') return a.Firm.localeCompare(b.Firm);
    if(sort === 'firm_desc') return b.Firm.localeCompare(a.Firm);
    if(sort === 'area_asc') return a.Area.localeCompare(b.Area);
    if(sort === 'area_desc') return b.Area.localeCompare(a.Area);
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  if(currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * perPage;
  const pageData = filtered.slice(start, start + perPage);

  if(view === 'list') {
    el('results').style.display = 'none';
    el('listViewWrapper').style.display = 'block';
    const tbody = document.querySelector('#tableList tbody');
    tbody.innerHTML = pageData.map(d => `
      <tr>
        <td><strong>${escapeHtml(d.Firm)} ${d.isActive === 0 ? '<span style="color:var(--text-muted);font-size:0.8em">(Inactive)</span>' : ''}</strong></td>
        <td>${escapeHtml(d.Specialty)}</td>
        <td>${escapeHtml(d.Area)}</td>
        <td>${escapeHtml(d.Website)}</td>
      </tr>
    `).join('');
  } else {
    el('listViewWrapper').style.display = 'none';
    el('results').style.display = 'grid';
    el('results').innerHTML = pageData.map(d => `
      <div class="card ${d.isActive === 0 ? 'inactive-card' : ''}">
        <h3>${escapeHtml(d.Firm)} ${d.isActive === 0 ? '<span style="color:var(--text-muted);font-size:0.8em;font-weight:400">(Inactive)</span>' : ''}</h3>
        <div class="card-meta">📍 ${escapeHtml(d.Area)}</div>
        <div class="card-specialty">${escapeHtml(d.Specialty)}</div>
        <div class="tags">${(d.Specialty||'').split(',').slice(0,3).map(t=>`<span class="tag">${escapeHtml(t.trim())}</span>`).join('')}</div>
      </div>
    `).join('');
  }

  // Pagination
  const pager = el('pager'); pager.innerHTML='';
  if(totalPages > 1) {
    const createBtn = (label, page, cls='') => {
      const b = document.createElement('button'); 
      b.className='page-btn '+cls; 
      b.innerText=label;
      b.onclick = () => { currentPage = page; render(); };
      return b;
    };
    if(currentPage > 1) pager.appendChild(createBtn('‹ Prev', currentPage-1));
    for(let p=Math.max(1,currentPage-2); p<=Math.min(totalPages,currentPage+2); p++) {
      pager.appendChild(createBtn(p, p, p===currentPage ? 'active' : ''));
    }
    if(currentPage < totalPages) pager.appendChild(createBtn('Next ›', currentPage+1));
  }
}

function exportCSV() {
  if(!filtered.length) { alert('No entries to export'); return; }
  const rows = [
    ['Firm','Specialty','Area','Website'],
    ...filtered.map(r => [r.Firm, r.Specialty, r.Area, r.Website])
  ];
  const csv = rows.map(r => r.map(cell => `"${(cell||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); 
  a.href = url; 
  a.download = 'hyderabad_architects.csv'; 
  document.body.appendChild(a); 
  a.click(); 
  a.remove(); 
  URL.revokeObjectURL(url);
}

function escapeHtml(s) { return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }
function escapeAttr(s) { return (s||'').replaceAll('"','%22'); }

function formatUrl(url) {
  if (!url || url === '#' || url.toLowerCase() === 'no website' || url.toLowerCase() === 'n/a' || url.toLowerCase() === 'na' || url.trim() === '') return null;
  
  url = url.toString().trim();
  
  // Remove common prefixes that aren't URLs
  if (url.toLowerCase().startsWith('website:')) url = url.substring(8).trim();
  if (url.toLowerCase().startsWith('web:')) url = url.substring(4).trim();
  
  // Check if already has protocol
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // Add https:// to www. domains
  if (url.startsWith('www.')) {
    return 'https://' + url;
  }
  
  // Add https:// to domains (must contain at least one dot and no spaces)
  if (url.includes('.') && !url.includes(' ') && url.length > 3) {
    return 'https://' + url;
  }
  
  // If it looks like a domain without www, add it
  if (/^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]*\.[a-zA-Z]{2,}$/.test(url)) {
    return 'https://' + url;
  }
  
  return null;
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  el('themeToggle').innerHTML = newTheme === 'dark' ? '☀️ Light' : '🌙 Dark';
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
  el('txtSearch').addEventListener('input', applyFilters);
  el('btnClear').addEventListener('click', () => {
    [
      ...el('areas').querySelectorAll('.chip.selected'), 
      ...el('specialties').querySelectorAll('.chip.selected'),
      ...(el('mobileAreas') ? el('mobileAreas').querySelectorAll('.chip.selected') : []),
      ...(el('mobileSpecialties') ? el('mobileSpecialties').querySelectorAll('.chip.selected') : [])
    ].forEach(n=>n.classList.remove('selected'));
    el('txtSearch').value = ''; 
    el('sortBy').value='firm_asc';
    applyFilters();
  });
  el('viewMode').addEventListener('change', render);
  el('sortBy').addEventListener('change', render);
  el('perPage').addEventListener('change', () => { currentPage=1; render(); });
  el('btnExport').addEventListener('click', exportCSV);

  // Add collapsible functionality
  el('areasTitle').onclick = () => {
    el('areasTitle').classList.toggle('collapsed');
    el('areas').classList.toggle('collapsed');
  };
  
  el('specsTitle').onclick = () => {
    el('specsTitle').classList.toggle('collapsed');
    el('specialties').classList.toggle('collapsed');
  };

  // Load saved theme
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  // Theme toggle event
  el('themeToggle').addEventListener('click', toggleTheme);
  el('themeToggle').innerHTML = savedTheme === 'dark' ? '☀️ Light' : '🌙 Dark';

  // Initialize
  fetchData();
});