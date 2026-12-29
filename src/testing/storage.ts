/**
 * Node has a localStorage of its own that is empty unless it is given a file, and it hides the one
 * of the pretend browser the tests run in. This is a plain one, kept in memory.
 */
const items = new Map<string, string>();

const storage: Storage = {
  get length() {
    return items.size;
  },
  clear: () => items.clear(),
  getItem: (key) => items.get(key) ?? null,
  key: (index) => [...items.keys()][index] ?? null,
  removeItem: (key) => void items.delete(key),
  setItem: (key, value) => void items.set(key, String(value)),
};

Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
