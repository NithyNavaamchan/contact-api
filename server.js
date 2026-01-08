const express = require("express");
const fs = require("fs");

const app = express();
const PORT = 3000;
const FILE = "contacts.json";

app.use(express.json());

//helpers
const readcontacts = () => {
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE, "utf-8"));
};

const writecontacts = (data) => {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
};

// Get all contacts
app.get("/contacts", (req, res) => {
  res.json(readcontacts());
});

// Get a contact by name
app.get("/contacts/:name", (req, res) => {
  const contacts = readcontacts();
  const contact = contacts.find((c) => c.name === req.params.name);
  if (!contact) {
    return res.status(404).json({ error: "Contact not found" });
  }

  res.json(contact);
});

// Add a new contact
app.post("/contacts", (req, res) => {
  const { name, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: "Name and phone are required" });
  }
  const contacts = readcontacts();
  const existingContact = contacts.find((c) => c.name === name);
  if (existingContact) {
    return res.status(409).json({ error: "Contact already exists" });
  }
  const newContact = {
    id: Date.now().toString(),
    name,
    phone,
  };
  contacts.push(newContact);
  writecontacts(contacts);
  res.status(201).json(newContact);
});

// Delete a contact by name
app.delete("/contacts/:name", (req, res) => {
  const contacts = readcontacts();
  const filteredContacts = contacts.filter((c) => c.name !== req.params.name);
  if (contacts.length === filteredContacts.length) {
    return res.status(404).json({ error: "Contact not found" });
  }

  writecontacts(filteredContacts);
  res.json({ message: "Contact deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
