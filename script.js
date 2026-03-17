// --- ELEMENTOS DO DOM ---
const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const swapBtn = document.getElementById('swap-btn');
const resultDisplay = document.getElementById('result');
const loadingText = document.getElementById('loading');

// Dicionário de moedas para garantir a formatação correta de localidade no Intl.NumberFormat
const locales = {
    'BRL': 'pt-BR',
    'USD': 'en-US',
    'EUR': 'de-DE',
    'GBP': 'en-GB',
    'JPY': 'ja-JP'
};

// Variável global para armazenar as taxas da API (Cache em memória)
let globalRates = {};

// URL da API (Usando endpoint público para o teste, baseado em USD)
const API_URL = 'https://open.er-api.com/v6/latest/USD';

// --- HACKER NÍVEL 3: MEMÓRIA COM LOCALSTORAGE ---
function loadPreferences() {
    const savedFrom = localStorage.getItem('fintech_from');
    const savedTo = localStorage.getItem('fintech_to');
    
    if (savedFrom) fromCurrency.value = savedFrom;
    if (savedTo) toCurrency.value = savedTo;
}

function savePreferences() {
    localStorage.setItem('fintech_from', fromCurrency.value);
    localStorage.setItem('fintech_to', toCurrency.value);
}

// --- FASE 1 e 3: CONSUMO DA API ---
async function fetchExchangeRates() {
    try {
        // Feedback visual: Mostrando o "Calculando..."
        loadingText.classList.remove('hidden');
        
        const response = await fetch(API_URL);
        const data = await response.json();
        
        // Salvamos as taxas globalmente
        globalRates = data.rates;
        
        // Força o primeiro cálculo caso haja valor salvo no input
        calculateConversion();
    } catch (error) {
        console.error("Erro na API:", error);
        resultDisplay.innerHTML = '<span class="error-msg">Erro de conexão</span>';
    } finally {
        // Feedback visual: Ocultando o loading
        loadingText.classList.add('hidden');
    }
}

// --- O PULO DO GATO: LÓGICA MATEMÁTICA E VALIDAÇÃO ---
function calculateConversion() {
    const amount = parseFloat(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    // Critério de Aceite: Tratamento de Input (Prevenção de Erros)
    if (isNaN(amount) || amount <= 0) {
        resultDisplay.innerHTML = '<span class="error-msg">Insira um valor válido</span>';
        return;
    }

    // Impede o cálculo se a API ainda não tiver retornado os dados
    if (!globalRates || Object.keys(globalRates).length === 0) return;

    // --- A LÓGICA ALGORÍTMICA (Cross-Rate Math) ---
    // Como a API baseia tudo no Dólar (USD = 1), fazemos o cruzamento:
    // 1. Convertendo a moeda de ORIGEM para DÓLAR: (Valor / Taxa de Origem)
    const amountInUSD = amount / globalRates[from];
    
    // 2. Convertendo esse DÓLAR para a moeda de DESTINO: (Valor em Dólar * Taxa de Destino)
    const finalResult = amountInUSD * globalRates[to];

    // --- FASE 4: FORMATAÇÃO DE DADOS DA UI (Intl API) ---
    const formatLocale = locales[to] || 'pt-BR'; // Pega a localidade certa
    
    const formattedCurrency = new Intl.NumberFormat(formatLocale, {
        style: 'currency',
        currency: to
    }).format(finalResult);

    // Exibe o resultado na tela
    resultDisplay.innerHTML = formattedCurrency;
}

// --- HACKER NÍVEL 1: O BOTÃO DE INVERSÃO ---
swapBtn.addEventListener('click', () => {
    // Trocamos os valores usando uma variável temporária
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    
    // Salva a preferência atualizada e recalcula
    savePreferences();
    calculateConversion();
});

// --- HACKER NÍVEL 2: REATIVIDADE TOTAL (Sem botão "Converter") ---
// Sempre que o usuário digitar ou mudar os selects, o cálculo acontece na hora.
amountInput.addEventListener('input', calculateConversion);

fromCurrency.addEventListener('change', () => {
    savePreferences();
    calculateConversion();
});

toCurrency.addEventListener('change', () => {
    savePreferences();
    calculateConversion();
});

// --- INICIALIZAÇÃO DA APLICAÇÃO ---
loadPreferences();      // 1. Carrega o último acesso
fetchExchangeRates();   // 2. Busca as cotações financeiras atuais