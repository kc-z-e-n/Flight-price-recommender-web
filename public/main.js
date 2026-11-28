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

// t.me only offers the installed Telegram app (tg:// link) on desktop, so also offer Telegram Web.
document.querySelectorAll(".js-bot-web").forEach((el) => {
  if (!TELEGRAM_BOT) return;
  el.href = `https://web.telegram.org/k/#@${TELEGRAM_BOT}`;
  el.target = "_blank";
  el.rel = "noopener";
  el.closest(".web-alt")?.removeAttribute("hidden");
});

document.getElementById("year").textContent = new Date().getFullYear();
