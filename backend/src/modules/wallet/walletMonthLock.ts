/**
 * Per-user/month in-process mutex.
 *
 * This serializes expense balance-check+insert against month finalization when
 * running a single backend process (the usual local development setup). It is
 * not a distributed lock; multi-instance deployments should use MongoDB
 * transactions on a replica set or a persisted atomic reservation design.
 */
const queues = new Map<string, Promise<void>>();

export async function withWalletMonthLock<T>(
  userId: string,
  month: string,
  operation: () => Promise<T>,
): Promise<T> {
  const key = `${userId}:${month}`;
  const previous = queues.get(key) ?? Promise.resolve();

  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const queued = previous.then(() => current);
  queues.set(key, queued);

  await previous;
  try {
    return await operation();
  } finally {
    release();
    if (queues.get(key) === queued) queues.delete(key);
  }
}
