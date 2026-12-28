type Data = Record<string, unknown>;

/** Just enough of Firestore, in memory, for the API routes. Tests never reach the real database. */
export function createFakeDb() {
  const store = new Map<string, Map<string, Data>>();
  let nextId = 1;
  const rows = (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    return store.get(name)!;
  };

  const docRef = (name: string, id: string) => ({
    id,
    get: async () => ({ id, exists: rows(name).has(id), data: () => rows(name).get(id) }),
    set: async (data: Data) => void rows(name).set(id, { ...data }),
    update: async (data: Data) => void rows(name).set(id, { ...rows(name).get(id), ...data }),
    delete: async () => void rows(name).delete(id),
  });
  type Ref = ReturnType<typeof docRef>;

  const query = (name: string, filters: ((data: Data) => boolean)[] = []) => ({
    where: (field: string, _op: ">=", value: string) =>
      query(name, [...filters, (data) => String(data[field]) >= value]),
    orderBy: () => query(name, filters),
    limit: () => query(name, filters),
    get: async () => {
      const docs = [...rows(name)]
        .filter(([, data]) => filters.every((filter) => filter(data)))
        .map(([id, data]) => ({ id, data: () => data }));
      return { docs, size: docs.length, empty: docs.length === 0 };
    },
  });

  return {
    rows,
    reset: () => store.clear(),
    collection: (name: string) => ({
      ...query(name),
      doc: (id: string) => docRef(name, id),
      add: async (data: Data) => docRef(name, `auto-${nextId++}`).set(data),
    }),
    runTransaction: <T>(
      run: (transaction: {
        get: (ref: Ref) => ReturnType<Ref["get"]>;
        set: (ref: Ref, data: Data) => void;
        update: (ref: Ref, data: Data) => void;
        delete: (ref: Ref) => void;
      }) => Promise<T>,
    ) =>
      run({
        get: (ref) => ref.get(),
        set: (ref, data) => void ref.set(data),
        update: (ref, data) => void ref.update(data),
        delete: (ref) => void ref.delete(),
      }),
  };
}
