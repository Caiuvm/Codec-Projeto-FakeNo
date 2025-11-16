// Painel Administrativo - ATUALIZADO
console.log('=== ADMIN.JS CARREGADO ===');

document.addEventListener('DOMContentLoaded', function() {
    console.log('=== INICIANDO PAINEL ADMIN ===');
    
    // Verificar se é admin
    if (!checkAdminStatus()) {
        return;
    }
    
    console.log('✅ Acesso admin autorizado - carregando painel');
    initializeAdminPanel();
});

function initializeAdminPanel() {
    console.log('=== INICIALIZANDO PAINEL ADMIN ===');
    
    // Verificar tab alvo primeiro
    checkTargetTab();
    
    // Configurar navegação por abas
    setupTabNavigation();
    
    // Carregar dados iniciais
    loadDashboardData();
    loadUsersTable();
    loadTicketsTable();
    
    // Configurar controles de acessibilidade
    setupAccessibilityControls();
    
    // Configurar event listeners
    setupEventListeners();
    
    showNotification('Painel administrativo carregado com sucesso!', 'success');
}

function checkTargetTab() {
    const targetTab = localStorage.getItem('admin_target_tab');
    if (targetTab) {
        console.log('🔄 MUDANDO PARA ABA ALVO:', targetTab);
        setTimeout(() => {
            const tabBtn = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
            if (tabBtn) {
                tabBtn.click();
            }
        }, 100);
        localStorage.removeItem('admin_target_tab');
    }
}

// Resto do admin.js permanece igual...
function setupTabNavigation() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            this.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

function setupAccessibilityControls() {
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const highContrastToggle = document.getElementById('high-contrast-toggle');
    const textToSpeechToggle = document.getElementById('text-to-speech-toggle');
    const decreaseFontBtn = document.getElementById('decrease-font');
    const resetFontBtn = document.getElementById('reset-font');
    const increaseFontBtn = document.getElementById('increase-font');
    
    const preferences = JSON.parse(localStorage.getItem('fakeno_preferences') || '{}');
    
    if (preferences.darkMode && darkModeToggle) {
        document.body.classList.add('dark-mode');
        darkModeToggle.classList.add('active');
    }
    
    if (preferences.highContrast && highContrastToggle) {
        document.body.classList.add('high-contrast');
        highContrastToggle.classList.add('active');
    }
    
    if (preferences.textToSpeech && textToSpeechToggle) {
        textToSpeechToggle.classList.add('active');
    }
    
    const fontSize = preferences.fontSize || '16px';
    document.documentElement.style.setProperty('--font-size-base', fontSize);
    
    if (darkModeToggle) darkModeToggle.addEventListener('click', toggleDarkMode);
    if (highContrastToggle) highContrastToggle.addEventListener('click', toggleHighContrast);
    if (textToSpeechToggle) textToSpeechToggle.addEventListener('click', toggleTextToSpeech);
    if (decreaseFontBtn) decreaseFontBtn.addEventListener('click', () => changeFontSize(-1));
    if (resetFontBtn) resetFontBtn.addEventListener('click', () => changeFontSize(0));
    if (increaseFontBtn) increaseFontBtn.addEventListener('click', () => changeFontSize(1));
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    this.classList.toggle('active');
    savePreference('darkMode', document.body.classList.contains('dark-mode'));
}

function toggleHighContrast() {
    document.body.classList.toggle('high-contrast');
    this.classList.toggle('active');
    savePreference('highContrast', document.body.classList.contains('high-contrast'));
}

function toggleTextToSpeech() {
    this.classList.toggle('active');
    const enabled = this.classList.contains('active');
    savePreference('textToSpeech', enabled);
    
    if (enabled) {
        speakText('Modo de leitura por voz ativado');
    }
}

function changeFontSize(direction) {
    const currentSize = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--font-size-base'));
    let newSize;
    
    if (direction === 0) {
        newSize = 16;
    } else {
        newSize = direction > 0 ? currentSize + 2 : currentSize - 2;
        newSize = Math.max(12, Math.min(24, newSize));
    }
    
    document.documentElement.style.setProperty('--font-size-base', `${newSize}px`);
    savePreference('fontSize', `${newSize}px`);
}

