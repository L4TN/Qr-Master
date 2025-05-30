let qrScanner;
let currentGuestId = null;

document.addEventListener('DOMContentLoaded', () => {
  const scannerSection = document.getElementById('scanner-section');
  const operationSection = document.getElementById('operation-section');
  const productsContainer = document.getElementById('products-container');
  const guestInfo = document.getElementById('guest-info');
  
  const attendant = JSON.parse(localStorage.getItem('attendantData'));
  
  if (!attendant || attendant.cargo !== CONFIG.ROLES.BOOTH_ATTENDANT) {
    window.location.href = 'index.html';
    return;
  }

  loadProducts();
  initScanner();

  function loadProducts() {
    productsContainer.innerHTML = attendant.Produtos.map(product => `
      <div class="product" data-price="${product.preco}">
        <h4>${product.nome}</h4>
        <p>${formatCurrency(product.preco)}</p>
        <button class="buy-btn">Comprar</button>
      </div>
    `).join('');

    document.querySelectorAll('.buy-btn').forEach(btn => {
      btn.addEventListener('click', handlePurchase);
    });
  }

  function initScanner() {
    qrScanner = new Html5QrcodeScanner('qr-reader', {
      fps: 10,
      qrbox: 250
    }, false);
    
    qrScanner.render(onScanSuccess);
  }

  async function onScanSuccess(decodedText) {
    if (!QRGenerator.validate(decodedText)) {
      alert('QR Code inválido!');
      return;
    }

    const [phone, guuid] = decodedText.split('-');
    currentGuestId = `${phone}-${guuid}`;
    
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/qrcode?id=${currentGuestId}`);
      const guestData = await response.json();
      
      showOperationUI(guestData);
    } catch (error) {
      console.error('Erro ao buscar convidado:', error);
    }
  }

  function showOperationUI(guestData) {
    scannerSection.classList.add('hidden');
    operationSection.classList.remove('hidden');
    
    guestInfo.innerHTML = `
      <h3>Convidado: ${guestData.telefone}</h3>
      <p>Saldo: ${formatCurrency(guestData.saldo)}</p>
    `;
  }

  async function handlePurchase(e) {
    if (!currentGuestId) {
      alert('Escaneie o QR Code primeiro!');
      return;
    }

    const productDiv = e.target.closest('.product');
    const price = parseFloat(productDiv.dataset.price);
    const productName = productDiv.querySelector('h4').textContent;

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/debitar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrcode_id: currentGuestId,
          valor: price,
          produto: productName,
          atendente_id: attendant.Id
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        alert(`Compra realizada! Novo saldo: ${formatCurrency(result.novo_saldo)}`);
        updateGuestInfo(result.novo_saldo);
      } else {
        alert(result.erro || 'Erro ao processar compra');
      }
    } catch (error) {
      console.error('Erro na compra:', error);
    }
  }

  function updateGuestInfo(newBalance) {
    const balanceText = guestInfo.querySelector('p');
    balanceText.textContent = `Saldo: ${formatCurrency(newBalance)}`;
  }
});