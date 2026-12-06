// Work that should not hold up a response, such as sending an email. Tests wait for it with settled().

const pending = new Set<Promise<unknown>>();

export function inBackground(task: Promise<unknown>): void {
  const tracked: Promise<unknown> = task
    .catch((e) => console.error('Background task failed', e))
    .finally(() => pending.delete(tracked));
  pending.add(tracked);
}

export async function settled(): Promise<void> {
  while (pending.size) await Promise.allSettled([...pending]);
}
