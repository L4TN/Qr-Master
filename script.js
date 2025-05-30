let html5QrCode;

function onScanSuccess(decodedText, decodedResult) {
  document.getElementById('result').innerText = "QR Code lido: " + decodedText;
  html5QrCode.stop();
}

function startScanner() {
  html5QrCode = new Html5Qrcode("qr-reader");
  html5QrCode.start({ facingMode: "environment" }, { fps: 60 }, onScanSuccess);
}

function restartScanner() {
  if (html5QrCode) {
    html5QrCode.stop();
  }
  startScanner();
}

startScanner();