function speakText(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.rate = 1;
        speechSynthesis.speak(utterance);
    }
}

function savePreference(key, value) {
    const preferences = JSON.parse(localStorage.getItem('fakeno_preferences') || '{}');
    preferences[key] = value;
    localStorage.setItem('fakeno_preferences', JSON.stringify(preferences));
}

function setupEventListeners() {
    const userSearch = document.getElementById('user-search');
    if (userSearch) userSearch.addEventListener('input', debounce(filterUsers, 300));
    
    const exportUsersBtn = document.getElementById('export-users');
    if (exportUsersBtn) exportUsersBtn.addEventListener('click', exportUsers);
    
    const saveSystemSettingsBtn = document.getElementById('save-system-settings');
    if (saveSystemSettingsBtn) saveSystemSettingsBtn.addEventListener('click', saveSystemSettings);
}

function loadDashboardData() {
    console.log('📊 Carregando dashboard...');
}

function loadUsersTable() {
    const usersTableBody = document.getElementById('users-table-body');
    if (!usersTableBody) return;
    
    const mockUsers = [
        { id: 1, name: 'João Silva', email: 'joao@email.com', lastLogin: '2024-01-15 10:30', analyses: 45, status: 'active' },
        { id: 2, name: 'Maria Santos', email: 'maria@email.com', lastLogin: '2024-01-14 15:22', analyses: 128, status: 'active' }
    ];
    
    usersTableBody.innerHTML = '';
    mockUsers.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="user-checkbox" data-id="${user.id}"></td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${formatDate(user.lastLogin)}</td>
            <td>${user.analyses}</td>
            <td><span class="status-badge ${user.status}">${getStatusText(user.status)}</span></td>
            <td>
                <button class="btn-small btn-secondary view-user" data-id="${user.id}">Ver</button>
            </td>
        `;
        usersTableBody.appendChild(row);
    });
}

function getStatusText(status) {
    const statusMap = {
        'active': 'Ativo',
        'inactive': 'Inativo'
    };
    return statusMap[status] || status;
}

function filterUsers() {
    const searchTerm = document.getElementById('user-search').value.toLowerCase();
    const rows = document.querySelectorAll('#users-table-body tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function exportUsers() {
    showNotification('Exportando dados dos usuários para CSV...', 'info');
    setTimeout(() => {
        showNotification('Exportação concluída com sucesso!', 'success');
    }, 2000);
}

function loadTicketsTable() {
    const ticketsTableBody = document.getElementById('tickets-table-body');
    if (!ticketsTableBody) return;
    
    const mockTickets = [
        { id: 'TKT-001', subject: 'Problema com upload de imagem', user: 'João Silva', status: 'open', priority: 'high', date: '2024-01-15 14:30' }
    ];
    
    ticketsTableBody.innerHTML = '';
    mockTickets.forEach(ticket => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${ticket.id}</td>
            <td>${ticket.subject}</td>
            <td>${ticket.user}</td>
            <td><span class="status-badge ${ticket.status}">${getTicketStatusText(ticket.status)}</span></td>
            <td><span class="priority-badge ${ticket.priority}">${getPriorityText(ticket.priority)}</span></td>
            <td>${formatDate(ticket.date)}</td>
            <td>
                <button class="btn-small btn-secondary view-ticket" data-id="${ticket.id}">Ver</button>
            </td>
        `;
        ticketsTableBody.appendChild(row);
    });
}

function getTicketStatusText(status) {
    const statusMap = {
        'open': 'Aberto',
        'in-progress': 'Em Andamento'
    };
    return statusMap[status] || status;
}

function getPriorityText(priority) {
    const priorityMap = {
        'high': 'Alta',
        'medium': 'Média'
    };
    return priorityMap[priority] || priority;
}

function saveSystemSettings() {
    showNotification('Salvando configurações do sistema...', 'info');
    setTimeout(() => {
        showNotification('Configurações salvas com sucesso!', 'success');
    }, 1000);
}