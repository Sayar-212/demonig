// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    checkAuthentication();
    loadCurrentProject();
    initializeDatetime();
    setDefaultDate();
    renderDynamicForm();
    loadLedgerData();
    setupFormSubmission();
});

let currentProject = null;

function loadCurrentProject() {
    const projectData = localStorage.getItem('currentProject');
    if (!projectData) {
        window.location.href = 'projects.html';
        return;
    }
    currentProject = JSON.parse(projectData);
    console.log('📁 Current Project:', currentProject.name);
}

// ===== AUTHENTICATION CHECK =====
function checkAuthentication() {
    const user = sessionStorage.getItem('user');
    if (!user) {
        window.location.href = 'home.html';
        return;
    }
    // Optional: Display user info in header
    const userData = JSON.parse(user);
    console.log('👤 Authenticated user:', userData.email);
    
    // Setup logout button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
}

function handleLogout() {
    sessionStorage.removeItem('user');
    window.location.href = 'home.html';
}

let editingFields = [];

document.getElementById('editFieldsBtn').addEventListener('click', () => {
    editingFields = JSON.parse(JSON.stringify(currentProject.fields));
    renderEditFields();
    document.getElementById('editFieldsModal').classList.add('active');
});

document.getElementById('cancelEditBtn').addEventListener('click', () => {
    document.getElementById('editFieldsModal').classList.remove('active');
});

document.getElementById('addFieldBtnEdit').addEventListener('click', () => {
    editingFields.push({ name: '', type: 'text' });
    renderEditFields();
});

document.getElementById('saveFieldsBtn').addEventListener('click', () => {
    currentProject.fields = editingFields.filter(f => f.name.trim());
    
    const projects = JSON.parse(localStorage.getItem('projects') || '[]');
    const index = projects.findIndex(p => p.id === currentProject.id);
    if (index !== -1) {
        projects[index] = currentProject;
        localStorage.setItem('projects', JSON.stringify(projects));
        localStorage.setItem('currentProject', JSON.stringify(currentProject));
    }
    
    document.getElementById('editFieldsModal').classList.remove('active');
    renderDynamicForm();
});

function renderEditFields() {
    const fieldsList = document.getElementById('editFieldsList');
    fieldsList.innerHTML = editingFields.map((field, index) => `
        <div class="field-item">
            <input type="text" value="${field.name}" placeholder="Field Name" 
                   onchange="updateEditFieldName(${index}, this.value)" ${field.type === 'auto' ? 'readonly' : ''}>
            <select onchange="updateEditFieldType(${index}, this.value)" ${field.type === 'auto' ? 'disabled' : ''}>
                <option value="text" ${field.type === 'text' ? 'selected' : ''}>Text</option>
                <option value="date" ${field.type === 'date' ? 'selected' : ''}>Date</option>
                <option value="number" ${field.type === 'number' ? 'selected' : ''}>Number</option>
                <option value="select" ${field.type === 'select' ? 'selected' : ''}>Dropdown</option>
                <option value="auto" ${field.type === 'auto' ? 'selected' : ''}>Auto</option>
            </select>
            <button class="btn-remove" onclick="removeEditField(${index})">×</button>
        </div>
    `).join('');
}

function updateEditFieldName(index, value) {
    editingFields[index].name = value;
}

function updateEditFieldType(index, value) {
    editingFields[index].type = value;
}

function removeEditField(index) {
    editingFields.splice(index, 1);
    renderEditFields();
}

// ===== DATETIME DISPLAY =====
function initializeDatetime() {
    updateDatetime();
    setInterval(updateDatetime, 1000);
}

function updateDatetime() {
    const now = new Date();
    const dateOptions = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', dateOptions);
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('en-US', timeOptions);
}

// ===== FORM HANDLING =====
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('dateInput').value = today;
}

function setupFormSubmission() {
    const form = document.getElementById('activityForm');
    form.addEventListener('submit', handleFormSubmit);
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const entries = JSON.parse(localStorage.getItem(`entries_${currentProject.id}`) || '[]');
    const slNo = entries.length + 1;
    
    const payload = {
        slNo,
        timestamp: new Date().toISOString()
    };
    
    currentProject.fields.forEach(field => {
        if (field.type === 'auto') {
            payload[field.name] = slNo;
        } else {
            payload[field.name] = formData.get(field.name);
        }
    });
    
    entries.push(payload);
    localStorage.setItem(`entries_${currentProject.id}`, JSON.stringify(entries));
    
    addRowToLedger(payload);
    e.target.reset();
    setDefaultDate();
}

// ===== API-READY FUNCTION (PLACEHOLDER) =====
function submitLogToGoogleSheets(payload) {
    console.log('📊 Payload ready for Google Sheets API:', payload);
    // TODO: Integrate with Google Sheets API
}

// ===== LEDGER TABLE MANAGEMENT =====
function addRowToLedger(data) {
    const tbody = document.getElementById('ledgerBody');
    const row = createTableRow(data);
    tbody.insertBefore(row, tbody.firstChild);
}

function createTableRow(data) {
    const row = document.createElement('tr');
    const time = new Date(data.timestamp).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    let cells = `<td>${time}</td>`;
    currentProject.fields.forEach(field => {
        if (field.type === 'auto') return;
        const value = data[field.name] || '-';
        cells += `<td>${value}</td>`;
    });
    
    row.innerHTML = cells;
    return row;
}

function loadLedgerData() {
    const entries = JSON.parse(localStorage.getItem(`entries_${currentProject.id}`) || '[]');
    const tbody = document.getElementById('ledgerBody');
    entries.reverse().forEach(entry => {
        tbody.appendChild(createTableRow(entry));
    });
}

function renderDynamicForm() {
    const form = document.getElementById('activityForm');
    form.innerHTML = '';
    
    currentProject.fields.forEach(field => {
        if (field.type === 'auto') return;
        
        const formGroup = document.createElement('div');
        formGroup.className = 'form-group';
        
        const label = document.createElement('label');
        label.textContent = field.name;
        label.setAttribute('for', field.name);
        
        let input;
        if (field.type === 'select') {
            input = document.createElement('select');
            input.innerHTML = `<option value="">Select ${field.name}</option>`;
            field.options.forEach(opt => {
                input.innerHTML += `<option value="${opt}">${opt}</option>`;
            });
        } else {
            input = document.createElement('input');
            input.type = field.type;
            if (field.type === 'date') {
                input.value = new Date().toISOString().split('T')[0];
            }
        }
        
        input.name = field.name;
        input.id = field.name;
        input.required = true;
        
        formGroup.appendChild(label);
        formGroup.appendChild(input);
        form.appendChild(formGroup);
    });
    
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'submit-btn';
    submitBtn.innerHTML = `
        <span>Log Activity</span>
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
    `;
    form.appendChild(submitBtn);
    
    const thead = document.querySelector('.ledger-table thead tr');
    thead.innerHTML = '<th>Time</th>';
    currentProject.fields.forEach(field => {
        if (field.type === 'auto') return;
        thead.innerHTML += `<th>${field.name}</th>`;
    });
}

