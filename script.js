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
  statusText.textContent = `${now.getDate()} December · ${remaining > 0 ? remaining + " doors remaining" : "All doors ready"}`;
} else if (inDecember) {
  statusText.textContent = "December preview · every door is available";
} else {
  statusText.textContent = "Advent preview · every door is available";
}

function openGame(day) {
  if (!available(day)) return;

  const game = games[day - 1];
  document.documentElement.style.setProperty("--game-color", game.color);

  const logo = document.querySelector("#dialogLogo");
  logo.replaceChildren();
  const logoImage = document.createElement("img");
  logoImage.src = game.cover;
  logoImage.alt = `${game.title} cover`;
  logoImage.loading = "eager";
  logo.append(logoImage);

  document.querySelector("#dialogDay").textContent = `Door ${String(day).padStart(2, "0")}`;
  document.querySelector("#dialogTitle").textContent = game.title;
  document.querySelector("#dialogText").textContent = game.description;
  document.querySelector("#dialogTags").replaceChildren(...game.tags.map(tag => {
    const span = document.createElement("span");
    span.textContent = tag;
    return span;
  }));
  document.querySelector("#igdbLink").href = game.igdb;

  opened.add(day);
  localStorage.setItem("gameAdventOpened", JSON.stringify([...opened]));

  const door = document.querySelector(`[data-day="${day}"]`);
  const doorImage = door.querySelector(".door-cover");
  doorImage.src = game.cover;
  doorImage.alt = `${game.title} cover`;
  door.classList.add("opened");
  door.setAttribute("aria-label", `Door ${day}: ${game.title}, opened`);

  dialog.showModal();
}

async function initializeCalendar() {
  try {
    const response = await fetch(`games.json?cache=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load games.json: ${response.status}`);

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
        ? `Door ${day}: ${game.title}${opened.has(day) ? ", opened" : ""}`
        : `Door ${day}: locked`);

      const number = document.createElement("span");
      number.className = "door-number";
      number.textContent = String(day).padStart(2, "0");

      const imageWrapper = document.createElement("span");
      imageWrapper.className = "door-icon";

      const image = document.createElement("img");
      image.className = "door-cover";
      image.src = opened.has(day) ? game.cover : closedImage;
      image.alt = opened.has(day) ? `${game.title} cover` : "Mysterious closed game door";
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
    statusText.textContent = "Could not load the game calendar";
    calendar.innerHTML = `<p class="load-error">${error.message}</p>`;
  }
}

closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

initializeCalendar();
