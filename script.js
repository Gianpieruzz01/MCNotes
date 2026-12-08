
/* =================================
   MCNOTES - FUNZIONI PRINCIPALI
   ================================= */

   const notebookGrid = document.getElementById("notebookGrid");
   const addNotebookButton = document.getElementById("addNotebook");
   const searchInput = document.querySelector(".search input");

   // Colori disponibili per i nuovi quaderni
   const notebookColors = [
     "green",
       "blue",
         "red",
           "purple"
           ];

           // Aggiunge un nuovo quaderno
           function addNotebook() {
             const name = prompt("Come vuoi chiamare il nuovo quaderno?");

               if (!name || !name.trim()) return;

                 const notebook = document.createElement("article");

                   const color =
                       notebookColors[
                             notebookGrid.children.length % notebookColors.length
                                 ];

                                   notebook.className = `notebook ${color}`;

                                     notebook.innerHTML = `
                                         <span class="book-icon">📗</span>
                                             <h3></h3>
                                                 <p>0 appunti</p>
                                                   `;

                                                     notebook.querySelector("h3").textContent = name.trim();

                                                       notebookGrid.appendChild(notebook);
                                                       }

                                                       // Cerca un quaderno
                                                       function searchNotebooks() {
                                                         const search = searchInput.value.toLowerCase().trim();

                                                           const notebooks = notebookGrid.querySelectorAll(".notebook");

                                                             notebooks.forEach(notebook => {
                                                                 const name = notebook.querySelector("h3")
                                                                       .textContent.toLowerCase();

                                                                           notebook.style.display = name.includes(search)
                                                                                 ? ""
                                                                                       : "none";
                                                                                         });
                                                                                         }

                                                                                         // Eventi
                                                                                         addNotebookButton.addEventListener("click", addNotebook);
                                                                                         searchInput.addEventListener("input", searchNotebooks);

                                                                                         // Messaggio iniziale
                                                                                         console.log("MCNotes è stata avviata correttamente!");
                                                                                         