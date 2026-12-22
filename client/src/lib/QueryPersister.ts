import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';

export const QueryPersister = createAsyncStoragePersister({
  storage: window.localStorage,
});
