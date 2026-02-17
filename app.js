/* ═══════════════════════════════════════════════════════════
   LedgeLand — app.js
   Registrar bulk-minting  +  Public Audit & Verification
   Dependencies: Web3.js (CDN), SheetJS/xlsx (CDN)
   ═══════════════════════════════════════════════════════════ */

// ─── CONTRACT CONFIG (paste after Remix deploy) ──────────
const CONTRACT_ADDRESS = "0xDcf87d7eaec95d62a303EdAd971054DEd6d76069";
const CONTRACT_ABI = [
    { "inputs": [], "stateMutability": "nonpayable", "type": "constructor" },
    { "anonymous": false, "inputs": [{ "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" }, { "indexed": true, "internalType": "address", "name": "to", "type": "address" }], "name": "Registered", "type": "event" },
    { "inputs": [{ "internalType": "uint256", "name": "id", "type": "uint256" }, { "internalType": "string", "name": "loc", "type": "string" }, { "internalType": "address", "name": "own", "type": "address" }, { "internalType": "string", "name": "c", "type": "string" }], "name": "registerLand", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "id", "type": "uint256" }, { "internalType": "address", "name": "to", "type": "address" }], "name": "transferLand", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
    { "anonymous": false, "inputs": [{ "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" }, { "indexed": true, "internalType": "address", "name": "to", "type": "address" }], "name": "Transferred", "type": "event" },
    { "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "name": "cid", "outputs": [{ "internalType": "string", "name": "", "type": "string" }], "stateMutability": "view", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "name": "exists", "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }], "stateMutability": "view", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "id", "type": "uint256" }], "name": "getLand", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }, { "internalType": "string", "name": "", "type": "string" }, { "internalType": "address", "name": "", "type": "address" }, { "internalType": "string", "name": "", "type": "string" }], "stateMutability": "view", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "id", "type": "uint256" }, { "internalType": "uint256", "name": "i", "type": "uint256" }], "name": "historyAt", "outputs": [{ "internalType": "address", "name": "", "type": "address" }, { "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "id", "type": "uint256" }], "name": "historyLength", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "name": "location", "outputs": [{ "internalType": "string", "name": "", "type": "string" }], "stateMutability": "view", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "name": "owner", "outputs": [{ "internalType": "address", "name": "", "type": "address" }], "stateMutability": "view", "type": "function" },
    { "inputs": [], "name": "registrar", "outputs": [{ "internalType": "address", "name": "", "type": "address" }], "stateMutability": "view", "type": "function" },
    { "inputs": [], "name": "totalLands", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" }
];

const SEPOLIA_CHAIN_ID = '0xaa36a7'; // 11155111
const IPFS_GATEWAY = 'https://ipfs.io/ipfs/';

// ─── Global State ────────────────────────────────────────
let web3;
let contract;
let userAccount = null;
let parsedRows = [];

// ─── DOM Elements ────────────────────────────────────────
const connectBtn = document.getElementById('connectWallet');
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const fileName = document.getElementById('fileName');
const previewSection = document.getElementById('previewSection');
const previewBody = document.querySelector('#previewTable tbody');
const mintBtn = document.getElementById('mintBtn');
const txLog = document.getElementById('txLog');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultCard = document.getElementById('resultCard');
const historySection = document.getElementById('historySection');
const errorCard = document.getElementById('errorCard');
const errorMsg = document.getElementById('errorMsg');

// ═══════════════════════════════════════════════════════════
//  WALLET CONNECTION
// ═══════════════════════════════════════════════════════════

connectBtn.addEventListener('click', connectWallet);

async function connectWallet() {
    if (typeof window.ethereum === 'undefined') {
        alert('MetaMask is not installed. Please install it to use LedgeLand.');
        return;
    }

    try {
        // Request accounts
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        userAccount = accounts[0];

        // Ensure Sepolia network
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        if (chainId !== SEPOLIA_CHAIN_ID) {
            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: SEPOLIA_CHAIN_ID }],
                });
            } catch (switchErr) {
                alert('Please switch to the Sepolia Testnet in MetaMask.');
                return;
            }
        }

        // Init Web3 & contract
        web3 = new Web3(window.ethereum);
        if (CONTRACT_ADDRESS) {
            contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
        }

        // Update UI
        connectBtn.classList.add('connected');
        connectBtn.innerHTML = `<span class="wallet-dot"></span>${shortenAddr(userAccount)}`;
        logTx('✅', `Wallet connected: ${userAccount}`);

        // Listen for account / chain changes
        window.ethereum.on('accountsChanged', (accts) => {
            userAccount = accts[0] || null;
            connectBtn.innerHTML = userAccount
                ? `<span class="wallet-dot"></span>${shortenAddr(userAccount)}`
                : `<span class="wallet-dot"></span>Connect Wallet`;
            if (!userAccount) connectBtn.classList.remove('connected');
        });

        window.ethereum.on('chainChanged', () => window.location.reload());

    } catch (err) {
        console.error(err);
        alert('Connection failed: ' + err.message);
    }
}

