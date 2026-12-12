const API_BASE_URL = ["https://", "api.", "binance.", "com/api/v3/ticker/24hr"].join("");

const COIN_LOGOS = {
    BTCUSDT: ["https://", "cryptologos.", "cc/logos/bitcoin-btc-logo.png"].join(""),
    ETHUSDT: ["https://", "cryptologos.", "cc/logos/ethereum-eth-logo.png"].join(""),
    BNBUSDT: ["https://", "cryptologos.", "cc/logos/bnb-bnb-logo.png"].join(""),
    SOLUSDT: ["https://", "cryptologos.", "cc/logos/solana-sol-logo.png"].join(""),
    XRPUSDT: ["https://", "cryptologos.", "cc/logos/xrp-xrp-logo.png"].join("")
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
