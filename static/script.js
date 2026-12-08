
let emailCount = 0;
let phoneCount = 0;


// Common API request function

async function api(url, method = "GET", data = null) {

    const options = { method: method };

    if (data !== null) {

        options.headers = {
            "Content-Type": "application/json"
        };

        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Request failed");
    }

    return result;
}


// Display selected menu section

function showSection(sectionId) {

    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(sectionId)
            .classList.add("active");

    document.querySelectorAll(".sidebar button").forEach(button => {

        button.classList.remove("active-nav");

        if (button.getAttribute("onclick") ===
            "showSection('" + sectionId + "')") {

            button.classList.add("active-nav");
        }
    });

    if (sectionId === "display") {
        displayContacts();
    }

    if (sectionId === "delete") {
        loadDeleteContacts();
    }

    if (sectionId === "dashboard") {
        updateDashboard();
    }
}


// Display success or error message

function showMessage(id, message, valid) {

    const element = document.getElementById(id);

    element.textContent = message;

    element.className = valid
        ? "result success"
        : "result error";
}


// Validate email

async function validateEmail() {

    const email = document.getElementById("emailInput").value;

    try {

        const result = await api("/validate-email", "POST", {
            email: email
        });

        showMessage(
            "emailResult",
            result.message,
            result.valid
        );

        emailCount++;

    } catch (error) {

        showMessage("emailResult", error.message, false);
    }
}


// Validate phone

async function validatePhone() {

    const phone = document.getElementById("phoneInput").value;

    try {

        const result = await api("/validate-phone", "POST", {
            phone: phone
        });

        showMessage(
            "phoneResult",
            result.message,
            result.valid
        );

        phoneCount++;

    } catch (error) {

        showMessage("phoneResult", error.message, false);
    }
}


// Add contact

async function addContact() {

    const name =
        document.getElementById("name").value;

    const email =
        document.getElementById("contactEmail").value;

    const phone =
        document.getElementById("contactPhone").value;

    try {

        const result = await api("/contacts", "POST", {
            name: name,
            email: email,
            phone: phone
        });

        showMessage("addResult", result.message, true);

        document.getElementById("name").value = "";
        document.getElementById("contactEmail").value = "";
        document.getElementById("contactPhone").value = "";

        updateDashboard();

    } catch (error) {

        showMessage("addResult", error.message, false);
    }
}


// Generate contact table

function renderTable(contacts, elementId, allowDelete = false) {

    const container = document.getElementById(elementId);

    container.replaceChildren();

    if (contacts.length === 0) {

        container.textContent = "No contacts found.";

        return;
    }

    const table = document.createElement("table");
    const header = table.insertRow();

    const columns = ["ID", "Name", "Email", "Phone"];

    if (allowDelete) {
        columns.push("Action");
    }

    columns.forEach(column => {

        const th = document.createElement("th");

        th.textContent = column;

        header.appendChild(th);
    });

    contacts.forEach(contact => {

        const row = table.insertRow();

        [
            contact.id,
            contact.name,
            contact.email,
            contact.phone
        ].forEach(value => {

            const cell = row.insertCell();

            cell.textContent = value;
        });

        if (allowDelete) {

            const cell = row.insertCell();

            const button = document.createElement("button");

            button.textContent = "Delete";

            button.className = "delete-btn";

            button.onclick = () => deleteContact(contact.id);

            cell.appendChild(button);
        }
    });

    container.appendChild(table);
}


// Display all contacts

async function displayContacts() {

    try {

        const contacts = await api("/contacts");

        renderTable(contacts, "contactTable");

    } catch (error) {

        document.getElementById("contactTable")
                .textContent = error.message;
    }
}


// Search contact

async function searchContact() {

    const query =
        document.getElementById("searchInput").value;

    try {

        const contacts = await api(
            "/search?q=" + encodeURIComponent(query)
        );

        renderTable(contacts, "searchResults");

    } catch (error) {

        document.getElementById("searchResults")
                .textContent = error.message;
    }
}


// Load contacts for deletion

async function loadDeleteContacts() {

    try {

        const contacts = await api("/contacts");

        renderTable(contacts, "deleteResults", true);

    } catch (error) {

        showMessage("deleteResult", error.message, false);
    }
}


// Delete contact

async function deleteContact(id) {

    if (!confirm("Are you sure you want to delete this contact?")) {
        return;
    }

    try {

        const result = await api(
            "/contacts/" + id,
            "DELETE"
        );

        showMessage("deleteResult", result.message, true);

        loadDeleteContacts();

        updateDashboard();

    } catch (error) {

        showMessage("deleteResult", error.message, false);
    }
}


// Update dashboard statistics

async function updateDashboard() {

    try {

        const contacts = await api("/contacts");

        document.getElementById("totalContacts")
                .textContent = contacts.length;

        document.getElementById("emailCount")
                .textContent = emailCount;

        document.getElementById("phoneCount")
                .textContent = phoneCount;

    } catch (error) {

        console.error(error);
    }
}


// Exit application

function exitApp() {

    if (confirm("Do you want to exit the application?")) {

        showSection("exit");

        document.querySelectorAll(".sidebar button")
                .forEach(button => {

                    button.disabled = true;
                });
    }
}


// Restart application

function restartApp() {

    emailCount = 0;
    phoneCount = 0;

    document.querySelectorAll(".sidebar button")
            .forEach(button => {

                button.disabled = false;
            });

    document.querySelectorAll("input").forEach(input => {
        input.value = "";
    });

    document.querySelectorAll(".result").forEach(result => {
        result.textContent = "";
        result.className = "result";
    });

    document.getElementById("searchResults").replaceChildren();

    showSection("dashboard");
}


// Initialize dashboard

showSection("dashboard");