// ═══════════════════════════════════════════════════════════
//  REGISTRAR — EXCEL PARSING (SheetJS)
// ═══════════════════════════════════════════════════════════

// Drag-and-drop
uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('drag-over'); });
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
});

// Browse button
fileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
});

function handleFile(file) {
    fileName.textContent = file.name;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const json = XLSX.utils.sheet_to_json(sheet);

            parsedRows = json.map((row) => ({
                landId: String(row['LandID'] || row['landId'] || ''),
                location: String(row['Location'] || row['location'] || ''),
                ownerAddress: String(row['OwnerAddress'] || row['ownerAddress'] || row['Owner'] || ''),
                deedCid: String(row['DeedCID'] || row['deedCid'] || row['CID'] || ''),
            }));

            renderPreview(parsedRows);
        } catch (err) {
            alert('Failed to parse Excel file: ' + err.message);
        }
    };
    reader.readAsArrayBuffer(file);
}

function renderPreview(rows) {
    previewBody.innerHTML = '';
    rows.forEach((r) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${escHtml(r.landId)}</td>
            <td>${escHtml(r.location)}</td>
            <td title="${escHtml(r.ownerAddress)}">${shortenAddr(r.ownerAddress)}</td>
            <td title="${escHtml(r.deedCid)}">${r.deedCid.length > 16 ? r.deedCid.slice(0, 16) + '…' : escHtml(r.deedCid)}</td>
        `;
        previewBody.appendChild(tr);
    });
    previewSection.style.display = 'block';
}

// ═══════════════════════════════════════════════════════════
//  REGISTRAR — BULK MINTING
// ═══════════════════════════════════════════════════════════

mintBtn.addEventListener('click', bulkMint);

async function bulkMint() {
    if (!contract) {
        alert('Contract not configured. Please paste the contract address and ABI in app.js, then reload.');
        return;
    }
    if (!userAccount) {
        alert('Please connect your wallet first.');
        return;
    }
    if (parsedRows.length === 0) {
        alert('No records to mint. Upload an Excel file first.');
        return;
    }

    mintBtn.disabled = true;
    mintBtn.innerHTML = '<span class="spinner"></span> Minting…';

    for (let i = 0; i < parsedRows.length; i++) {
        const r = parsedRows[i];
        logTx('⏳', `Minting Land #${r.landId}…`);

        try {
            const tx = await contract.methods
                .registerLand(r.landId, r.location, r.ownerAddress, r.deedCid)
                .send({ from: userAccount });

            const hash = tx.transactionHash;
            logTx('✅', `Land #${r.landId} minted — <a href="https://sepolia.etherscan.io/tx/${hash}" target="_blank">${hash.slice(0, 14)}…</a>`);
        } catch (err) {
            console.error(err);
            logTx('❌', `Land #${r.landId} failed — ${err.message.slice(0, 80)}`);
        }
    }

    mintBtn.disabled = false;
    mintBtn.innerHTML = '<span class="btn-icon">⛏️</span> Process &amp; Mint All';
    logTx('🏁', 'Bulk minting complete.');
}

