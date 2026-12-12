// Copies the compiled ABI and bytecode into the website so the browser
// deploy page (site/deploy.html) can deploy the contract with your wallet.
const fs = require("fs");
const path = require("path");
const art = require("../artifacts/contracts/VortyxItems.sol/VortyxItems.json");
const out = path.join(__dirname, "..", "..", "site", "contracts", "VortyxItems.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ contractName: art.contractName, abi: art.abi, bytecode: art.bytecode }, null, 2) + "\n");
console.log("Wrote", path.relative(process.cwd(), out), `(${(art.bytecode.length - 2) / 2} bytes of bytecode)`);
