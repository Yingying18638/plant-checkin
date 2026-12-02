/** Asks the browser not to evict our storage; a refusal or a missing API just means "not granted". */
export async function requestPersistentStorage(nav: Pick<Navigator, 'storage'> | undefined): Promise<boolean> {
  try {
    return (await nav?.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
