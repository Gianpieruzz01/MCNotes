/* =====================================
   MCNOTES - GESTIONE QUADERNI
===================================== */

const grid = document.getElementById("notebookGrid");
const addButton = document.getElementById("addNotebook");
const searchInput = document.querySelector(".search input");

let notebooks = JSON.parse(
  localStorage.getItem("mcnotes_notebooks") || "null"
) || [
  { id: 1, name: "Matematica", notes: [] },
  { id: 2, name: "Scienze", notes: [] },
  { id: 3, name: "Storia", notes: [] },
  { id: 4, name: "Italiano", notes: [] }
];

let currentNotebook = null;

const colors = ["green", "blue", "red", "purple"];

function saveData() {
  localStorage.setItem(
    "mcnotes_notebooks",
    JSON.stringify(notebooks)
  );
}

function renderNotebooks(filter = "") {
  grid.innerHTML = "";

  notebooks
    .filter(book => book.name.toLowerCase().includes(filter))
    .forEach((book, index) => {
      const card = document.createElement("article");

      card.className = `notebook ${colors[index % colors.length]}`;

      const icon = document.createElement("span");
      icon.className = "book-icon";
      icon.textContent = "📗";

      const title = document.createElement("h3");
      title.textContent = book.name;

      const count = document.createElement("p");
      count.textContent = `${book.notes.length} appunti`;

      card.append(icon, title, count);

      card.addEventListener("click", () => {
        openNotebook(book.id);
      });

      grid.appendChild(card);
    });
}

function createNotebook() {
  const name = prompt("Come vuoi chiamare il quaderno?");

  if (!name || !name.trim()) return;

  notebooks.push({
    id: Date.now(),
    name: name.trim(),
    notes: []
  });

  saveData();
  renderNotebooks(searchInput.value.toLowerCase());
}

function openNotebook(id) {
  currentNotebook = notebooks.find(book => book.id === id);

  if (!currentNotebook) return;

  const action = prompt(
    `QUADERNO: ${currentNotebook.name}\n\n` +
    "1 - Visualizza appunti\n" +
    "2 - Crea nuovo appunto\n" +
    "3 - Rinomina quaderno\n" +
    "4 - Elimina quaderno\n\n" +
    "Inserisci il numero:"
  );

  switch (action) {
    case "1":
      showNotes();
      break;

    case "2":
      createNote();
      break;

    case "3":
      renameNotebook();
      break;

    case "4":
      deleteNotebook();
      break;
  }
}

function createNote() {
  const title = prompt("Titolo dell'appunto:");

  if (!title || !title.trim()) return;

  const content = prompt("Scrivi il contenuto dell'appunto:");

  if (content === null) return;

  currentNotebook.notes.push({
    id: Date.now(),
    title: title.trim(),
    content: content
  });

  saveData();
  renderNotebooks(searchInput.value.toLowerCase());

  alert("Appunto salvato!");
}

function showNotes() {
  if (currentNotebook.notes.length === 0) {
    alert("Questo quaderno è ancora vuoto!");
    return;
  }

  const titles = currentNotebook.notes
    .map((note, index) => `${index + 1} - ${note.title}`)
    .join("\n");

  const choice = prompt(
    "APPUNTI:\n\n" + titles +
    "\n\nInserisci il numero dell'appunto da aprire:"
  );

  const index = Number(choice) - 1;
  const note = currentNotebook.notes[index];

  if (!note) return;

  const updated = prompt(
    note.title + "\n\nModifica il contenuto:",
    note.content
  );

  if (updated !== null) {
    note.content = updated;
    saveData();
    alert("Appunto aggiornato!");
  }
}

function renameNotebook() {
  const name = prompt(
    "Nuovo nome:",
    currentNotebook.name
  );

  if (!name || !name.trim()) return;

  currentNotebook.name = name.trim();

  saveData();
  renderNotebooks(searchInput.value.toLowerCase());
}

function deleteNotebook() {
  if (!confirm(
    `Vuoi eliminare il quaderno "${currentNotebook.name}" e tutti i suoi appunti?`
  )) return;

  notebooks = notebooks.filter(
    book => book.id !== currentNotebook.id
  );

  saveData();
  renderNotebooks(searchInput.value.toLowerCase());
}

addButton.addEventListener("click", createNotebook);

searchInput.addEventListener("input", () => {
  renderNotebooks(searchInput.value.toLowerCase());
});

saveData();
renderNotebooks();

console.log("MCNotes avviata!");
