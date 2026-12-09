/* ==========================================
   MCNOTES - SISTEMA PRINCIPALE
========================================== */

const grid = document.getElementById("notebookGrid");
const addButton = document.getElementById("addNotebook");
const searchInput = document.querySelector(".search input");

const homeScreen = document.getElementById("homeScreen");
const editorScreen = document.getElementById("editorScreen");

const editorTitle = document.getElementById("editorTitle");
const pageTitle = document.getElementById("pageTitle");
const pageContent = document.getElementById("pageContent");

const pageNumber = document.getElementById("pageNumber");
const pageTotal = document.getElementById("pageTotal");

const saveStatus = document.getElementById("saveStatus");

const backButton = document.getElementById("backButton");
const previousButton = document.getElementById("previousPage");
const nextButton = document.getElementById("nextPage");
const newPageButton = document.getElementById("newPage");

const STORAGE_KEY = "mcnotes_notebooks";

const STARTER_NOTEBOOK_NAMES = [
    "Matematica",
    "Scienze",
    "Storia",
    "Italiano"
];

const COVER_COLORS = {
    "1": {
        name: "Verde",
        hex: "#4caf50"
    },
    "2": {
        name: "Blu",
        hex: "#2878c8"
    },
    "3": {
        name: "Rosso",
        hex: "#c83b32"
    },
    "4": {
        name: "Viola",
        hex: "#8952bd"
    },
    "5": {
        name: "Giallo",
        hex: "#e5bd32"
    },
    "6": {
        name: "Arancione",
        hex: "#db792c"
    },
    "7": {
        name: "Rosa",
        hex: "#df78a5"
    },
    "8": {
        name: "Nero",
        hex: "#343434"
    }
};

const DEFAULT_COLORS = [
    "#4caf50",
    "#2878c8",
    "#c83b32",
    "#8952bd"
];

let notebooks = loadNotebooks();

let currentNotebook = null;
let currentPage = 0;
let saveTimer = null;


/* ==========================================
   CARICAMENTO DATI
========================================== */

function loadNotebooks() {

    let data = [];

    try {

        const stored = localStorage.getItem(STORAGE_KEY);

        data = stored ? JSON.parse(stored) : [];

    } catch (error) {

        console.error("Errore lettura quaderni:", error);

    }

    if (!Array.isArray(data)) data = [];

    return data

        .filter(book => book && typeof book === "object")

        .map((book, index) => {

            let pages = Array.isArray(book.pages)
                ? book.pages
                : [];

            if (!Array.isArray(book.pages) && Array.isArray(book.notes)) {

                pages = book.notes.map(note => ({
                    title: note?.title || "",
                    content: note?.content || ""
                }));

            }

            const result = {

                ...book,

                id: book.id ?? Date.now() + Math.random(),

                name: String(book.name || "Quaderno"),

                color: book.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length],

                pages: pages.map(page => ({
                    title: page?.title || "",
                    content: page?.content || ""
                }))

            };

            delete result.notes;

            return result;

        })

        .filter(book => {

            const starter = STARTER_NOTEBOOK_NAMES.includes(book.name);

            const hasContent = book.pages.some(page =>
                page.title.trim() !== "" ||
                page.content.trim() !== ""
            );

            return !(starter && !hasContent);

        });

}


/* ==========================================
   SALVATAGGIO
========================================== */

function saveData() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(notebooks)
    );

}


/* ==========================================
   ICONA LIBRO CON PENNA
========================================== */

