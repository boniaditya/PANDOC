export const historyChanges = new BroadcastChannel("conversion-history");

let database;

function openDatabase() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("local-pandoc-history", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("conversions", { keyPath: "id", autoIncrement: true });
      request.result.createObjectStore("outputs");
    };
    request.onsuccess = () => {
      const connection = request.result;
      connection.onversionchange = () => {
        connection.close();
        database = undefined;
      };
      resolve(connection);
    };
    request.onerror = () => reject(request.error);
  }).catch(error => {
    database = undefined;
    throw error;
  });
  return database;
}

function read(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function write(update) {
  const db = await openDatabase();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(["conversions", "outputs"], "readwrite");
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
    update(transaction.objectStore("conversions"), transaction.objectStore("outputs"));
  });
  historyChanges.postMessage("changed");
}

export function storeConversion(file, { source, from, to }) {
  const entry = { filename: file.name, source, from, to, createdAt: Date.now() };
  return write((conversions, outputs) => {
    const metadata = conversions.add(entry);
    metadata.onsuccess = () => outputs.add(file, metadata.result);
  });
}

export async function listConversions() {
  const db = await openDatabase();
  return read(db.transaction("conversions").objectStore("conversions").getAll());
}

export async function readOutput(id) {
  const db = await openDatabase();
  return read(db.transaction("outputs").objectStore("outputs").get(id));
}

export function deleteConversion(id) {
  return write((conversions, outputs) => {
    conversions.delete(id);
    outputs.delete(id);
  });
}

export function clearHistory() {
  return write((conversions, outputs) => {
    conversions.clear();
    outputs.clear();
  });
}
