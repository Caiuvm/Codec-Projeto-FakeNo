// Autenticação e gerenciamento de usuários - COM 2FA
console.log('=== AUTH.JS CARREGADO ===');

// 🔥 DESATIVAR REDIRECIONAMENTO AUTOMÁTICO INICIAL
let isInitialLoad = true;
let resendTimer = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('=== INICIANDO SISTEMA DE AUTENTICAÇÃO ===');
    console.log('Página atual:', window.location.pathname);
    
    // 🔥 SÓ VERIFICAR AUTENTICAÇÃO EM PÁGINAS PROTEGIDAS
    if (isProtectedPage()) {
        const user = checkAuthStatus();
        if (!user) {
            console.log('🔒 Página protegida - usuário não logado, redirecionando para login');
            window.location.href = 'login.html';
            return;
        }
        
        // 🔥 VERIFICAR SE É ADMIN EM PÁGINAS ADMIN
        if (isAdminPage() && !user.isAdmin) {
            console.log('🚫 Acesso negado - usuário não é admin');
            showNotification('Acesso negado. Área restrita para administradores.', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }
    }
    
    // Configurar formulário de login se existir
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        setupLoginForm();
    }

    // Configurar 2FA se existir
    setup2FA();

    // Configurar logout se existir
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
        });
    }

    // Atualizar navegação baseado no usuário
    updateNavigation();
    
    isInitialLoad = false;
});

// 🔥 CONFIGURAR SISTEMA 2FA
function setup2FA() {
    const twofaModal = document.getElementById('twofa-modal');
    const twofaDigits = document.querySelectorAll('.twofa-digit');
    const verifyTwofa = document.getElementById('verify-twofa');
    const cancelTwofa = document.getElementById('cancel-twofa');
    const resendCode = document.getElementById('resend-code');
    
    if (!twofaModal) return;

    // Navegação entre campos do código 2FA
    twofaDigits.forEach((digit, index) => {
        digit.addEventListener('input', function(e) {
            const value = e.target.value;
            
            // Só permitir números
            if (!/^\d*$/.test(value)) {
                this.value = '';
                return;
            }
            
            // Mover para o próximo campo se um dígito foi inserido
            if (value && index < twofaDigits.length - 1) {
                twofaDigits[index + 1].focus();
            }
            
            // Verificar se todos os campos estão preenchidos
            checkTwofaCode();
        });
        
        digit.addEventListener('keydown', function(e) {
            // Voltar para o campo anterior ao pressionar Backspace
            if (e.key === 'Backspace' && !this.value && index > 0) {
                twofaDigits[index - 1].focus();
            }
            
            // Navegar com setas
            if (e.key === 'ArrowLeft' && index > 0) {
                twofaDigits[index - 1].focus();
            }
            if (e.key === 'ArrowRight' && index < twofaDigits.length - 1) {
                twofaDigits[index + 1].focus();
            }
        });
    });
    
    // Verificar código 2FA
    if (verifyTwofa) {
        verifyTwofa.addEventListener('click', function() {
            const code = Array.from(twofaDigits).map(d => d.value).join('');
            const rememberDevice = document.getElementById('remember-device')?.checked || false;
            
            if (code.length !== 6) {
                showNotification('Por favor, insira o código completo de 6 dígitos.', 'error');
                return;
            }
            
            verifyTwofaCode(code, rememberDevice);
        });
    }
    
    // Cancelar 2FA
    if (cancelTwofa) {
        cancelTwofa.addEventListener('click', function() {
            closeTwofaModal();
        });
    }
    
    // Reenviar código
    if (resendCode) {
        resendCode.addEventListener('click', function() {
            if (!this.disabled) {
                resendTwofaCode();
            }
        });
    }
    
    // Fechar modal ao clicar fora
    twofaModal.addEventListener('click', function(e) {
        if (e.target === twofaModal) {
            closeTwofaModal();
        }
    });
}

// 🔥 FUNÇÃO PARA IDENTIFICAR PÁGINAS PROTEGIDAS
function isProtectedPage() {
    const currentPage = window.location.pathname;
    const protectedPages = [
        'index.html',
        'history.html', 
        'settings.html',
        'profile.html',
        'admin.html'
    ];
    
    return protectedPages.some(page => currentPage.includes(page));
}

// 🔥 FUNÇÃO PARA IDENTIFICAR PÁGINAS ADMIN
function isAdminPage() {
    return window.location.pathname.includes('admin.html');
}

