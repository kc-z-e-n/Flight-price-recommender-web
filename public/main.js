// Set this to the bot's Telegram username (without @) once it exists, e.g. "XaeroflyBot".
// While empty, the bot buttons show "Coming soon" and scroll to "How it works".
const TELEGRAM_BOT = "XaeroflyBot";

document.querySelectorAll(".js-bot-link").forEach((el) => {
  if (TELEGRAM_BOT) {
    el.href = `https://t.me/${TELEGRAM_BOT}?start=web`;
    el.target = "_blank";
    el.rel = "noopener";
  } else if (el.classList.contains("btn")) {
    el.textContent = "Coming soon";
    el.classList.add("is-disabled");
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
