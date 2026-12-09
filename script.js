/* =====================================
   MCNOTES - SISTEMA PRINCIPALE
   ===================================== */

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

   let notebooks = loadNotebooks();
   let currentNotebook = null;
   let currentPage = 0;
   let saveTimer = null;


   /* CARICAMENTO DATI */

   function loadNotebooks() {
     let data;

       try {
           data = JSON.parse(localStorage.getItem(STORAGE_KEY));
             } catch {
                 data = null;
                   }

                     if (!Array.isArray(data)) {
                         return [
                               { id: 1, name: "Matematica", pages: [] },
                                     { id: 2, name: "Scienze", pages: [] },
                                           { id: 3, name: "Storia", pages: [] },
                                                 { id: 4, name: "Italiano", pages: [] }
                                                     ];
                                                       }

                                                         return data.map(book => {
                                                             if (!Array.isArray(book.pages)) {
                                                                   book.pages = (book.notes || []).map(note => ({
                                                                           title: note.title || "",
                                                                                   content: note.content || ""
                                                                                         }));
                                                                                             }

                                                                                                 delete book.notes;
                                                                                                     return book;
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
                                                                                                                     grid.innerHTML = "";

                                                                                                                       notebooks
                                                                                                                           .filter(book =>
                                                                                                                                 book.name.toLowerCase().includes(filter)
                                                                                                                                     )
                                                                                                                                         .forEach((book, index) => {

                                                                                                                                               const card = document.createElement("article");
                                                                                                                                                     card.className =
                                                                                                                                                             `notebook ${colors[index % colors.length]}`;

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
                                                                                                                                                                                                                                                             pages: [{ title: "", content: "" }]
                                                                                                                                                                                                                                                               };

                                                                                                                                                                                                                                                                 notebooks.push(book);

                                                                                                                                                                                                                                                                   saveData();
                                                                                                                                                                                                                                                                     renderNotebooks();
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
                                                                                                                                                                                                                                                                                                   }

                                                                                                                                                                                                                                                                                                     currentPage = 0;

                                                                                                                                                                                                                                                                                                       homeScreen.hidden = true;
                                                                                                                                                                                                                                                                                                         editorScreen.hidden = false;

                                                                                                                                                                                                                                                                                                           editorTitle.textContent = currentNotebook.name;

                                                                                                                                                                                                                                                                                                             renderPage();
                                                                                                                                                                                                                                                                                                             }


                                                                                                                                                                                                                                                                                                             /* VISUALIZZAZIONE PAGINA */

                                                                                                                                                                                                                                                                                                             function renderPage() {
                                                                                                                                                                                                                                                                                                               const page = currentNotebook.pages[currentPage];

                                                                                                                                                                                                                                                                                                                 pageTitle.value = page.title;
                                                                                                                                                                                                                                                                                                                   pageContent.value = page.content;

                                                                                                                                                                                                                                                                                                                     pageNumber.textContent = currentPage + 1;

                                                                                                                                                                                                                                                                                                                       previousButton.disabled = currentPage === 0;

                                                                                                                                                                                                                                                                                                                         nextButton.disabled =
                                                                                                                                                                                                                                                                                                                             currentPage === currentNotebook.pages.length - 1;

                                                                                                                                                                                                                                                                                                                               saveStatus.textContent = "Salvataggio automatico attivo";
                                                                                                                                                                                                                                                                                                                               }


                                                                                                                                                                                                                                                                                                                               /* SALVATAGGIO PAGINA */

                                                                                                                                                                                                                                                                                                                               function saveCurrentPage() {
                                                                                                                                                                                                                                                                                                                                 if (!currentNotebook) return;

                                                                                                                                                                                                                                                                                                                                   const page = currentNotebook.pages[currentPage];

                                                                                                                                                                                                                                                                                                                                     page.title = pageTitle.value;
                                                                                                                                                                                                                                                                                                                                       page.content = pageContent.value;

                                                                                                                                                                                                                                                                                                                                         saveData();

                                                                                                                                                                                                                                                                                                                                           renderNotebooks(searchInput.value.toLowerCase());

                                                                                                                                                                                                                                                                                                                                             saveStatus.textContent = "✓ Modifiche salvate";
                                                                                                                                                                                                                                                                                                                                             }


                                                                                                                                                                                                                                                                                                                                             /* SALVATAGGIO AUTOMATICO */

                                                                                                                                                                                                                                                                                                                                             function scheduleSave() {
                                                                                                                                                                                                                                                                                                                                               saveStatus.textContent = "Salvataggio in corso...";

                                                                                                                                                                                                                                                                                                                                                 clearTimeout(saveTimer);

                                                                                                                                                                                                                                                                                                                                                   saveTimer = setTimeout(() => {
                                                                                                                                                                                                                                                                                                                                                       saveCurrentPage();
                                                                                                                                                                                                                                                                                                                                                         }, 400);
                                                                                                                                                                                                                                                                                                                                                         }

                                                                                                                                                                                                                                                                                                                                                         pageTitle.addEventListener("input", scheduleSave);
                                                                                                                                                                                                                                                                                                                                                         pageContent.addEventListener("input", scheduleSave);


                                                                                                                                                                                                                                                                                                                                                         /* NUOVA PAGINA */

                                                                                                                                                                                                                                                                                                                                                         function createPage() {
                                                                                                                                                                                                                                                                                                                                                           saveCurrentPage();

                                                                                                                                                                                                                                                                                                                                                             currentNotebook.pages.push({
                                                                                                                                                                                                                                                                                                                                                                 title: "",
                                                                                                                                                                                                                                                                                                                                                                     content: ""
                                                                                                                                                                                                                                                                                                                                                                       });

                                                                                                                                                                                                                                                                                                                                                                         currentPage = currentNotebook.pages.length - 1;

                                                                                                                                                                                                                                                                                                                                                                           saveData();
                                                                                                                                                                                                                                                                                                                                                                             renderPage();

                                                                                                                                                                                                                                                                                                                                                                               pageTitle.focus();
                                                                                                                                                                                                                                                                                                                                                                               }


                                                                                                                                                                                                                                                                                                                                                                               /* NAVIGAZIONE PAGINE */

                                                                                                                                                                                                                                                                                                                                                                               function previousPage() {
                                                                                                                                                                                                                                                                                                                                                                                 saveCurrentPage();

                                                                                                                                                                                                                                                                                                                                                                                   if (currentPage > 0) {
                                                                                                                                                                                                                                                                                                                                                                                       currentPage--;
                                                                                                                                                                                                                                                                                                                                                                                           renderPage();
                                                                                                                                                                                                                                                                                                                                                                                             }
                                                                                                                                                                                                                                                                                                                                                                                             }

                                                                                                                                                                                                                                                                                                                                                                                             function nextPage() {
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

                                                                                                                                                                                                                                                                                                                                                                                                                   editorScreen.hidden = true;
                                                                                                                                                                                                                                                                                                                                                                                                                     homeScreen.hidden = false;

                                                                                                                                                                                                                                                                                                                                                                                                                       renderNotebooks(searchInput.value.toLowerCase());
                                                                                                                                                                                                                                                                                                                                                                                                                       }


                                                                                                                                                                                                                                                                                                                                                                                                                       /* RICERCA */

                                                                                                                                                                                                                                                                                                                                                                                                                       searchInput.addEventListener("input", () => {
                                                                                                                                                                                                                                                                                                                                                                                                                         renderNotebooks(searchInput.value.toLowerCase());
                                                                                                                                                                                                                                                                                                                                                                                                                         });


                                                                                                                                                                                                                                                                                                                                                                                                                         /* =====================================
                                                                                                                                                                                                                                                                                                                                                                                                                            BARRA DEGLI STRUMENTI
                                                                                                                                                                                                                                                                                                                                                                                                                            ===================================== */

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

                                                                                                                                                                                                                                                                                                                                                                                                                                                                      const selectedPanel =
                                                                                                                                                                                                                                                                                                                                                                                                                                                                            document.getElementById(selectedTab);

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                if (selectedPanel) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      selectedPanel.classList.add("active");
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            });

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            });


                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            /* EVENTI PRINCIPALI */

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            addButton.addEventListener("click", createNotebook);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            backButton.addEventListener("click", closeEditor);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            newPageButton.addEventListener("click", createPage);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            previousButton.addEventListener("click", previousPage);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            nextButton.addEventListener("click", nextPage);


                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            /* AVVIO */

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            saveData();
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            renderNotebooks();

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            console.log("MCNotes avviata correttamente!");
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            // REGISTRAZIONE SERVICE WORKER MCNOTES
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(registration => {
                console.log("MCNotes: modalità offline attivata!", registration);
            })
            .catch(error => {
                console.error("Errore Service Worker:", error);
            });
    });
}