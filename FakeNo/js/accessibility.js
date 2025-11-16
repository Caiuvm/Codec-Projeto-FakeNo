// Verifica se o script está carregando
console.log('✅ accessibility.js carregado');

// Função principal quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM carregado - inicializando acessibilidade');
    
    // Inicializa os controles de acessibilidade
    initAccessibility();
});

function initAccessibility() {
    console.log('🎯 Inicializando controles de acessibilidade');
    
    // Carrega configurações salvas
    loadSettings();
    
    // Configura os eventos dos botões
    setupEventListeners();
}

function loadSettings() {
    console.log('📁 Carregando configurações salvas');
    
    // Tamanho da fonte
    const fontSize = localStorage.getItem('fontSize');
    if (fontSize) {
        applyFontSize(fontSize); // Esta função estava faltando!
        updateFontSizeButtons(fontSize);
    }
    
    // Modo noturno
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-mode');
        document.getElementById('dark-mode-toggle').classList.add('active');
    }
    
    // Alto contraste
    if (localStorage.getItem('highContrast') === 'true') {
        document.body.classList.add('high-contrast');
        document.getElementById('high-contrast-toggle').classList.add('active');
    }
}

// FUNÇÃO QUE ESTAVA FALTANDO - ADICIONE ESTA
function applyFontSize(size) {
    console.log('🎯 Aplicando tamanho de fonte:', size);
    
    // Remove todas as classes de tamanho
    document.body.classList.remove('font-small', 'font-large', 'font-xlarge');
    
    // Aplica o novo tamanho se não for normal
    if (size !== 'normal') {
        document.body.classList.add('font-' + size);
    }
    
    console.log('✅ Tamanho de fonte aplicado:', size);
}

function setupEventListeners() {
    console.log('🔗 Configurando event listeners');
    
    // Botões de tamanho de fonte
    document.getElementById('font-decrease').addEventListener('click', function() {
        console.log('🔠 Diminuir fonte clicado');
        changeFontSize('small');
    });
    
    document.getElementById('font-reset').addEventListener('click', function() {
        console.log('🔠 Fonte normal clicado');
        changeFontSize('normal');
    });
    
    document.getElementById('font-increase').addEventListener('click', function() {
        console.log('🔠 Aumentar fonte clicado');
        changeFontSize('large');
    });
    
    // Modo noturno
    document.getElementById('dark-mode-toggle').addEventListener('click', function() {
        console.log('🌙 Modo noturno clicado');
        toggleDarkMode();
    });
    
    // Alto contraste
    document.getElementById('high-contrast-toggle').addEventListener('click', function() {
        console.log('🎨 Alto contraste clicado');
        toggleHighContrast();
    });
    
    // Leitura por voz
    document.getElementById('speech-toggle').addEventListener('click', function() {
        console.log('🔊 Leitura por voz clicado');
        toggleSpeech();
    });
    
    console.log('✅ Event listeners configurados');
}

function changeFontSize(size) {
    console.log('🔄 Mudando fonte para:', size);
    
    // Remove todas as classes de tamanho
    document.body.classList.remove('font-small', 'font-large', 'font-xlarge');
    
    // Aplica o novo tamanho se não for normal
    if (size !== 'normal') {
        document.body.classList.add('font-' + size);
    }
    
    // Salva a preferência
    localStorage.setItem('fontSize', size);
    
    // Atualiza a aparência dos botões
    updateFontSizeButtons(size);
    
    console.log('✅ Fonte alterada para:', size);
}

function updateFontSizeButtons(activeSize) {
    console.log('🔄 Atualizando botões de fonte para:', activeSize);
    
    // Remove active de todos
    const fontButtons = document.querySelectorAll('.font-size-control .accessibility-btn');
    fontButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Adiciona active no botão correspondente
    let activeButtonId = 'font-reset';
    if (activeSize === 'small') activeButtonId = 'font-decrease';
    if (activeSize === 'large') activeButtonId = 'font-increase';
    
    const activeButton = document.getElementById(activeButtonId);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    console.log('✅ Botões atualizados');
}

function toggleDarkMode() {
    console.log('🌙 Alternando modo noturno');
    
    const body = document.body;
    const button = document.getElementById('dark-mode-toggle');
    
    body.classList.toggle('dark-mode');
    const isActive = body.classList.contains('dark-mode');
    
    button.classList.toggle('active', isActive);
    localStorage.setItem('darkMode', isActive);
    
    console.log('✅ Modo noturno:', isActive);
}

function toggleHighContrast() {
    console.log('🎨 Alternando alto contraste');
    
    const body = document.body;
    const button = document.getElementById('high-contrast-toggle');
    
    body.classList.toggle('high-contrast');
    const isActive = body.classList.contains('high-contrast');
    
    button.classList.toggle('active', isActive);
    localStorage.setItem('highContrast', isActive);
    
    console.log('✅ Alto contraste:', isActive);
}

function toggleSpeech() {
    console.log('🔊 Alternando leitura por voz');
    
    if (window.speechSynthesis.speaking) {
        stopSpeech();
    } else {
        startSpeech();
    }
}

function startSpeech() {
    console.log('🎤 Iniciando leitura por voz');
    
    const content = getReadableContent();
    if (!content) {
        alert('Nenhum conteúdo encontrado para leitura.');
        return;
    }
    
    // Para qualquer leitura anterior
    stopSpeech();
    
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.8;
    
    utterance.onstart = function() {
        console.log('🎤 Leitura iniciada');
        document.getElementById('speech-toggle').classList.add('active');
    };
    
    utterance.onend = function() {
        console.log('🎤 Leitura finalizada');
        document.getElementById('speech-toggle').classList.remove('active');
    };
    
    utterance.onerror = function(event) {
        console.error('❌ Erro na leitura:', event);
        document.getElementById('speech-toggle').classList.remove('active');
        alert('Erro na leitura por voz. Verifique se seu navegador suporta esta funcionalidade.');
    };
    
    window.speechSynthesis.speak(utterance);
}

function stopSpeech() {
    console.log('⏹️ Parando leitura por voz');
    
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
    }
    document.getElementById('speech-toggle').classList.remove('active');
}

function getReadableContent() {
    console.log('📖 Obtendo conteúdo para leitura');
    
    let content = '';
    
    // Pega o conteúdo principal da página
    const mainContent = document.querySelector('main');
    if (mainContent) {
        // Remove elementos que não devem ser lidos
        const clone = mainContent.cloneNode(true);
        const elementsToRemove = clone.querySelectorAll('script, style, nav, footer, .sr-only, .accessibility-controls');
        elementsToRemove.forEach(el => el.remove());
        
        content = clone.textContent || '';
    }
    
    // Se não encontrou conteúdo, usa um fallback
    if (!content.trim()) {
        content = 'Bem-vindo ao FakeNo. Esta é uma ferramenta para verificar a veracidade de notícias. Cole o link de uma notícia ou faça upload de uma imagem para análise.';
    }
    
    console.log('📖 Conteúdo para leitura:', content.substring(0, 100) + '...');
    return content.trim().replace(/\s+/g, ' ');
}

// Adiciona um fallback caso algo dê errado
window.addEventListener('error', function(e) {
    console.error('❌ Erro global:', e.error);
});

console.log('✅ accessibility.js totalmente carregado');