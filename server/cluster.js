import cluster from 'node:cluster';
import os from 'node:os';

const numWorkers = Number(process.env.WEB_CONCURRENCY || Math.min(os.cpus().length, 8));

if (cluster.isPrimary) {
  console.log(`Primary ${process.pid} starting ${numWorkers} worker processes for 10,000+ user scale...`);
  for (let i = 0; i < numWorkers; i++) {
    cluster.fork();
  }
  cluster.on('exit', (worker) => {
    console.warn(`Worker ${worker.process.pid} exited; spawning replacement...`);
    cluster.fork();
  });
} else {
  await import('./index.js');
}
