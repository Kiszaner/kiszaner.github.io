let games = [];
let closedImage = "";

const calendar = document.querySelector("#calendar");
const dialog = document.querySelector("#gameDialog");
const closeButton = document.querySelector("#dialogClose");
const statusText = document.querySelector("#statusText");

const now = new Date();
const inDecember = now.getMonth() === 11;
const isAdventYear = inDecember && now.getFullYear() === 2026;

let opened;
try {
  opened = new Set(JSON.parse(localStorage.getItem("gameAdventOpened") || "[]"));
} catch {
  opened = new Set();
}

const available = day => !isAdventYear || day <= now.getDate();

if (isAdventYear) {
  const remaining = 24 - now.getDate();
  statusText.textContent = `${now.getDate()} de diciembre · ${remaining > 0 ? remaining + " puertas restantes" : "Todas las puertas están listas"}`;
} else if (inDecember) {
  statusText.textContent = "Vista previa de diciembre · todas las puertas disponibles";
} else {
  statusText.textContent = "Vista previa del Adviento · todas las puertas disponibles";
}

function openGame(day) {
  if (!available(day)) return;

  const game = games[day - 1];
  document.documentElement.style.setProperty("--game-color", game.color);

  const logo = document.querySelector("#dialogLogo");
  logo.replaceChildren();
  const logoImage = document.createElement("img");
  logoImage.src = game.cover;
  logoImage.alt = `Portada de ${game.title}`;
  logoImage.loading = "eager";
  logo.append(logoImage);

  document.querySelector("#dialogDay").textContent = `Puerta ${String(day).padStart(2, "0")}`;
  document.querySelector("#dialogTitle").textContent = game.title;
  document.querySelector("#dialogText").textContent = game.description;

  const steamLink = document.querySelector("#steamLink");
  if (game.steam) {
    steamLink.href = game.steam;
    steamLink.hidden = false;
  } else {
    steamLink.removeAttribute("href");
    steamLink.hidden = true;
  }

  opened.add(day);
  localStorage.setItem("gameAdventOpened", JSON.stringify([...opened]));

  const door = document.querySelector(`[data-day="${day}"]`);
  const doorImage = door.querySelector(".door-cover");
  doorImage.src = game.cover;
  doorImage.alt = `Portada de ${game.title}`;
  door.classList.add("opened");
  door.setAttribute("aria-label", `Puerta ${day}: ${game.title}, abierta`);

  dialog.showModal();
}

async function initializeCalendar() {
  try {
    const response = await fetch(`games.json?cache=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`No se pudo cargar games.json: ${response.status}`);

    const data = await response.json();
    games = data.games;
    closedImage = data.closedImage;

    games.forEach((game, index) => {
      const day = index + 1;
      const door = document.createElement("button");
      const isAvailable = available(day);

      door.type = "button";
      door.className = `door${isAvailable ? " available" : " locked"}${opened.has(day) ? " opened" : ""}`;
      door.dataset.day = day;
      door.setAttribute("aria-label", isAvailable
        ? `Puerta ${day}: ${game.title}${opened.has(day) ? ", abierta" : ""}`
        : `Puerta ${day}: bloqueada`);

      const number = document.createElement("span");
      number.className = "door-number";
      number.textContent = String(day).padStart(2, "0");

      const imageWrapper = document.createElement("span");
      imageWrapper.className = "door-icon";

      const image = document.createElement("img");
      image.className = "door-cover";
      image.src = opened.has(day) ? game.cover : closedImage;
      image.alt = opened.has(day) ? `Portada de ${game.title}` : "Puerta misteriosa cerrada";
      image.loading = "lazy";
      imageWrapper.append(image);

      door.append(number, imageWrapper);

      if (!isAvailable) {
        const lock = document.createElement("span");
        lock.className = "lock-mark";
        lock.textContent = "◆";
        lock.setAttribute("aria-hidden", "true");
        door.append(lock);
      }

      door.addEventListener("click", () => openGame(day));
      calendar.append(door);
    });
  } catch (error) {
    statusText.textContent = "No se pudo cargar el calendario";
    calendar.innerHTML = `<p class="load-error">${error.message}</p>`;
  }
}

closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

initializeCalendar();
