import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import type { ImportJobPayload } from './import.types';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const importQueue = new Queue<ImportJobPayload>('csv-imports', { connection });

export async function enqueueImportJob(payload: ImportJobPayload): Promise<string> {
  const job = await importQueue.add('process-csv', payload, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 500 },
  });
  return job.id!;
}
