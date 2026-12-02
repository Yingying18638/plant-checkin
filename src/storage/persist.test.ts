import { describe, expect, it } from 'vitest';

import { requestPersistentStorage } from './persist';

function navigatorWith(persist: () => Promise<boolean>) {
  return { storage: { persist } } as unknown as Pick<Navigator, 'storage'>;
}

describe('requestPersistentStorage', () => {
  it('reports what the browser granted', async () => {
    await expect(requestPersistentStorage(navigatorWith(async () => true))).resolves.toBe(true);
    await expect(requestPersistentStorage(navigatorWith(async () => false))).resolves.toBe(false);
  });

  it('treats a missing API or a failure as not granted', async () => {
    await expect(requestPersistentStorage(undefined)).resolves.toBe(false);
    await expect(requestPersistentStorage({} as Pick<Navigator, 'storage'>)).resolves.toBe(false);
    await expect(
      requestPersistentStorage(
        navigatorWith(async () => {
          throw new Error('denied');
        }),
      ),
    ).resolves.toBe(false);
  });
});
