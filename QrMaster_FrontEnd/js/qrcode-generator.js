class QRGenerator {
  constructor(elementId, size = 200) {
    this.element = document.getElementById(elementId);
    this.size = size;
  }

  generate(text) {
    this.element.innerHTML = '';
    new QRCode(this.element, {
      text: text,
      width: this.size,
      height: this.size,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    });
  }

  static validate(qrData) {
    try {
      const [phone, guuid, hash] = qrData.split('-');
      const validationStr = `${phone}-${guuid}-${CONFIG.QR_VALIDATION_KEY}`;
      const expectedHash = CryptoJS.SHA256(validationStr).toString();
      return hash === expectedHash;
    } catch (e) {
      return false;
    }
  }
}