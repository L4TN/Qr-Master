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

  static validate(phone) {
    // Valida apenas se é um telefone válido (com DDD)
    return phone && phone.length >= 10 && phone.length <= 11;
  }
}
