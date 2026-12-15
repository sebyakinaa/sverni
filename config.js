// Настройки сбора заявок. После подключения сервиса укажите его URL.
// "google-sheets": URL опубликованного Google Apps Script, заканчивающийся /exec.
// "formspree": URL https://formspree.io/f/ВАШ_ID.
// Без URL форма не объявляет, что заявка отправлена.
window.SVERNI_CONFIG = {
  provider: "google-sheets",
  endpoint: "https://script.google.com/macros/s/AKfycbxSRSz2Iyag2cfHeNZjQbWNqx6oHaQBa-MuCKdKOJnfoxuzDv2DppcexloXinRgrdZQ-Q/exec",
  // Поменяйте на "email" или "telegram", если нужен только один тип контакта.
  contactMode: "both"
};