// Setup do formulário de login
function setupLoginForm() {
    const loginForm = document.getElementById('login-form');
    const passwordToggle = document.getElementById('password-toggle');
    
    // Toggle de visibilidade da senha
    if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
            const passwordInput = document.getElementById('password');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            const icon = this.querySelector('svg');
            if (type === 'text') {
                icon.innerHTML = '<path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z" fill="currentColor"/>';
            } else {
                icon.innerHTML = '<path d="M12 4C7 4 2.73 7.11 1 11.5C2.73 15.89 7 19 12 19C17 19 21.27 15.89 23 11.5C21.27 7.11 17 4 12 4ZM12 16.5C9.24 16.5 7 14.26 7 11.5C7 8.74 9.24 6.5 12 6.5C14.76 6.5 17 8.74 17 11.5C17 14.26 14.76 16.5 12 16.5ZM12 8.5C10.34 8.5 9 9.84 9 11.5C9 13.16 10.34 14.5 12 14.5C13.66 14.5 15 13.16 15 11.5C15 9.84 13.66 8.5 12 8.5Z" fill="currentColor"/>';
            }
        });
    }

    // Login form submission
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember-me').checked;
        
        if (!isValidEmail(email)) {
            showNotification('Por favor, insira um e-mail válido.', 'error');
            return;
        }
        
        if (password.length < 8) {
            showNotification('A senha deve ter pelo menos 8 caracteres.', 'error');
            return;
        }
        
        authenticateUser(email, password, rememberMe);
    });
}

// Função de autenticação
function authenticateUser(email, password, rememberMe) {
    console.log('=== AUTENTICANDO USUÁRIO ===');
    showNotification('Verificando credenciais...', 'info');

    setTimeout(() => {
        const isAdmin = email.toLowerCase().includes('admin') || 
                       email === 'admin@fakeno.com' || 
                       email === 'administrador@fakeno.com';
        
        const mockUser = {
            id: generateId(),
            email: email,
            name: email.split('@')[0],
            twofaEnabled: true, // 🔥 2FA SEMPRE HABILITADO PARA DEMONSTRAÇÃO
            isAdmin: isAdmin,
            preferences: {}
        };

        console.log('Usuário criado:', mockUser);

        // Salvar usuário temporariamente
        if (rememberMe) {
            localStorage.setItem('fakeno_temp_user', JSON.stringify(mockUser));
        } else {
            sessionStorage.setItem('fakeno_temp_user', JSON.stringify(mockUser));
        }

        // 🔥 VERIFICAR SE 2FA ESTÁ HABILITADO
        if (mockUser.twofaEnabled) {
            showTwofaModal();
        } else {
            // Se 2FA não estiver habilitado, fazer login diretamente
            finalizeLogin(mockUser, rememberMe);
        }
    }, 1000);
}

// 🔥 MOSTRAR MODAL 2FA
function showTwofaModal() {
    const twofaModal = document.getElementById('twofa-modal');
    if (!twofaModal) return;
    
    twofaModal.classList.add('active');
    
    // Focar no primeiro campo
    const firstDigit = document.querySelector('.twofa-digit[data-index="0"]');
    if (firstDigit) firstDigit.focus();
    
    // Iniciar contador para reenvio
    startResendTimer();
    
    // Simular envio de SMS
    showNotification('📱 Código de verificação enviado para seu telefone', 'info');
}

// 🔥 INICIAR CONTADOR PARA REENVIO
function startResendTimer() {
    const resendBtn = document.getElementById('resend-code');
    if (!resendBtn) return;
    
    let timeLeft = 60;
    
    resendBtn.disabled = true;
    resendBtn.textContent = `Reenviar código (${timeLeft}s)`;
    
    // Limpar timer anterior se existir
    if (resendTimer) {
        clearInterval(resendTimer);
    }
    
    resendTimer = setInterval(() => {
        timeLeft--;
        resendBtn.textContent = `Reenviar código (${timeLeft}s)`;
        
        if (timeLeft <= 0) {
            clearInterval(resendTimer);
            resendBtn.disabled = false;
            resendBtn.textContent = 'Reenviar código';
        }
    }, 1000);
}

// 🔥 VERIFICAR CÓDIGO 2FA
function checkTwofaCode() {
    const digits = document.querySelectorAll('.twofa-digit');
    const code = Array.from(digits).map(d => d.value).join('');
    const verifyBtn = document.getElementById('verify-twofa');
    
    if (verifyBtn) {
        verifyBtn.disabled = code.length !== 6;
    }
}

// 🔥 VERIFICAR CÓDIGO 2FA
function verifyTwofaCode(code, rememberDevice) {
    showNotification('Verificando código...', 'info');
    
    setTimeout(() => {
        // 🔥 CÓDIGOS DE TESTE PARA DEMONSTRAÇÃO
        const validCodes = ['123456', '000000', '111111', '999999'];
        
        if (validCodes.includes(code)) {
            showNotification('Código verificado com sucesso!', 'success');
            
            // Obter usuário temporário
            const tempUser = JSON.parse(localStorage.getItem('fakeno_temp_user') || sessionStorage.getItem('fakeno_temp_user') || '{}');
            
            if (rememberDevice) {
                tempUser.rememberDevice = true;
                tempUser.deviceRememberedUntil = Date.now() + (30 * 24 * 60 * 60 * 1000); // 30 dias
            }
            
            // Finalizar login
            finalizeLogin(tempUser, !!localStorage.getItem('fakeno_temp_user'));
            
        } else {
            showNotification('Código inválido. Tente novamente.', 'error');
            resetTwofaForm();
        }
    }, 1000);
}

// 🔥 REENVIAR CÓDIGO 2FA
function resendTwofaCode() {
    showNotification('📱 Novo código enviado para seu telefone', 'info');
    resetTwofaForm();
    startResendTimer();
}