function createBookIcon(color) {

    const icon = document.createElement("span");

    icon.className = "book-icon";

    icon.style.display = "flex";
    icon.style.alignItems = "center";
    icon.style.justifyContent = "center";
    icon.style.width = "64px";
    icon.style.height = "64px";
    icon.style.flexShrink = "0";

    icon.innerHTML = `

        <svg
            viewBox="0 0 100 100"
            width="64"
            height="64"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Libro con penna"
            role="img"
        >

            <!-- COPERTINA -->

            <path
                d="M17 20 L49 25 L49 77 L17 71 Z"
                fill="${color}"
                stroke="#302015"
                stroke-width="4"
                stroke-linejoin="round"
            />

            <path
                d="M49 25 L82 19 L82 71 L49 77 Z"
                fill="${color}"
                stroke="#302015"
                stroke-width="4"
                stroke-linejoin="round"
            />

            <!-- PAGINE -->

            <path
                d="M22 26 L45 30 L45 70 L22 66 Z"
                fill="#e8d7a8"
                stroke="#8d7048"
                stroke-width="2"
            />

            <path
                d="M53 30 L77 25 L77 66 L53 70 Z"
                fill="#e8d7a8"
                stroke="#8d7048"
                stroke-width="2"
            />

            <!-- DORSO -->

            <path
                d="M49 25 L49 77"
                stroke="#302015"
                stroke-width="5"
            />

            <!-- RIGHE DELLE PAGINE -->

            <path
                d="M27 37 L40 39 M27 44 L40 46 M27 51 L40 53"
                stroke="#a58d63"
                stroke-width="2"
            />

            <path
                d="M58 39 L72 36 M58 46 L72 43 M58 53 L72 50"
                stroke="#a58d63"
                stroke-width="2"
            />

            <!-- PENNA -->

            <g transform="rotate(-38 72 26)">

                <rect
                    x="67"
                    y="4"
                    width="9"
                    height="38"
                    rx="2"
                    fill="#d8c49a"
                    stroke="#302015"
                    stroke-width="3"
                />

                <rect
                    x="67"
                    y="4"
                    width="9"
                    height="8"
                    fill="${color}"
                    stroke="#302015"
                    stroke-width="2"
                />

                <path
                    d="M67 42 L71.5 51 L76 42 Z"
                    fill="#302015"
                />

            </g>

        </svg>

    `;

    return icon;

}


/* ==========================================
   VISUALIZZAZIONE QUADERNI
========================================== */

function renderNotebooks(filter = "") {

    if (!grid) return;

    grid.innerHTML = "";

    const query = filter.trim().toLowerCase();

    notebooks

        .filter(book =>
            book.name.toLowerCase().includes(query)
        )

        .forEach((book, index) => {

            const card = document.createElement("article");

            card.className = "notebook";

            card.style.borderColor = book.color;

            const icon = createBookIcon(book.color);

            const title = document.createElement("h3");

            title.textContent = book.name;

            const count = document.createElement("p");

            count.textContent = `${book.pages.length} pagine`;

            card.append(icon, title, count);

            card.addEventListener("click", () => {

                openNotebook(book.id);

            });

            grid.appendChild(card);

        });

}


/* ==========================================
   SCELTA COLORE COPERTINA
========================================== */

function chooseCoverColor() {

    const choice = prompt(

        "SCEGLI IL COLORE DELLA COPERTINA\n\n" +

        "1 - Verde\n" +
        "2 - Blu\n" +
        "3 - Rosso\n" +
        "4 - Viola\n" +
        "5 - Giallo\n" +
        "6 - Arancione\n" +
        "7 - Rosa\n" +
        "8 - Nero\n\n" +

        "Inserisci il numero del colore:"

    );

    if (choice === null) return null;

    const selected = COVER_COLORS[choice.trim()];

    if (!selected) {

        alert("Colore non valido. Riprova.");

        return chooseCoverColor();

    }

    return selected.hex;

}


/* ==========================================
   CREAZIONE QUADERNO
========================================== */

function createNotebook() {

    const name = prompt("Come vuoi chiamare il nuovo quaderno?");

    if (!name || !name.trim()) return;

    const color = chooseCoverColor();

    if (!color) return;

    const book = {

        id: Date.now(),

        name: name.trim(),

        color: color,

        pages: [

            {
                title: "",
                content: ""
            }

        ]

    };

    notebooks.push(book);

    saveData();

    renderNotebooks(searchInput?.value || "");

    openNotebook(book.id);

}


/* ==========================================
   APERTURA QUADERNO
========================================== */

function openNotebook(id) {

    currentNotebook = notebooks.find(book => book.id === id);

    if (!currentNotebook) return;

    if (currentNotebook.pages.length === 0) {

        currentNotebook.pages.push({
            title: "",
            content: ""
        });

        saveData();

    }

    currentPage = 0;

    if (homeScreen) homeScreen.hidden = true;

    if (editorScreen) editorScreen.hidden = false;

    if (editorTitle) {

        editorTitle.textContent = currentNotebook.name;

    }

    renderPage();

}


