/* MCNOTES - SISTEMA PRINCIPALE */
const grid = document.getElementById("notebookGrid");
const addButton = document.getElementById("addNotebook");
const searchInput = document.querySelector(".search input");
const homeScreen = document.getElementById("homeScreen");
const editorScreen = document.getElementById("editorScreen");
const editorTitle = document.getElementById("editorTitle");
const pageTitle = document.getElementById("pageTitle");
const pageContent = document.getElementById("pageContent");
const pageNumber = document.getElementById("pageNumber");
const saveStatus = document.getElementById("saveStatus");
const backButton = document.getElementById("backButton");
const previousButton = document.getElementById("previousPage");
const nextButton = document.getElementById("nextPage");
const newPageButton = document.getElementById("newPage");

const STORAGE_KEY = "mcnotes_notebooks";
const colors = ["green", "blue", "red", "purple"];
const STARTER_NOTEBOOK_NAMES = ["Matematica", "Scienze", "Storia", "Italiano"];

let notebooks = loadNotebooks();
let currentNotebook = null;
let currentPage = 0;
let saveTimer = null;

/* CARICAMENTO DATI */

function loadNotebooks() {
    let data = [];

    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        data = stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Errore lettura quaderni:", error);
    }

    if (!Array.isArray(data)) data = [];

    return data.filter(book => book && typeof book === "object").map(book => {
        let pages = Array.isArray(book.pages) ? book.pages : [];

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
            pages: pages.map(page => ({
                title: page?.title || "",
                content: page?.content || ""
            }))
        };

        delete result.notes;
        return result;

    }).filter(book => {
        const starter = STARTER_NOTEBOOK_NAMES.includes(book.name);

        const hasContent = book.pages.some(page =>
            page.title.trim() !== "" || page.content.trim() !== ""
        );

        return !(starter && !hasContent);
    });
}

/* SALVATAGGIO */

function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(notebooks)
    );
}

/* QUADERNI */

function renderNotebooks(filter = "") {
    if (!grid) return;

    grid.innerHTML = "";

    const query = filter.trim().toLowerCase();

    notebooks
        .filter(book => book.name.toLowerCase().includes(query))
        .forEach(book => {

            const index = notebooks.indexOf(book);

            const card = document.createElement("article");
            card.className = `notebook ${colors[index % colors.length]}`;

            const icon = document.createElement("span");
            icon.className = "book-icon";
            icon.textContent = "📗";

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

/* CREAZIONE QUADERNO */

function createNotebook() {
    const name = prompt("Nome del nuovo quaderno:");

    if (!name || !name.trim()) return;

    const book = {
        id: Date.now(),
        name: name.trim(),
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

/* APERTURA QUADERNO */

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

/* VISUALIZZAZIONE PAGINA */

function renderPage() {
    if (!currentNotebook) return;

    const page = currentNotebook.pages[currentPage];

    if (!page) return;

    if (pageTitle) pageTitle.value = page.title;
    if (pageContent) pageContent.value = page.content;

    if (pageNumber) {
        pageNumber.textContent = currentPage + 1;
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

/* SALVATAGGIO PAGINA */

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

/* SALVATAGGIO AUTOMATICO */

function scheduleSave() {
    if (saveStatus) {
        saveStatus.textContent = "Salvataggio in corso...";
    }

    clearTimeout(saveTimer);

    saveTimer = setTimeout(saveCurrentPage, 400);
}

pageTitle?.addEventListener("input", scheduleSave);
pageContent?.addEventListener("input", scheduleSave);

/* NUOVA PAGINA */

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

/* NAVIGAZIONE PAGINE */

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

/* CHIUSURA EDITOR */

function closeEditor() {
    clearTimeout(saveTimer);

    saveCurrentPage();

    currentNotebook = null;

    if (editorScreen) editorScreen.hidden = true;
    if (homeScreen) homeScreen.hidden = false;

    renderNotebooks(searchInput?.value || "");
}

/* RICERCA */

searchInput?.addEventListener("input", () => {
    renderNotebooks(searchInput.value);
});

/* BARRA DEGLI STRUMENTI */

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

/* EVENTI PRINCIPALI */

addButton?.addEventListener("click", createNotebook);
backButton?.addEventListener("click", closeEditor);
newPageButton?.addEventListener("click", createPage);
previousButton?.addEventListener("click", previousPage);
nextButton?.addEventListener("click", nextPage);

/* AVVIO */

saveData();
renderNotebooks();

console.log("MCNotes avviata correttamente.");

/* SERVICE WORKER */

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