let games = [];
let closedImage = "";
let secretGame = null;

const calendar = document.querySelector("#calendar");
const dialog = document.querySelector("#gameDialog");
const closeButton = document.querySelector("#dialogClose");
const statusText = document.querySelector("#statusText");
const titleHeading = document.querySelector(".title-lockup h1");
const titleMascot = document.querySelector(".title-mascot");
const hero = document.querySelector(".hero");

const syncMascotHeight = () => {
  const isCompact = window.matchMedia("(max-width: 560px)").matches;
  const reference = isCompact ? titleHeading : hero;
  titleMascot.style.height = `${reference.getBoundingClientRect().height}px`;
};

const titleResizeObserver = new ResizeObserver(syncMascotHeight);
titleResizeObserver.observe(hero);
titleResizeObserver.observe(titleHeading);
syncMascotHeight();

const now = new Date();
const inDecember = now.getMonth() === 11;
const isAdventYear = inDecember && now.getFullYear() === 2026;
const isSecretAvailable = now >= new Date(2026, 11, 24);
const localHostnames = ["localhost", "127.0.0.1", "[::1]", "::1"];
const isLocalhost = localHostnames.includes(location.hostname) || location.hostname.endsWith(".localhost");
const debugMode = isLocalhost && new URLSearchParams(location.search).get("debug") === "1";

let opened;
try {
  opened = new Set(JSON.parse(localStorage.getItem("gameAdventOpened") || "[]"));
} catch {
  opened = new Set();
}

const available = day => debugMode || (day === 25 && isSecretAvailable) || !isAdventYear || day <= now.getDate();

if (debugMode) {
  statusText.textContent = "Modo de prueba local · todas las puertas disponibles";
} else if (isAdventYear) {
  const remaining = 24 - now.getDate();
  statusText.textContent = `${now.getDate()} de diciembre · ${remaining > 0 ? remaining + " puertas restantes" : "Todas las puertas están listas"}`;
} else if (inDecember) {
  statusText.textContent = "Vista previa de diciembre · todas las puertas disponibles";
} else {
  statusText.textContent = "Vista previa del Adviento · todas las puertas disponibles";
}

function openGame(day) {
  if (!available(day)) return;

  const isSecretGame = day === 25;
  const game = isSecretGame ? secretGame : games[day - 1];
  document.documentElement.style.setProperty("--game-color", game.color || "#f2b96b");

  const logo = document.querySelector("#dialogLogo");
  logo.replaceChildren();
  const logoImage = document.createElement("img");
  logoImage.src = game.cover || closedImage;
  logoImage.alt = `Portada de ${game.title}`;
  logoImage.loading = "eager";
  logo.append(logoImage);

  document.querySelector("#dialogDay").textContent = isSecretGame
    ? "Casilla extra secreta"
    : `Puerta ${String(day).padStart(2, "0")}`;
  document.querySelector("#dialogTitle").textContent = game.title;
  renderDescription(document.querySelector("#dialogText"), game.description);

  const gameLink = document.querySelector("#gameLink");
  const externalUrl = game.url || game.steam;
  let validExternalUrl = false;
  try {
    const parsedUrl = new URL(externalUrl);
    validExternalUrl = parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    validExternalUrl = false;
  }

  if (validExternalUrl) {
    gameLink.href = externalUrl;
    gameLink.textContent = game.url ? "Ver enlace" : "Ver en Steam";
    gameLink.hidden = false;
  } else {
    gameLink.removeAttribute("href");
    gameLink.hidden = true;
  }

  opened.add(day);
  localStorage.setItem("gameAdventOpened", JSON.stringify([...opened]));

  const door = document.querySelector(`[data-day="${day}"]`);
  const doorImage = door.querySelector(".door-cover");
  doorImage.src = game.cover || closedImage;
  doorImage.alt = `Portada de ${game.title}`;
  door.classList.add("opened");
  door.setAttribute("aria-label", `Puerta ${day}: ${game.title}, abierta`);

  dialog.showModal();
}

function renderDescription(container, description) {
  const tokenPattern = /<\/?s>|https?:\/\/[^\s<>"']+/gi;
  let cursor = 0;
  let strikeElement = null;
  container.replaceChildren();

  const appendText = text => {
    (strikeElement || container).append(document.createTextNode(text));
  };

  for (const match of description.matchAll(tokenPattern)) {
    const start = match.index;
    appendText(description.slice(cursor, start));

    const token = match[0];
    if (/^<s>$/i.test(token)) {
      if (strikeElement) {
        appendText(token);
      } else {
        strikeElement = document.createElement("s");
        container.append(strikeElement);
      }
      cursor = start + token.length;
      continue;
    }

    if (/^<\/s>$/i.test(token)) {
      if (strikeElement) strikeElement = null;
      else appendText(token);
      cursor = start + token.length;
      continue;
    }

    let url = token;
    while (/[.,!?;:)\]}]$/.test(url)) url = url.slice(0, -1);

    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = url;
    (strikeElement || container).append(link);
    cursor = start + url.length;
  }

  appendText(description.slice(cursor));
}

async function initializeCalendar() {
  try {
    const response = await fetch(`games.json?cache=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`No se pudo cargar games.json: ${response.status}`);

    const data = await response.json();
    games = data.games;
    closedImage = data.closedImage;
    secretGame = {
      title: "¡Sorpresa extra!",
      description: "Una sorpresa adicional para la comunidad.",
      cover: closedImage,
      color: "#f2b96b",
      ...data.secretGame
    };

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

    if (isSecretAvailable || debugMode) {
      const secretDay = 25;
      const secretDoor = document.createElement("button");
      secretDoor.type = "button";
      secretDoor.className = `door available secret-door${opened.has(secretDay) ? " opened" : ""}`;
      secretDoor.dataset.day = secretDay;
      secretDoor.setAttribute("aria-label", "Casilla extra secreta");

      const number = document.createElement("span");
      number.className = "door-number";
      number.textContent = "24+";

      const imageWrapper = document.createElement("span");
      imageWrapper.className = "door-icon";

      const image = document.createElement("img");
      image.className = "door-cover";
      image.src = opened.has(secretDay) ? secretGame.cover : closedImage;
      image.alt = opened.has(secretDay) ? `Portada de ${secretGame.title}` : "Sorpresa secreta";
      image.loading = "lazy";
      imageWrapper.append(image);

      secretDoor.append(number, imageWrapper);
      secretDoor.addEventListener("click", () => openGame(secretDay));
      calendar.append(secretDoor);
    }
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