/* ==========================================
   VISUALIZZAZIONE PAGINA
========================================== */

function renderPage() {

    if (!currentNotebook) return;

    const page = currentNotebook.pages[currentPage];

    if (!page) return;

    if (pageTitle) pageTitle.value = page.title;

    if (pageContent) pageContent.value = page.content;

    if (pageNumber) {

        pageNumber.textContent = currentPage + 1;

    }

    if (pageTotal) {

        pageTotal.textContent = currentNotebook.pages.length;

    }

    if (previousButton) {

        previousButton.disabled = currentPage === 0;

    }

    if (nextButton) {

        nextButton.disabled =
            currentPage === currentNotebook.pages.length - 1;

    }

    if (saveStatus) {

        saveStatus.textContent = "Salvataggio automatico attivo";

    }

}


/* ==========================================
   SALVATAGGIO PAGINA
========================================== */

function saveCurrentPage() {

    if (!currentNotebook) return;

    const page = currentNotebook.pages[currentPage];

    if (!page) return;

    page.title = pageTitle?.value || "";

    page.content = pageContent?.value || "";

    saveData();

    renderNotebooks(searchInput?.value || "");

    if (saveStatus) {

        saveStatus.textContent = "✓ Modifiche salvate";

    }

}


/* ==========================================
   SALVATAGGIO AUTOMATICO
========================================== */

function scheduleSave() {

    if (saveStatus) {

        saveStatus.textContent = "Salvataggio in corso...";

    }

    clearTimeout(saveTimer);

    saveTimer = setTimeout(saveCurrentPage, 400);

}

pageTitle?.addEventListener("input", scheduleSave);

pageContent?.addEventListener("input", scheduleSave);


/* ==========================================
   NUOVA PAGINA
========================================== */

function createPage() {

    if (!currentNotebook) return;

    saveCurrentPage();

    currentNotebook.pages.push({

        title: "",
        content: ""

    });

    currentPage = currentNotebook.pages.length - 1;

    saveData();

    renderPage();

    pageTitle?.focus();

}


/* ==========================================
   NAVIGAZIONE PAGINE
========================================== */

function previousPage() {

    if (!currentNotebook) return;

    saveCurrentPage();

    if (currentPage > 0) {

        currentPage--;

        renderPage();

    }

}


function nextPage() {

    if (!currentNotebook) return;

    saveCurrentPage();

    if (currentPage < currentNotebook.pages.length - 1) {

        currentPage++;

        renderPage();

    }

}


/* ==========================================
   CHIUSURA EDITOR
========================================== */

function closeEditor() {

    clearTimeout(saveTimer);

    saveCurrentPage();

    currentNotebook = null;

    if (editorScreen) editorScreen.hidden = true;

    if (homeScreen) homeScreen.hidden = false;

    renderNotebooks(searchInput?.value || "");

}


/* ==========================================
   RICERCA
========================================== */

searchInput?.addEventListener("input", () => {

    renderNotebooks(searchInput.value);

});


/* ==========================================
   BARRA DEGLI STRUMENTI
========================================== */

const toolTabs = document.querySelectorAll(".tool-tab");

const toolPanels = document.querySelectorAll(".tool-panel");

toolTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        const selectedTab = tab.dataset.tab;

        toolTabs.forEach(item => {

            item.classList.remove("active");

        });

        toolPanels.forEach(panel => {

            panel.classList.remove("active");

        });

        tab.classList.add("active");

        document.getElementById(selectedTab)?.classList.add("active");

    });

});


/* ==========================================
   EVENTI PRINCIPALI
========================================== */

addButton?.addEventListener("click", createNotebook);

backButton?.addEventListener("click", closeEditor);

newPageButton?.addEventListener("click", createPage);

previousButton?.addEventListener("click", previousPage);

nextButton?.addEventListener("click", nextPage);


/* ==========================================
   AVVIO MCNOTES
========================================== */

saveData();

renderNotebooks();

console.log("MCNotes avviata correttamente.");


/* ==========================================
   SERVICE WORKER
========================================== */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./sw.js")

            .then(registration => {

                console.log("Service Worker attivo.", registration);

            })

            .catch(error => {

                console.error("Errore Service Worker:", error);

            });

    });

}