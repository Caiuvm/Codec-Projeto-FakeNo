// Main JavaScript para funcionalidades da página inicial - URLs E IMAGENS
console.log('=== MAIN.JS CARREGADO ===');

document.addEventListener('DOMContentLoaded', function() {
    // Elementos DOM
    const urlInput = document.getElementById('url-input');
    const analyzeBtn = document.getElementById('analyze-btn');
    const uploadArea = document.getElementById('upload-area');
    const imageUpload = document.getElementById('image-upload');
    const resultsSection = document.getElementById('results-section');
    const loadingAnimation = document.getElementById('loading-animation');
    const resultCard = document.getElementById('result-card');
    const resultLabel = document.getElementById('result-label');
    const scoreValue = document.getElementById('score-value');
    const explanationText = document.getElementById('explanation-text');
    const sourcesList = document.getElementById('sources-list');
    const saveBtn = document.getElementById('save-btn');
    const shareBtn = document.getElementById('share-btn');
    const reportBtn = document.getElementById('report-btn');
    const reportModal = document.getElementById('report-modal');
    const cancelReport = document.getElementById('cancel-report');
    const submitReport = document.getElementById('submit-report');
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('.nav');
    const dropdowns = document.querySelectorAll('.dropdown, .profile-dropdown');
    
    // Verificar se o usuário está logado
    checkAuthStatus();
    
    // Event Listeners
    analyzeBtn.addEventListener('click', analyzeContent);
    urlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            analyzeContent();
        }
    });
    
    uploadArea.addEventListener('click', function() {
        imageUpload.click();
    });
    
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = 'var(--primary-color)';
        this.style.backgroundColor = 'var(--gray-light)';
    });
    
    uploadArea.addEventListener('dragleave', function() {
        this.style.borderColor = 'var(--border-color)';
        this.style.backgroundColor = 'transparent';
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = 'var(--border-color)';
        this.style.backgroundColor = 'transparent';
        
        if (e.dataTransfer.files.length) {
            handleImageUpload(e.dataTransfer.files[0]);
        }
    });
    
    imageUpload.addEventListener('change', function() {
        if (this.files.length) {
            handleImageUpload(this.files[0]);
        }
    });
    
    saveBtn.addEventListener('click', saveAnalysis);
    shareBtn.addEventListener('click', shareResult);
    reportBtn.addEventListener('click', openReportModal);
    cancelReport.addEventListener('click', closeReportModal);
    submitReport.addEventListener('click', submitReportForm);
    
    // Menu mobile
    hamburger.addEventListener('click', function() {
        this.classList.toggle('active');
        nav.classList.toggle('active');
    });
    
    // Dropdowns mobile
    dropdowns.forEach(dropdown => {
        const link = dropdown.querySelector('a');
        link.addEventListener('click', function(e) {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                dropdown.classList.toggle('active');
            }
        });
    });
    
    // Fechar menu ao clicar fora
    document.addEventListener('click', function(e) {
        if (!nav.contains(e.target) && !hamburger.contains(e.target)) {
            hamburger.classList.remove('active');
            nav.classList.remove('active');
        }
    });
    
    // 🔥 SIMULAÇÕES ALEATÓRIAS - BANCO DE DADOS DE RESULTADOS PARA URLs
    const analysisTemplates = {
        true: [
            {
                score: () => Math.floor(Math.random() * 15) + 85, // 85-99%
                explanation: "Esta notícia foi verificada como verdadeira com base em múltiplas fontes confiáveis e evidências consistentes. A informação está alinhada com fatos verificados por agências de checagem.",
                sources: [
                    { name: 'Agência Lupa', url: 'https://piaui.folha.uol.com.br/lupa/' },
                    { name: 'Aos Fatos', url: 'https://www.aosfatos.org/' },
                    { name: 'Fato ou Fake', url: 'https://g1.globo.com/fato-ou-fake/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 10) + 90, // 90-99%
                explanation: "A análise confirmou a veracidade da informação através de fontes oficiais e dados concretos. O conteúdo está correto e bem fundamentado.",
                sources: [
                    { name: 'Reuters Fact Check', url: 'https://www.reuters.com/fact-check/' },
                    { name: 'AFP Factuel', url: 'https://factuel.afp.com/' }
                ]
            }
        ],
        doubtful: [
            {
                score: () => Math.floor(Math.random() * 30) + 40, // 40-69%
                explanation: "Há elementos que levantam dúvidas sobre esta notícia. Algumas informações carecem de fontes confiáveis ou contêm exageros. Recomenda-se verificar em fontes adicionais.",
                sources: [
                    { name: 'Agência Lupa', url: 'https://piaui.folha.uol.com.br/lupa/' },
                    { name: 'Boatos.org', url: 'https://www.boatos.org/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 25) + 35, // 35-59%
                explanation: "A notícia apresenta informações parcialmente verdadeiras, mas com distorções ou contexto incompleto. É necessário cautela ao compartilhar.",
                sources: [
                    { name: 'Aos Fatos', url: 'https://www.aosfatos.org/' },
                    { name: 'Fato ou Fake', url: 'https://g1.globo.com/fato-ou-fake/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 20) + 50, // 50-69%
                explanation: "Conteúdo com mistura de informações verdadeiras e enganosas. Alguns aspectos são factualmente corretos, mas outros carecem de comprovação.",
                sources: [
                    { name: 'Projeto Comprova', url: 'https://projetocomprova.com.br/' },
                    { name: 'Agência Pública', url: 'https://apublica.org/' }
                ]
            }
        ],
        false: [
            {
                score: () => Math.floor(Math.random() * 15) + 5, // 5-19%
                explanation: "Esta notícia contém informações falsas ou enganosas, com inconsistências factuais identificadas. Foi desmentida por verificadores de fatos.",
                sources: [
                    { name: 'Agência Lupa', url: 'https://piaui.folha.uol.com.br/lupa/' },
                    { name: 'Boatos.org', url: 'https://www.boatos.org/' },
                    { name: 'E-Farsas', url: 'https://www.e-farsas.com/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 10), // 0-9%
                explanation: "Informação completamente falsa, criada para enganar os leitores. Não há evidências que sustentem as alegações apresentadas.",
                sources: [
                    { name: 'Aos Fatos', url: 'https://www.aosfatos.org/' },
                    { name: 'Fato ou Fake', url: 'https://g1.globo.com/fato-ou-fake/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 8) + 2, // 2-9%
                explanation: "Conteúdo manipulado ou tirado de contexto para criar uma narrativa enganosa. As informações originais foram distorcidas.",
                sources: [
                    { name: 'Projeto Comprova', url: 'https://projetocomprova.com.br/' },
                    { name: 'AFP Factuel', url: 'https://factuel.afp.com/' }
                ]
            }
        ]
    };

    // 🔥 SIMULAÇÕES ALEATÓRIAS - BANCO DE DADOS DE RESULTADOS PARA IMAGENS
    const imageAnalysisTemplates = {
        true: [
            {
                score: () => Math.floor(Math.random() * 15) + 85, // 85-99%
                explanation: "A imagem foi verificada como autêntica. Não foram encontradas evidências de manipulação digital ou alterações significativas. A cena representa eventos reais.",
                sources: [
                    { name: 'Google Reverse Image Search', url: 'https://images.google.com/' },
                    { name: 'TinEye', url: 'https://tineye.com/' },
                    { name: 'FotoForensics', url: 'https://fotoforensics.com/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 10) + 90, // 90-99%
                explanation: "Análise de metadados confirmou a autenticidade da imagem. As informações EXIF são consistentes e não indicam manipulação. Localização e data conferem.",
                sources: [
                    { name: 'Jeffrey\'s Image Metadata', url: 'http://exif.regex.info/' },
                    { name: 'Metapicz', url: 'https://metapicz.com/' }
                ]
            }
        ],
        doubtful: [
            {
                score: () => Math.floor(Math.random() * 30) + 40, // 40-69%
                explanation: "A imagem apresenta elementos suspeitos. Possíveis sinais de edição foram detectados, mas não é possível confirmar manipulação intencional. Contexto necessário.",
                sources: [
                    { name: 'Google Reverse Image Search', url: 'https://images.google.com/' },
                    { name: 'FotoForensics', url: 'https://fotoforensics.com/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 25) + 35, // 35-59%
                explanation: "Imagem possivelmente tirada de contexto. A cena pode ser real, mas a legenda ou descrição não correspondem ao conteúdo visual original.",
                sources: [
                    { name: 'TinEye', url: 'https://tineye.com/' },
                    { name: 'Bellingcat OSINT', url: 'https://www.bellingcat.com/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 20) + 50, // 50-69%
                explanation: "Análise detectou compressão excessiva e possíveis artefatos de edição. Recomenda-se verificar a fonte original e contexto de publicação.",
                sources: [
                    { name: 'FotoForensics', url: 'https://fotoforensics.com/' },
                    { name: 'Forensically', url: 'https://29a.ch/photo-forensics/' }
                ]
            }
        ],
        false: [
            {
                score: () => Math.floor(Math.random() * 15) + 5, // 5-19%
                explanation: "Imagem claramente manipulada. Foram detectados múltiplos indícios de edição digital, incluindo inconsistências de iluminação e clones.",
                sources: [
                    { name: 'FotoForensics', url: 'https://fotoforensics.com/' },
                    { name: 'Forensically', url: 'https://29a.ch/photo-forensics/' },
                    { name: 'Ghiro', url: 'https://www.getghiro.org/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 10), // 0-9%
                explanation: "Montagem digital evidente. A imagem é composta por elementos de diferentes origens, com sobreposições e bordas irregulares claramente visíveis.",
                sources: [
                    { name: 'Google Reverse Image Search', url: 'https://images.google.com/' },
                    { name: 'TinEye', url: 'https://tineye.com/' }
                ]
            },
            {
                score: () => Math.floor(Math.random() * 8) + 2, // 2-9%
                explanation: "Deepfake ou IA generativa detectada. Padrões característicos de inteligência artificial foram identificados na textura e nos elementos visuais.",
                sources: [
                    { name: 'AI or Not', url: 'https://ai-or-not.com/' },
                    { name: 'Hive Moderation', url: 'https://hivemoderation.com/ai-detection' }
                ]
            }
        ]
    };

    // 🔥 PADRÕES DE URL PARA SIMULAÇÕES ESPECÍFICAS
    const urlPatterns = {
        // URLs que sempre retornam "Falsa"
        false: [
            'fakenews', 'boato', 'hoax', 'mentira', 'fake', 'noticiafalsa', 'clickbait',
            'falsanoticia', 'engano', 'fraude', 'invencao', 'mentirosa'
        ],
        // URLs que sempre retornam "Verdadeira" 
        true: [
            'g1.globo.com', 'folha.com.br', 'estadao.com.br', 'bbc.com', 'reuters.com',
            'apnews.com', 'gov.br', 'uol.com.br', 'terra.com.br', 'r7.com', 'cnn.com'
        ],
        // URLs que sempre retornam "Duvidosa"
        doubtful: [
            'blogspot', 'wordpress', 'medium.com', 'substack', 'whatsapp', 'telegram',
            'facebook.com/', 'twitter.com/', 'instagram.com/', 'tiktok.com/'
        ]
    };

    // 🔥 TIPOS DE IMAGEM PARA SIMULAÇÃO ESPECÍFICA
    const imageTypes = {
        // Nomes de arquivo que sugerem conteúdo falso
        false: [
            'fake', 'falso', 'mentira', 'boato', 'montagem', 'editado', 'photoshop',
            'deepfake', 'ia_gerado', 'alterado', 'manipulado', 'falsificado', 'clone'
        ],
        // Nomes de arquivo que sugerem conteúdo verdadeiro
        true: [
            'original', 'oficial', 'verdadeiro', 'real', 'autentico', 'documento',
            'prova', 'evidencia', 'foto_real', 'genuino', 'legitimo'
        ],
        // Nomes de arquivo que sugerem conteúdo duvidoso
        doubtful: [
            'suspeito', 'duvidoso', 'questionavel', 'possivel', 'talvez', 'incerto',
            'contexto', 'sem_fonte', 'desconhecido', 'ambíguo', 'indefinido'
        ]
    };
    
    // Funções
    
    function checkAuthStatus() {
        const isLoggedIn = localStorage.getItem('fakeno_user') !== null || sessionStorage.getItem('fakeno_user') !== null;
        if (!isLoggedIn) {
            // Redirecionar para login se não estiver autenticado
            window.location.href = 'login.html';
        }
    }
    
    function analyzeContent() {
        const url = urlInput.value.trim();
        const context = document.getElementById('context-input').value.trim();
        const imageFile = imageUpload.files[0];
        
        // Validação básica
        if (!url && !imageFile) {
            showNotification('Por favor, insira um URL ou faça upload de uma imagem.', 'error');
            return;
        }
        
        // Mostrar seção de resultados e animação de loading
        resultsSection.style.display = 'block';
        loadingAnimation.style.display = 'block';
        resultCard.style.display = 'none';
        
        // Limpar análise técnica anterior se existir
        const existingAnalysis = resultCard.querySelector('.image-analysis-info');
        if (existingAnalysis) {
            existingAnalysis.remove();
        }
        
        // Simular análise por 3 segundos (conforme solicitado)
        setTimeout(() => {
            // Gerar resultado aleatório baseado no tipo de entrada
            let mockResult;
            if (imageFile) {
                mockResult = generateImageMockResult(imageFile, context);
            } else {
                mockResult = generateMockResult(url, context);
            }
            
            // Exibir resultado
            displayResult(mockResult);
            
            // Esconder loading e mostrar resultado
            loadingAnimation.style.display = 'none';
            resultCard.style.display = 'block';
            
        }, 3000);
    }
    
    function generateMockResult(url, context) {
        // 🔥 DETERMINAR TIPO BASEADO NO CONTEÚDO DA URL
        let resultType = getResultTypeFromContent(url, context);
        
        // 🔥 SELECIONAR TEMPLATE ALEATÓRIO DO TIPO
        const templates = analysisTemplates[resultType];
        const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
        
        // 🔥 GERAR RESULTADO
        return {
            label: resultType,
            score: randomTemplate.score(),
            explanation: randomTemplate.explanation,
            sources: getRandomSources(randomTemplate.sources),
            inputType: 'url',
            inputValue: url,
            context: context
        };
    }

    // 🔥 FUNÇÃO PARA GERAR RESULTADO PARA IMAGEM
    function generateImageMockResult(imageFile, context) {
        // 🔥 DETERMINAR TIPO BASEADO NO NOME DO ARQUIVO E CONTEXTO
        let resultType = getImageResultType(imageFile, context);
        
        // 🔥 SELECIONAR TEMPLATE ALEATÓRIO DO TIPO PARA IMAGENS
        const templates = imageAnalysisTemplates[resultType];
        const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
        
        // 🔥 DETECTAR POSSÍVEIS MANIPULAÇÕES BASEADO NO TIPO
        const manipulations = detectImageManipulations(resultType);
        
        // 🔥 GERAR RESULTADO PARA IMAGEM
        return {
            label: resultType,
            score: randomTemplate.score(),
            explanation: randomTemplate.explanation + (manipulations ? ' ' + manipulations : ''),
            sources: getRandomSources(randomTemplate.sources),
            inputType: 'image',
            inputValue: imageFile.name,
            context: context,
            imageAnalysis: {
                format: imageFile.type,
                size: (imageFile.size / 1024 / 1024).toFixed(2) + ' MB',
                dimensions: getRandomDimensions(),
                manipulations: manipulations
            }
        };
    }
    
    function getResultTypeFromContent(url, context) {
        const urlLower = url.toLowerCase();
        const contextLower = context.toLowerCase();
        
        // 🔥 VERIFICAR PADRÕES ESPECÍFICOS NA URL
        for (const pattern of urlPatterns.false) {
            if (urlLower.includes(pattern)) {
                return 'false';
            }
        }
        
        for (const pattern of urlPatterns.true) {
            if (urlLower.includes(pattern)) {
                return 'true';
            }
        }
        
        for (const pattern of urlPatterns.doubtful) {
            if (urlLower.includes(pattern)) {
                return 'doubtful';
            }
        }
        
        // 🔥 VERIFICAR PALAVRAS-CHAVE NO CONTEXTO
        const falseKeywords = ['fake', 'mentira', 'falso', 'boato', 'engano', 'fraude', 'invenção'];
        const trueKeywords = ['verdade', 'factual', 'comprovado', 'oficial', 'confiável', 'autêntico'];
        const doubtfulKeywords = ['talvez', 'possível', 'suspeito', 'dúvida', 'questionável', 'incerto'];
        
        for (const keyword of falseKeywords) {
            if (contextLower.includes(keyword)) {
                return 'false';
            }
        }
        
        for (const keyword of trueKeywords) {
            if (contextLower.includes(keyword)) {
                return 'true';
            }
        }
        
        for (const keyword of doubtfulKeywords) {
            if (contextLower.includes(keyword)) {
                return 'doubtful';
            }
        }
        
        // 🔥 SE NÃO HOUVER PADRÕES, GERAR ALEATORIAMENTE COM PESOS
        const random = Math.random();
        if (random < 0.4) { // 40% de chance de ser falsa
            return 'false';
        } else if (random < 0.7) { // 30% de chance de ser duvidosa
            return 'doubtful';
        } else { // 30% de chance de ser verdadeira
            return 'true';
        }
    }

    // 🔥 FUNÇÃO PARA DETERMINAR TIPO DE RESULTADO PARA IMAGEM
    function getImageResultType(imageFile, context) {
        const fileName = imageFile.name.toLowerCase();
        const contextLower = context.toLowerCase();
        
        // 🔥 VERIFICAR PADRÕES NO NOME DO ARQUIVO
        for (const pattern of imageTypes.false) {
            if (fileName.includes(pattern)) {
                return 'false';
            }
        }
        
        for (const pattern of imageTypes.true) {
            if (fileName.includes(pattern)) {
                return 'true';
            }
        }
        
        for (const pattern of imageTypes.doubtful) {
            if (fileName.includes(pattern)) {
                return 'doubtful';
            }
        }
        
        // 🔥 VERIFICAR PALAVRAS-CHAVE NO CONTEXTO
        const falseKeywords = ['fake', 'mentira', 'falso', 'boato', 'photoshop', 'editado', 'montagem', 'deepfake'];
        const trueKeywords = ['verdade', 'original', 'real', 'autêntico', 'oficial', 'genuíno'];
        const doubtfulKeywords = ['suspeito', 'dúvida', 'talvez', 'possível', 'contexto', 'incerto'];
        
        for (const keyword of falseKeywords) {
            if (contextLower.includes(keyword)) {
                return 'false';
            }
        }
        
        for (const keyword of trueKeywords) {
            if (contextLower.includes(keyword)) {
                return 'true';
            }
        }
        
        for (const keyword of doubtfulKeywords) {
            if (contextLower.includes(keyword)) {
                return 'doubtful';
            }
        }
        
        // 🔥 SE NÃO HOUVER PADRÕES, GERAR ALEATORIAMENTE COM PESOS
        const random = Math.random();
        if (random < 0.35) { // 35% de chance de ser falsa
            return 'false';
        } else if (random < 0.65) { // 30% de chance de ser duvidosa
            return 'doubtful';
        } else { // 35% de chance de ser verdadeira
            return 'true';
        }
    }

    // 🔥 FUNÇÃO PARA DETECTAR MANIPULAÇÕES ESPECÍFICAS
    function detectImageManipulations(resultType) {
        const manipulations = {
            false: [
                "Inconsistências de sombra detectadas.",
                "Padrões de clone stamp identificados.",
                "Bordas artificiais encontradas em elementos sobrepostos.",
                "Anomalias de compressão sugerem edição múltipla.",
                "Metadados inconsistentes com o conteúdo visual.",
                "Assinatura digital de IA generativa detectada."
            ],
            doubtful: [
                "Compressão JPEG excessiva pode ocultar edições.",
                "Metadados parcialmente removidos.",
                "Pequenas inconsistências de iluminação detectadas.",
                "Possível recorte e redimensionamento.",
                "Qualidade reduzida dificulta análise detalhada.",
                "Timestamp EXIF modificado ou ausente."
            ],
            true: [
                "Metadados EXIF intactos e consistentes.",
                "Não foram detectados padrões de edição.",
                "Compressão uniforme em toda a imagem.",
                "Iluminação e perspectiva coerentes.",
                "Assinatura digital válida encontrada.",
                "Geolocalização confere com conteúdo visual."
            ]
        };
        
        const typeManipulations = manipulations[resultType];
        return typeManipulations[Math.floor(Math.random() * typeManipulations.length)];
    }

    // 🔥 FUNÇÃO PARA GERAR DIMENSÕES ALEATÓRIAS
    function getRandomDimensions() {
        const widths = [800, 1024, 1280, 1920, 2048, 2560, 3840];
        const heights = [600, 768, 720, 1080, 1440, 1600, 2160];
        
        const width = widths[Math.floor(Math.random() * widths.length)];
        const height = heights[Math.floor(Math.random() * heights.length)];
        
        return `${width} × ${height} pixels`;
    }
    
    function getRandomSources(allSources) {
        // Selecionar 2-3 fontes aleatórias
        const count = Math.floor(Math.random() * 2) + 2; // 2-3 fontes
        const shuffled = [...allSources].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }
    
    function handleImageUpload(file) {
        // Validar tipo de arquivo
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            showNotification('Formato inválido. Faça upload de JPG, PNG, GIF ou WebP.', 'error');
            return;
        }
        
        // Validar tamanho do arquivo (máx 10MB)
        if (file.size > 10 * 1024 * 1024) {
            showNotification('Arquivo muito grande. Tamanho máximo: 10MB.', 'error');
            return;
        }
        
        // Mostrar preview da imagem
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadArea.innerHTML = `
                <div class="image-preview">
                    <img src="${e.target.result}" alt="Preview" class="preview-image">
                    <button class="remove-image" onclick="removeImagePreview()">×</button>
                    <div class="image-info">
                        <span class="file-name">${file.name}</span>
                        <span class="file-size">${(file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                </div>
                <p>Imagem carregada. Clique em "Analisar" para verificar.</p>
            `;
        };
        reader.readAsDataURL(file);
        
        // Limpar campo de URL
        urlInput.value = '';
        
        // Mostrar mensagem de sucesso
        showNotification('Imagem carregada com sucesso! Clique em "Analisar" para verificar.', 'success');
    }
    
    function displayResult(result) {
        // Atualizar label
        resultLabel.textContent = getLabelText(result.label);
        resultLabel.className = 'result-label ' + result.label;
        
        // Atualizar score com animação
        animateScore(result.score);
        
        // Atualizar explicação
        explanationText.textContent = result.explanation;
        
        // 🔥 ATUALIZAR FONTES COM ÍCONES DIFERENCIADOS
        sourcesList.innerHTML = '';
        result.sources.forEach(source => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = source.url;
            a.target = '_blank';
            
            // Adicionar ícone baseado no tipo de fonte
            const icon = result.inputType === 'image' ? '🖼️' : '🔗';
            a.innerHTML = `${icon} ${source.name}`;
            
            li.appendChild(a);
            sourcesList.appendChild(li);
        });
        
        // 🔥 ADICIONAR INFORMAÇÕES ESPECÍFICAS PARA IMAGENS
        if (result.inputType === 'image' && result.imageAnalysis) {
            const imageInfo = document.createElement('div');
            imageInfo.className = 'image-analysis-info';
            imageInfo.innerHTML = `
                <h4>Análise Técnica da Imagem</h4>
                <div class="tech-details">
                    <div class="tech-item">
                        <strong>Formato:</strong> ${result.imageAnalysis.format}
                    </div>
                    <div class="tech-item">
                        <strong>Tamanho:</strong> ${result.imageAnalysis.size}
                    </div>
                    <div class="tech-item">
                        <strong>Dimensões:</strong> ${result.imageAnalysis.dimensions}
                    </div>
                    ${result.imageAnalysis.manipulations ? `
                    <div class="tech-item warning">
                        <strong>Detecções:</strong> ${result.imageAnalysis.manipulations}
                    </div>
                    ` : ''}
                </div>
            `;
            
            // Inserir antes dos botões de ação
            const resultActions = resultCard.querySelector('.result-actions');
            resultCard.insertBefore(imageInfo, resultActions);
        }
        
        // Salvar dados para possível salvamento
        resultCard.dataset.analysisData = JSON.stringify(result);
    }
    
    function animateScore(finalScore) {
        let currentScore = 0;
        const duration = 1500; // 1.5 segundos
        const increment = finalScore / (duration / 50);
        
        const timer = setInterval(() => {
            currentScore += increment;
            if (currentScore >= finalScore) {
                currentScore = finalScore;
                clearInterval(timer);
            }
            scoreValue.textContent = Math.round(currentScore) + '%';
        }, 50);
    }
    
    function getLabelText(label) {
        switch(label) {
            case 'true': return 'Notícia Verdadeira';
            case 'doubtful': return 'Duvidosa';
            case 'false': return 'Notícia Falsa';
            default: return 'Indeterminado';
        }
    }
    
    function saveAnalysis() {
        const analysisData = JSON.parse(resultCard.dataset.analysisData || '{}');
        
        if (!analysisData.label) {
            showNotification('Nenhuma análise para salvar.', 'error');
            return;
        }
        
        const analysisToSave = {
            id: Date.now(),
            label: analysisData.label,
            score: analysisData.score,
            date: new Date().toISOString(),
            explanation: analysisData.explanation,
            inputType: analysisData.inputType,
            inputValue: analysisData.inputValue,
            context: analysisData.context
        };
        
        // Salvar no localStorage (simulando backend)
        let history = JSON.parse(localStorage.getItem('fakeno_history') || '[]');
        history.unshift(analysisToSave);
        localStorage.setItem('fakeno_history', JSON.stringify(history));
        
        showNotification('Análise salva no histórico com sucesso!', 'success');
    }
    
    function shareResult() {
        const analysisData = JSON.parse(resultCard.dataset.analysisData || '{}');
        const labelText = getLabelText(analysisData.label);
        
        const shareText = `Verifiquei um conteúdo no FakeNo: ${labelText} (${analysisData.score}% de probabilidade). ${analysisData.explanation}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Resultado FakeNo',
                text: shareText,
                url: window.location.href
            });
        } else {
            // Fallback: copiar para área de transferência
            navigator.clipboard.writeText(shareText + ' ' + window.location.href)
                .then(() => {
                    showNotification('Link copiado para a área de transferência!', 'success');
                })
                .catch(() => {
                    // Fallback mais básico
                    const textArea = document.createElement('textarea');
                    textArea.value = shareText + ' ' + window.location.href;
                    document.body.appendChild(textArea);
                    textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                    showNotification('Link copiado para a área de transferência!', 'success');
                });
        }
    }
    
    function openReportModal() {
        reportModal.classList.add('active');
    }
    
    function closeReportModal() {
        reportModal.classList.remove('active');
        document.getElementById('report-text').value = '';
    }
    
    function submitReportForm() {
        const reportText = document.getElementById('report-text').value.trim();
        
        if (!reportText) {
            showNotification('Por favor, descreva o problema encontrado.', 'error');
            return;
        }
        
        // Simular envio do reporte
        setTimeout(() => {
            showNotification('Reporte enviado com sucesso! Obrigado pelo feedback.', 'success');
            closeReportModal();
        }, 1000);
    }
    
    // Fechar modal ao clicar fora
    window.addEventListener('click', function(e) {
        if (e.target === reportModal) {
            closeReportModal();
        }
    });
});

// 🔥 FUNÇÃO GLOBAL PARA REMOVER PREVIEW DE IMAGEM
window.removeImagePreview = function() {
    const uploadArea = document.getElementById('upload-area');
    const imageUpload = document.getElementById('image-upload');
    
    uploadArea.innerHTML = `
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20ZM8 15.01L9.41 16.42L11 14.84V19H13V14.84L14.59 16.43L16 15.01L12.01 11L8 15.01Z" fill="#2EC4B6"/>
        </svg>
        <p>Arraste e solte uma imagem aqui ou <span class="upload-link">clique para fazer upload</span></p>
    `;
    
    imageUpload.value = '';
};