// ═══════════════════════════════════════════════════════════
//  PUBLIC AUDIT — SEARCH & DISPLAY
// ═══════════════════════════════════════════════════════════

searchBtn.addEventListener('click', searchLand);
searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') searchLand(); });

async function searchLand() {
    const id = searchInput.value.trim();
    if (!id) return;

    // Reset
    resultCard.style.display = 'none';
    historySection.style.display = 'none';
    errorCard.style.display = 'none';

    if (!contract) {
        showError('Contract not configured. Paste the contract address & ABI in app.js and reload.');
        return;
    }

    // Init web3 read-only if wallet not connected
    if (!web3) {
        if (typeof window.ethereum !== 'undefined') {
            web3 = new Web3(window.ethereum);
            contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
        } else {
            showError('No Ethereum provider found. Install MetaMask or connect your wallet.');
            return;
        }
    }

    try {
        // Fetch current land details
        const land = await contract.methods.getLand(id).call();
        const landId = land[0];
        const location = land[1];
        const owner = land[2];
        const cid = land[3];

        // Populate result card
        document.getElementById('resLandId').textContent = landId;
        document.getElementById('resLocation').textContent = location;
        document.getElementById('resOwner').textContent = owner;

        const deedLink = document.getElementById('resDeed');
        if (cid && cid.length > 0) {
            deedLink.textContent = cid.length > 24 ? cid.slice(0, 24) + '…' : cid;
            deedLink.href = IPFS_GATEWAY + cid;
            deedLink.title = cid;

            // Integrity badge
            const badge = document.getElementById('integrityBadge');
            badge.className = 'integrity-badge verified';
            badge.textContent = '✅ Verified';
        } else {
            deedLink.textContent = 'No CID on record';
            deedLink.href = '#';
            const badge = document.getElementById('integrityBadge');
            badge.className = 'integrity-badge unverified';
            badge.textContent = '⚠️ No Deed';
        }

        resultCard.style.display = 'block';

        // Fetch ownership history using indexed access
        const len = Number(await contract.methods.historyLength(id).call());
        const owners = [];
        const timestamps = [];
        for (let i = 0; i < len; i++) {
            const rec = await contract.methods.historyAt(id, i).call();
            owners.push(rec[0]);
            timestamps.push(rec[1]);
        }
        renderTimeline(owners, timestamps);

    } catch (err) {
        console.error(err);
        showError('Land ID not found on-chain or call reverted.');
    }
}

function renderTimeline(owners, timestamps) {
    const container = document.getElementById('timeline');
    container.innerHTML = '';

    if (!owners || owners.length === 0) {
        historySection.style.display = 'none';
        return;
    }

    // Display in reverse chronological order (most recent first)
    for (let i = owners.length - 1; i >= 0; i--) {
        const date = new Date(Number(timestamps[i]) * 1000);
        const dateStr = date.toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });

        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML = `
            <div class="timeline-date">${escHtml(dateStr)}</div>
            <div class="timeline-owner">${i === owners.length - 1 ? '👤 ' : ''}${owners[i]}</div>
        `;
        container.appendChild(item);
    }

    historySection.style.display = 'block';
}

// ═══════════════════════════════════════════════════════════
//  UTILITIES
// ═══════════════════════════════════════════════════════════

function logTx(status, message) {
    // Remove placeholder if present
    const ph = txLog.querySelector('.log-placeholder');
    if (ph) ph.remove();

    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span class="log-status">${status}</span><span class="log-text">${message}</span>`;
    txLog.appendChild(entry);
    txLog.scrollTop = txLog.scrollHeight;
}

function showError(msg) {
    errorMsg.textContent = msg;
    errorCard.style.display = 'flex';
}

function shortenAddr(addr) {
    if (!addr || addr.length < 12) return addr || '';
    return addr.slice(0, 6) + '…' + addr.slice(-4);
}

function escHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
