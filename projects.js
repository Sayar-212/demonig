const newProjectModal = document.getElementById('newProjectModal');
const fieldsModal = document.getElementById('fieldsModal');
const openProjectModal = document.getElementById('openProjectModal');
let selectedFormat = 'json';
let selectedMode = 'auto';
let projectFields = [
    { name: 'SL No', type: 'auto' },
    { name: 'Date', type: 'date' },
    { name: 'Task Description', type: 'text' },
    { name: 'Status', type: 'select', options: ['To Do', 'In Progress', 'Completed', 'On Hold'] },
    { name: 'Deadline', type: 'date' }
];

document.getElementById('autoModeBtn').addEventListener('click', () => {
    selectedMode = 'auto';
    document.getElementById('autoModeBtn').classList.add('active');
    document.getElementById('manualModeBtn').classList.remove('active');
    renderFields();
});

document.getElementById('manualModeBtn').addEventListener('click', () => {
    selectedMode = 'manual';
    document.getElementById('manualModeBtn').classList.add('active');
    document.getElementById('autoModeBtn').classList.remove('active');
    renderFields();
});

document.getElementById('newProjectBtn').addEventListener('click', () => {
    newProjectModal.classList.add('active');
});

document.getElementById('openProjectBtn').addEventListener('click', () => {
    loadProjects();
    openProjectModal.classList.add('active');
});

document.getElementById('cancelBtn').addEventListener('click', () => {
    newProjectModal.classList.remove('active');
});

document.getElementById('closeOpenModal').addEventListener('click', () => {
    openProjectModal.classList.remove('active');
});

document.querySelectorAll('.format-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const parent = btn.parentElement;
        parent.querySelectorAll('.format-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (btn.dataset.format) selectedFormat = btn.dataset.format;
        if (btn.dataset.mode) selectedMode = btn.dataset.mode;
    });
});

document.getElementById('nextBtn').addEventListener('click', () => {
    const projectName = document.getElementById('projectName').value.trim();
    if (!projectName) return alert('Please enter a project name');
    
    newProjectModal.classList.remove('active');
    renderFields();
    fieldsModal.classList.add('active');
});

document.getElementById('backBtn').addEventListener('click', () => {
    fieldsModal.classList.remove('active');
    newProjectModal.classList.add('active');
});

document.getElementById('addFieldBtn').addEventListener('click', () => {
    projectFields.push({ name: '', type: 'text' });
    renderFields();
});

document.getElementById('createProjectBtn').addEventListener('click', () => {
    const projectName = document.getElementById('projectName').value.trim();
    
    if (selectedMode === 'manual') {
        projectFields = projectFields.filter(f => f.name.trim());
    }
    
    createProject(projectName);
});

function createProject(projectName) {
    const project = {
        id: Date.now(),
        name: projectName,
        format: selectedFormat,
        fields: projectFields.filter(f => f.name.trim()),
        created: new Date().toISOString()
    };
    
    const projects = JSON.parse(localStorage.getItem('projects') || '[]');
    projects.push(project);
    localStorage.setItem('projects', JSON.stringify(projects));
    localStorage.setItem('currentProject', JSON.stringify(project));
    
    window.location.href = 'index.html';
}

function loadProjects() {
    const projects = JSON.parse(localStorage.getItem('projects') || '[]');
    const projectsList = document.getElementById('projectsList');
    
    if (projects.length === 0) {
        projectsList.innerHTML = '<p style="text-align:center;color:#888;">No projects yet</p>';
        return;
    }
    
    projectsList.innerHTML = projects.map(p => `
        <div class="project-item" onclick="openProject(${p.id})">
            <div class="project-item-info">
                <h4>${p.name}</h4>
                <small>${p.format.toUpperCase()} • ${new Date(p.created).toLocaleDateString()}</small>
            </div>
        </div>
    `).join('');
}

function openProject(id) {
    const projects = JSON.parse(localStorage.getItem('projects') || '[]');
    const project = projects.find(p => p.id === id);
    localStorage.setItem('currentProject', JSON.stringify(project));
    window.location.href = 'index.html';
}

function renderFields() {
    const fieldsList = document.getElementById('fieldsList');
    const isAuto = selectedMode === 'auto';
    
    fieldsList.innerHTML = projectFields.map((field, index) => `
        <div class="field-item">
            <input type="text" value="${field.name}" placeholder="Field Name" 
                   onchange="updateFieldName(${index}, this.value)" ${isAuto ? 'readonly' : ''}>
            <select onchange="updateFieldType(${index}, this.value)" ${isAuto ? 'disabled' : ''}>
                <option value="text" ${field.type === 'text' ? 'selected' : ''}>Text</option>
                <option value="date" ${field.type === 'date' ? 'selected' : ''}>Date</option>
                <option value="number" ${field.type === 'number' ? 'selected' : ''}>Number</option>
                <option value="select" ${field.type === 'select' ? 'selected' : ''}>Dropdown</option>
                <option value="auto" ${field.type === 'auto' ? 'selected' : ''}>Auto</option>
            </select>
            <button class="btn-remove" onclick="removeField(${index})" ${isAuto ? 'disabled style="opacity:0.3;cursor:not-allowed;"' : ''}>×</button>
        </div>
    `).join('');
    
    document.getElementById('addFieldBtn').style.display = isAuto ? 'none' : 'block';
}

function updateFieldName(index, value) {
    projectFields[index].name = value;
}

function updateFieldType(index, value) {
    projectFields[index].type = value;
}

function removeField(index) {
    projectFields.splice(index, 1);
    renderFields();
}
