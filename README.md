# LedgeLand — Decentralized Land Title Registry

A blockchain-powered land title registry dApp built on **Ethereum Sepolia Testnet**. Government registrars can bulk-mint land titles from an Excel spreadsheet, and the public can search, verify deed integrity, and view the full chain of custody — all on-chain.

---

## 📁 Project Structure

```
LedgeLand Registry/
├── contracts/
│   └── LandLedger.sol    ← Solidity smart contract
├── index.html            ← Frontend (Registrar + Public Audit zones)
├── styles.css            ← Dark glassmorphism design system
├── app.js                ← Web3.js + SheetJS application logic
├── .gitignore
└── README.md
```

---

## 🛠 Tech Stack

| Layer       | Technology                     |
|-------------|--------------------------------|
| Contract    | Solidity ^0.8.19               |
| Frontend    | Vanilla HTML / CSS / JavaScript|
| Blockchain  | Web3.js (CDN)                  |
| Excel Parse | SheetJS / xlsx (CDN)           |
| Testnet     | Ethereum Sepolia               |

---

## 🚀 Getting Started

### 1. Deploy the Smart Contract (Remix)

1. Go to [Remix IDE](https://remix.ethereum.org).
2. Create a new file named `LandLedger.sol` and paste the code from `contracts/LandLedger.sol`.
3. Compile with **Solidity 0.8.19+**.
4. Connect **MetaMask** to the **Sepolia Testnet** (ensure you have Sepolia ETH — get some from a [faucet](https://sepoliafaucet.com)).
5. Under "Deploy & Run", select **Injected Provider - MetaMask** and click **Deploy**.
6. Copy the deployed **contract address**.

### 2. Configure the Frontend

Open `app.js` and find these lines at the top:

```js
const CONTRACT_ADDRESS = ''; // paste your contract address here
```

Paste your deployed contract address inside the quotes. The ABI is already pre-filled.

### 3. Run the Frontend

Simply open `index.html` in your browser:

```bash
open index.html       # macOS
# or just double-click the file
```

> **Tip:** For best results, use a local development server:
> ```bash
> npx serve .
> ```

---

## 📊 Excel Template (`LandRecords.xlsx`)

Create an Excel file with the following columns:

| LandID | Location              | OwnerAddress                              | DeedCID                                            |
|--------|-----------------------|-------------------------------------------|----------------------------------------------------|
| 8801   | Block A, Sector 12    | 0xAbC1234567890abcdef1234567890AbCdEf1234 | QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco    |
| 8802   | Plot 7, Green Valley  | 0xDeF9876543210fedcba9876543210dEfAbCd5678 | bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi |

- **LandID**: Unique numeric plot identifier
- **Location**: Human-readable location string
- **OwnerAddress**: Ethereum wallet address of the initial owner
- **DeedCID**: IPFS CID of the deed document (PDF)

---

## 🔍 Features

### Registrar Zone
- 📄 Drag-and-drop or browse Excel file upload
- 📋 Preview parsed records in a table before minting
- ⛏️ Bulk-mint land titles with one click
- 📝 Real-time transaction log with Etherscan links

### Public Audit Zone
- 🔍 Search by Land ID
- 📍 View current land details (location, owner, deed)
- 🔗 Chain of Custody timeline (full ownership history)
- ✅ Integrity Badge — visual confirmation that a deed CID exists on-chain
- 🌐 One-click IPFS link to view the deed PDF

---

## 🔒 Security Notes

- Only the **deployer account** (registrar) can register or transfer land titles
- The `.gitignore` excludes `.env`, private keys, and build artifacts
- Never commit private keys or seed phrases to version control

---

## 📜 License

MIT
