const API_BASE_URL = ["https://", "api.", "binance.", "com/api/v3/ticker/24hr"].join("");

function makeCoinSvg(bg, symbolText) {
    const svg = `<svg xmlns="http://w3.org" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${bg}"/><text x="32" y="40" font-size="22" font-family="Arial" font-weight="bold" fill="white" text-anchor="middle">${symbolText}</text></svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const COIN_LOGOS = {
    BTCUSDT: makeCoinSvg("#f7931a", "BTC"),
    ETHUSDT: makeCoinSvg("#627eea", "ETH"),
    BNBUSDT: makeCoinSvg("#f3ba2f", "BNB"),
    SOLUSDT: makeCoinSvg("#14f195", "SOL"),
    XRPUSDT: makeCoinSvg("#23292f", "XRP")
};

const symbolSelect = document.getElementById("symbol-select");
const refreshBtn = document.getElementById("refresh-btn");
const themeToggleBtn = document.getElementById("theme-toggle");
const loadingEl = document.getElementById("loading");
const errorBox = document.getElementById("error-box");
const resultCard = document.getElementById("result-card");

async function fetchTickerData(symbol) {
    console.log(`[API Request] Se initiaza cererea GET pentru simbolul: ${symbol}`);
    loadingEl.classList.remove("hidden");
    errorBox.classList.add("hidden");

    try {
        const response = await fetch(`${API_BASE_URL}?symbol=${symbol}`);
        console.log(`[API Status] Cod raspuns HTTP: ${response.status}`);

        if (!response.ok) {
            throw new Error(`Eroare HTTP de la serverul Binance: ${response.status}`);
        }

        const data = await response.json();
        console.log("[API Data JSON] Date primite cu succes:", data);

        renderTickerData(data);
    } catch (error) {
        console.error("[API Error] Eroare la preluarea datelor:", error.message);
        resultCard.classList.add("hidden");
        errorBox.textContent = `Eroare la incarcarea datelor: ${error.message}`;
        errorBox.classList.remove("hidden");
    } finally {
        loadingEl.classList.add("hidden");
    }
}

function renderTickerData(data) {
    const price = parseFloat(data.lastPrice);
    const changePercent = parseFloat(data.priceChangePercent);

    document.getElementById("coin-symbol").textContent = data.symbol;
    document.getElementById("coin-icon").src = COIN_LOGOS[data.symbol] || COIN_LOGOS.BTCUSDT;
    document.getElementById("last-updated").textContent = `Actualizat: ${new Date().toLocaleTimeString("ro-RO")}`;
    document.getElementById("last-price").textContent = `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

    const changeEl = document.getElementById("price-change");
    const sign = changePercent >= 0 ? "+" : "";
    changeEl.textContent = `${sign}${changePercent.toFixed(2)}%`;
    changeEl.className = `change-pill ${changePercent >= 0 ? "positive" : "negative"}`;

    document.getElementById("high-price").textContent = `$${parseFloat(data.highPrice).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
    document.getElementById("low-price").textContent = `$${parseFloat(data.lowPrice).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
    document.getElementById("open-price").textContent = `$${parseFloat(data.openPrice).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
    document.getElementById("volume-val").textContent = `${parseFloat(data.volume).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${data.symbol.replace("USDT", "")}`;

    resultCard.classList.remove("hidden");
}

function initPreferences() {
    const savedTheme = localStorage.getItem("crypto_theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark-theme");
    }

    const savedSymbol = localStorage.getItem("crypto_symbol");
    if (savedSymbol && COIN_LOGOS[savedSymbol]) {
        symbolSelect.value = savedSymbol;
    }
}

refreshBtn.addEventListener("click", () => fetchTickerData(symbolSelect.value));

symbolSelect.addEventListener("change", () => {
    localStorage.setItem("crypto_symbol", symbolSelect.value);
    fetchTickerData(symbolSelect.value);
});

themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
    const isDark = document.body.classList.contains("dark-theme");
    localStorage.setItem("crypto_theme", isDark ? "dark" : "light");
    console.log(`[UI Preference] Tema schimbata in: ${isDark ? "dark" : "light"}`);
});

document.addEventListener("DOMContentLoaded", () => {
    initPreferences();
    fetchTickerData(symbolSelect.value);
});
