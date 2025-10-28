import { db } from "./db.js";

console.log("Clearing tracker data...");

// Clear all tracker data but keep device records
db.exec(`
  DELETE FROM tracker_data;
  DELETE FROM sqlite_sequence WHERE name='tracker_data';
`);

console.log("✓ Tracker data cleared");
console.log("✓ Device records preserved");

db.close();
