/* ====
   main.js – Employee Management System=== */

const STORAGE_KEY = 'ems_employees';

function getEmployees() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || getSeedData();
  } catch {
    return getSeedData();
  }
}

function saveEmployees(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function getSeedData() {
  const seed = [
    { id: 1, name: 'Amara Osei',      email: 'amara@acme.co',    phone: '+254 712 001 001', dept: 'Engineering',  position: 'Senior Engineer' },
    { id: 2, name: 'Daniel Mwangi',   email: 'daniel@acme.co',   phone: '+254 722 002 002', dept: 'Design',       position: 'UI/UX Designer' },
    { id: 3, name: 'Fatima Yusuf',    email: 'fatima@acme.co',   phone: '+254 733 003 003', dept: 'Marketing',    position: 'Growth Lead' },
    { id: 4, name: 'Kevin Otieno',    email: 'kevin@acme.co',    phone: '+254 700 004 004', dept: 'HR',           position: 'HR Manager' },
    { id: 5, name: 'Lena Njoroge',    email: 'lena@acme.co',     phone: '+254 711 005 005', dept: 'Finance',      position: 'Financial Analyst' },
  ];
  saveEmployees(seed);
  return seed;
}

// ── Utilities ─────────────────────────────────────────────
function initials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
}

let toastTimer;
function showToast(msg, color = 'var(--success)') {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.style.borderLeftColor = color;
  t.innerHTML = `<span style="font-size:1.1rem">${color === 'var(--success)' ? '✓' : '!'}</span> ${msg}`;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// ── Mark active nav link ───────────────────────────────────
(function markActiveLink() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
})();

// ══════════════════════════════════════════════════════════
//  NEW CONTACT PAGE
// ══════════════════════════════════════════════════════════
const newContactForm = document.getElementById('newContactForm');
if (newContactForm) {
  newContactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name  = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const dept  = document.getElementById('department').value;
    const pos   = document.getElementById('position').value.trim();

    if (!name || !email || !phone || !dept || !pos) {
      showToast('Please fill in all fields.', 'var(--warn)');
      return;
    }

    const employees = getEmployees();
    const newEmp = {
      id: Date.now(),
      name, email, phone, dept, position: pos
    };

    employees.push(newEmp);
    saveEmployees(employees);

    showToast(`${name} added successfully!`);
    newContactForm.reset();
  });
}

function buildTable(filter = '') {
  const tbody = document.getElementById('empTbody');
  if (!tbody) return;

  const employees = getEmployees();
  const q = filter.toLowerCase();
  const filtered = q
    ? employees.filter(e =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.dept.toLowerCase().includes(q) ||
        e.position.toLowerCase().includes(q)
      )
    : employees;

  // update count badge
  const countEl = document.getElementById('empCount');
  if (countEl) countEl.textContent = employees.length;

  if (!filtered.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center;padding:52px 20px;color:var(--text-muted)">
          <div style="font-size:2rem;margin-bottom:10px">🔍</div>
          No employees found.
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(emp => `
    <tr>
      <td>
        <div class="name-cell">
          <div class="avatar">${initials(emp.name)}</div>
          <div>
            <strong>${emp.name}</strong>
            <span>${emp.email}</span>
          </div>
        </div>
      </td>
      <td>${emp.phone}</td>
      <td><span class="dept-badge">${emp.dept}</span></td>
      <td>${emp.position}</td>
      <td>
        <div class="actions">
          <button class="btn btn-sm btn-ghost"   onclick="showDetails(${emp.id})">Details</button>
          <button class="btn btn-sm btn-warn"    onclick="showEdit(${emp.id})">Edit</button>
          <button class="btn btn-sm btn-danger"  onclick="confirmDelete(${emp.id})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Search
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', () => buildTable(searchInput.value));
  buildTable();
}

function showDetails(id) {
  const emp = getEmployees().find(e => e.id === id);
  if (!emp) return;

  document.getElementById('detailContent').innerHTML = `
    <div class="detail-grid">
      <div class="detail-item"><div class="dlabel">Full Name</div><div class="dvalue">${emp.name}</div></div>
      <div class="detail-item"><div class="dlabel">Department</div><div class="dvalue">${emp.dept}</div></div>
      <div class="detail-item"><div class="dlabel">Position</div><div class="dvalue">${emp.position}</div></div>
      <div class="detail-item"><div class="dlabel">Phone</div><div class="dvalue">${emp.phone}</div></div>
      <div class="detail-item full" style="grid-column:1/-1"><div class="dlabel">Email</div><div class="dvalue">${emp.email}</div></div>
    </div>
  `;
  openModal('detailModal');
}

let editingId = null;

function showEdit(id) {
  const emp = getEmployees().find(e => e.id === id);
  if (!emp) return;
  editingId = id;

  document.getElementById('editName').value     = emp.name;
  document.getElementById('editEmail').value    = emp.email;
  document.getElementById('editPhone').value    = emp.phone;
  document.getElementById('editDept').value     = emp.dept;
  document.getElementById('editPosition').value = emp.position;

  openModal('editModal');
}

function saveEdit() {
  if (!editingId) return;

  const employees = getEmployees();
  const idx = employees.findIndex(e => e.id === editingId);
  if (idx === -1) return;

  employees[idx] = {
    ...employees[idx],
    name:     document.getElementById('editName').value.trim(),
    email:    document.getElementById('editEmail').value.trim(),
    phone:    document.getElementById('editPhone').value.trim(),
    dept:     document.getElementById('editDept').value,
    position: document.getElementById('editPosition').value.trim(),
  };

  saveEmployees(employees);
  closeModal('editModal');
  buildTable(searchInput ? searchInput.value : '');
  showToast('Employee updated!');
  editingId = null;
}

let deletingId = null;

function confirmDelete(id) {
  const emp = getEmployees().find(e => e.id === id);
  if (!emp) return;
  deletingId = id;
  document.getElementById('deleteEmpName').textContent = emp.name;
  openModal('deleteModal');
}

function doDelete() {
  if (!deletingId) return;
  let employees = getEmployees();
  employees = employees.filter(e => e.id !== deletingId);
  saveEmployees(employees);
  closeModal('deleteModal');
  buildTable(searchInput ? searchInput.value : '');
  showToast('Employee removed.', 'var(--danger)');
  deletingId = null;
}

window.showDetails   = showDetails;
window.showEdit      = showEdit;
window.saveEdit      = saveEdit;
window.confirmDelete = confirmDelete;
window.doDelete      = doDelete;
window.closeModal    = closeModal;
