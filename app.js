// === Constants ===
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "2506-ct-web-pt"; // Replace with your actual cohort name
const API = BASE + "/" + COHORT;

// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

// === API Actions ===

/** Get all parties */
async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();
    parties = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Get single party by ID */
async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Create a new party */
async function createParty(partyData) {
  try {
    const response = await fetch(API + "/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(partyData),
    });
    if (!response.ok) throw new Error("Failed to create party");
    await getParties(); // Refresh list
  } catch (e) {
    console.error(e);
  }
}

/** Delete the selected party */
async function deleteParty(id) {
  try {
    const response = await fetch(API + "/events/" + id, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete party");
    selectedParty = null; // Clear selection
    await getParties(); // Refresh list
  } catch (e) {
    console.error(e);
  }
}

/** Get RSVPs */
async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();
    rsvps = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Get Guests */
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

// === Components ===

/** Form to create a new party */
function CreatePartyForm() {
  const form = document.createElement("form");
  form.innerHTML = `
    <h3>Create a New Party</h3>
    <label>
      Name:
      <input type="text" name="name" required>
    </label>
    <label>
      Description:
      <textarea name="description" required></textarea>
    </label>
    <label>
      Date:
      <input type="datetime-local" name="date" required>
    </label>
    <label>
      Location:
      <input type="text" name="location" required>
    </label>
    <button type="submit">Add Party</button>
  `;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const newParty = {
      name: formData.get("name"),
      description: formData.get("description"),
      date: formData.get("date"),
      location: formData.get("location"),
    };
    await createParty(newParty);
    form.reset();
  });

  return form;
}

/** Party List Item */
function PartyListItem(party) {
  const li = document.createElement("li");
  if (party.id === selectedParty?.id) li.classList.add("selected");
  li.innerHTML = `<a href="#selected">${party.name}</a>`;
  li.addEventListener("click", () => getParty(party.id));
  return li;
}

/** List of all parties */
function PartyList() {
  const ul = document.createElement("ul");
  ul.classList.add("parties");
  const listItems = parties.map(PartyListItem);
  ul.replaceChildren(...listItems);
  return ul;
}

/** Details for selected party */
function SelectedParty() {
  const section = document.createElement("section");
  if (!selectedParty) {
    section.textContent = "Please select a party to see details.";
    return section;
  }

  section.innerHTML = `
    <h3>${selectedParty.name} #${selectedParty.id}</h3>
    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>
    <address>${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
    <GuestList></GuestList>
    <button class="delete-btn">Delete Party</button>
  `;

  section.querySelector("GuestList").replaceWith(GuestList());

  // Add delete functionality
  section.querySelector(".delete-btn").addEventListener("click", () => {
    if (confirm("Are you sure you want to delete this party?")) {
      deleteParty(selectedParty.id);
    }
  });

  return section;
}

/** List guests attending the selected party */
function GuestList() {
  const ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id
    )
  );
  const guestElements = guestsAtParty.map((guest) => {
    const li = document.createElement("li");
    li.textContent = guest.name;
    return li;
  });
  ul.replaceChildren(...guestElements);
  return ul;
}

// === Render ===
function render() {
  const app = document.querySelector("#app");
  app.innerHTML = `
    <h1>Party Planner</h1>
    <main>
      <section id="form-section"></section>
      <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
    </main>
  `;

  app.querySelector("#form-section").appendChild(CreatePartyForm());
  app.querySelector("PartyList").replaceWith(PartyList());
  app.querySelector("SelectedParty").replaceWith(SelectedParty());
}

// === Init ===
async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();
