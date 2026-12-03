
// College Event Management System

let events = JSON.parse(localStorage.getItem("events")) || [];
let students = JSON.parse(localStorage.getItem("students")) || [];

// Save data in browser
function saveData() {
    localStorage.setItem("events", JSON.stringify(events));
    localStorage.setItem("students", JSON.stringify(students));
}

// Create table cell
function createCell(text) {
    const td = document.createElement("td");
    td.textContent = text;
    return td;
}

// Create action button
function createDeleteButton(callback) {
    const button = document.createElement("button");
    button.textContent = "Delete";
    button.className = "delete-btn";
    button.addEventListener("click", callback);
    return button;
}

// Add event
document.getElementById("eventForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("eventName").value.trim();
    const date = document.getElementById("eventDate").value;
    const budget = Number(document.getElementById("eventBudget").value);

    if (!name || !date || !Number.isFinite(budget) || budget < 0) {
        alert("Please enter valid event details.");
        return;
    }

    events.push({
        id: crypto.randomUUID(),
        name,
        date,
        budget
    });

    saveData();
    this.reset();
    displayAll();
});

// Add student
document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const email = document.getElementById("studentEmail").value.trim();
    const eventId = document.getElementById("studentEvent").value;

    const selectedEvent = events.find(event => event.id === eventId);

    if (!name || !email || !selectedEvent) {
        alert("Please enter valid student details and select an event.");
        return;
    }

    const alreadyRegistered = students.some(student =>
        student.email.toLowerCase() === email.toLowerCase() &&
        student.eventId === eventId
    );

    if (alreadyRegistered) {
        alert("This student is already registered for this event.");
        return;
    }

    students.push({
        id: crypto.randomUUID(),
        name,
        email,
        eventId
    });

    saveData();
    this.reset();
    displayAll();
});

// Display events
function displayEvents() {
    const list = document.getElementById("eventList");
    list.replaceChildren();

    events.forEach(event => {
        const row = document.createElement("tr");

        row.appendChild(createCell(event.name));
        row.appendChild(createCell(event.date));
        row.appendChild(createCell("₹" + event.budget.toLocaleString("en-IN")));

        const actionCell = document.createElement("td");

        actionCell.appendChild(createDeleteButton(() => {
            const confirmed = confirm(
                "Delete this event? Its student registrations will also be removed."
            );

            if (!confirmed) return;

            events = events.filter(item => item.id !== event.id);
            students = students.filter(item => item.eventId !== event.id);

            saveData();
            displayAll();
        }));

        row.appendChild(actionCell);
        list.appendChild(row);
    });
}

// Display students
function displayStudents() {
    const list = document.getElementById("studentList");
    list.replaceChildren();

    students.forEach(student => {
        const event = events.find(item => item.id === student.eventId);

        const row = document.createElement("tr");

        row.appendChild(createCell(student.name));
        row.appendChild(createCell(student.email));
        row.appendChild(createCell(event ? event.name : "Event removed"));

        const actionCell = document.createElement("td");

        actionCell.appendChild(createDeleteButton(() => {
            students = students.filter(item => item.id !== student.id);
            saveData();
            displayAll();
        }));

        row.appendChild(actionCell);
        list.appendChild(row);
    });
}

// Update event dropdown
function updateEventDropdown() {
    const dropdown = document.getElementById("studentEvent");
    const previousValue = dropdown.value;

    dropdown.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select Event";
    dropdown.appendChild(defaultOption);

    events.forEach(event => {
        const option = document.createElement("option");
        option.value = event.id;
        option.textContent = event.name;
        dropdown.appendChild(option);
    });

    if (events.some(event => event.id === previousValue)) {
        dropdown.value = previousValue;
    }
}

// Update dashboard
function updateDashboard() {
    const totalBudget = events.reduce(
        (sum, event) => sum + event.budget, 0
    );

    document.getElementById("totalEvents").textContent = events.length;

    document.getElementById("totalStudents").textContent = students.length;

    document.getElementById("totalBudget").textContent =
        "₹" + totalBudget.toLocaleString("en-IN");

    document.getElementById("budgetDisplay").textContent =
        "₹" + totalBudget.toLocaleString("en-IN");
}

// Refresh complete dashboard
function displayAll() {
    displayEvents();
    displayStudents();
    updateEventDropdown();
    updateDashboard();
}

// Initial load
displayAll();
