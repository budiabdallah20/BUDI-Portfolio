const legacyKey = "budi-ask-history-v1";
const encryptedKey = "budi-ask-history-v2";
let operation: Promise<unknown> = Promise.resolve();

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

function requestResult<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function historyKey(): Promise<CryptoKey> {
  const opening = indexedDB.open("budi-private-chat", 1);
  opening.onupgradeneeded = () => opening.result.createObjectStore("keys");
  const database = await requestResult(opening);
  try {
    const candidate = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const transaction = database.transaction("keys", "readwrite");
    const keys = transaction.objectStore("keys");
    return await new Promise<CryptoKey>((resolve, reject) => {
      let key = candidate;
      const existing = keys.get("history");
      existing.onsuccess = () => {
        if (existing.result) key = existing.result as CryptoKey;
        else keys.add(candidate, "history");
      };
      transaction.oncomplete = () => resolve(key);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

async function save(entries: readonly unknown[]) {
  if (entries.length) {
    const key = await historyKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plain = new TextEncoder().encode(JSON.stringify(entries));
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
    localStorage.setItem(encryptedKey, JSON.stringify({
      iv: Array.from(iv),
      data: toBase64(new Uint8Array(encrypted)),
    }));
  } else {
    localStorage.removeItem(encryptedKey);
  }
  localStorage.removeItem(legacyKey);
}

function queued<T>(task: () => Promise<T>) {
  const next = operation.then(task);
  operation = next.catch(() => undefined);
  return next;
}

export function savePrivateChats(entries: readonly unknown[]) {
  return queued(() => save(entries));
}

export function readPrivateChats<T>(normalize: (value: unknown) => T[]) {
  return queued(async () => {
    const stored = localStorage.getItem(encryptedKey);
    if (stored) {
      const { iv, data } = JSON.parse(stored) as { iv: number[]; data: string };
      const key = await historyKey();
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: Uint8Array.from(iv) }, key, Uint8Array.from(atob(data), char => char.charCodeAt(0)),
      );
      return normalize(JSON.parse(new TextDecoder().decode(plain)));
    }
    const legacy = localStorage.getItem(legacyKey);
    if (!legacy) return [];
    const entries = normalize(JSON.parse(legacy));
    await save(entries);
    return entries;
  });
}