// 🔥 RESETAR FORMULÁRIO 2FA
function resetTwofaForm() {
    const digits = document.querySelectorAll('.twofa-digit');
    digits.forEach(digit => {
        digit.value = '';
    });
    
    const firstDigit = document.querySelector('.twofa-digit[data-index="0"]');
    if (firstDigit) firstDigit.focus();
    
    const verifyBtn = document.getElementById('verify-twofa');
    if (verifyBtn) verifyBtn.disabled = true;
}

// 🔥 FECHAR MODAL 2FA
function closeTwofaModal() {
    const twofaModal = document.getElementById('twofa-modal');
    if (twofaModal) {
        twofaModal.classList.remove('active');
    }
    
    // Limpar timer
    if (resendTimer) {
        clearInterval(resendTimer);
        resendTimer = null;
    }
    
    // Limpar usuário temporário
    localStorage.removeItem('fakeno_temp_user');
    sessionStorage.removeItem('fakeno_temp_user');
    
    resetTwofaForm();
}

// 🔥 FINALIZAR LOGIN
function finalizeLogin(user, rememberMe) {
    console.log('=== FINALIZANDO LOGIN ===');
    
    // Limpar usuário temporário
    localStorage.removeItem('fakeno_temp_user');
    sessionStorage.removeItem('fakeno_temp_user');
    
    // Salvar usuário definitivo
    if (rememberMe) {
        localStorage.setItem('fakeno_user', JSON.stringify(user));
    } else {
        sessionStorage.setItem('fakeno_user', JSON.stringify(user));
    }
    
    // Fechar modal 2FA
    closeTwofaModal();
    
    showNotification('Login realizado com sucesso!', 'success');
    
    // Redirecionar após login
    setTimeout(() => {
        if (user.isAdmin) {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'index.html';
        }
    }, 1500);
}

// 🔥 ATUALIZAR NAVEGAÇÃO BASEADO NO USUÁRIO
function updateNavigation() {
    const user = checkAuthStatus();
    if (!user) return;
    
    console.log('Atualizando navegação para:', user.isAdmin ? 'ADMIN' : 'USUÁRIO');
    
    // Atualizar avatar
    updateUserAvatar();
    
    // Para admins, modificar links específicos
    if (user.isAdmin) {
        updateAdminNavigation();
    }
}

function updateAdminNavigation() {
    // Modificar link do histórico para admin
    const historyLinks = document.querySelectorAll('a[href="history.html"]');
    historyLinks.forEach(link => {
        link.setAttribute('href', 'admin.html');
        link.setAttribute('onclick', "switchToAdminTab('analysis')");
        link.textContent = 'Análises IA';
    });
    
    // Adicionar link para painel admin se não existir
    const navList = document.querySelector('.nav-list');
    if (navList && !document.querySelector('a[href="admin.html"]')) {
        const adminLink = document.createElement('li');
        adminLink.innerHTML = '<a href="admin.html" class="nav-link">Painel Admin</a>';
        navList.appendChild(adminLink);
    }
}

// 🔥 FUNÇÃO GLOBAL PARA MUDAR ABA NO ADMIN
window.switchToAdminTab = function(tabName) {
    if (window.location.pathname.includes('admin.html')) {
        // Se já está no admin, mudar para a aba
        const tabBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
        if (tabBtn) {
            tabBtn.click();
        }
        return false; // Prevenir comportamento padrão do link
    } else {
        // Se não está no admin, redirecionar
        localStorage.setItem('admin_target_tab', tabName);
        window.location.href = 'admin.html';
        return false; // Prevenir comportamento padrão do link
    }
}

// Verificar autenticação
function checkAuthStatus() {
    try {
        let user = localStorage.getItem('fakeno_user');
        if (!user) {
            user = sessionStorage.getItem('fakeno_user');
        }

        if (!user) {
            return null;
        }

        return JSON.parse(user);
    } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        return null;
    }
}

// Verificar se é admin (para páginas admin)
function checkAdminStatus() {
    const user = checkAuthStatus();
    
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    
    if (!user.isAdmin) {
        showNotification('Acesso negado. Área restrita para administradores.', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return false;
    }
    
    return true;
}

function logoutUser() {
    console.log('=== FAZENDO LOGOUT ===');
    localStorage.removeItem('fakeno_user');
    sessionStorage.removeItem('fakeno_user');
    localStorage.removeItem('fakeno_history');
    localStorage.removeItem('admin_target_tab');
    localStorage.removeItem('fakeno_temp_user'); // 🔥 Limpar usuário temporário também
    sessionStorage.removeItem('fakeno_temp_user');
    window.location.href = 'login.html';
}

function updateUserAvatar() {
    const user = checkAuthStatus();
    const avatarElement = document.getElementById('user-avatar');
    
    if (user && avatarElement) {
        const displayName = user.name || user.email.split('@')[0];
        avatarElement.textContent = displayName.charAt(0).toUpperCase();
        
        if (user.isAdmin) {
            avatarElement.classList.add('admin-badge');
        } else {
            avatarElement.classList.remove('admin-badge');
        }
    }
}