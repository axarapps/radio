// The Support page: the wallet address with its QR code.
const WALLET = '8x1G15KgVzHdTeVhULGPThfVfP68FeLiuTEy4AFmJRrT';
const TOKENS = {
  sol: { coin: 'S', name: 'Solana', ticker: 'SOL', network: 'Solana', min: '0.001 SOL', qr: 'icons/qr-sol.png', note: 'Please note that SOL addresses are case sensitive.' },
  usdc: { coin: '$', name: 'USD Coin', ticker: 'USDC', network: 'Solana', min: '0.001 USDC', qr: 'icons/qr-usdc.png', note: 'USDC is sent on the Solana network. The address is case sensitive.' },
};

const COPY_SVG = '<svg class="i-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg><svg class="i-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

function supportSheetHtml() {
  const tab = (id) => `<button type="button" class="dtab" data-token="${id}" role="tab"><i class="coin ${id}">${TOKENS[id].coin}</i>${TOKENS[id].ticker}</button>`;
  return `<div class="supcard">
    <p class="lead">TUNO is free and has no ads. A tip keeps it running.</p>
    <div class="dep">
      <div class="dtabs" role="tablist">${tab('sol')}${tab('usdc')}</div>
      <div class="card">
        <div class="qrbox"><img id="dep-qr" src="icons/qr-sol.png" alt="QR code of the wallet address" width="190" height="190"></div>
        <div class="k">Wallet address</div>
        <div class="addrrow">
          <div class="addr3" title="${WALLET}"><span><i>${WALLET.slice(0, 6)}</i>${WALLET.slice(6, 22)}</span><span>${WALLET.slice(22, -6)}<i>${WALLET.slice(-6)}</i></span></div>
          <button type="button" class="cbtn" aria-label="Copy address">${COPY_SVG}</button>
        </div>
        <p class="redn" id="dep-note"></p>
        <hr>
        <div class="grid2">
          <div><span class="k">Token</span><span class="v" id="dep-token"></span></div>
          <div><span class="k">Minimum</span><span class="v" id="dep-min"></span></div>
          <div><span class="k">Address for</span><span class="v">SOL and USDC</span></div>
          <div><span class="k">Network</span><span class="v">Solana</span></div>
        </div>
        <p class="fine">Double-check every character before sending. Crypto transfers cannot be reversed. Only send on the Solana network.</p>
      </div>
    </div></div>`;
}
