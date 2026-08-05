export async function register() {
  // Los cron jobs necesitan Prisma/Node.js — no tienen sentido (ni funcionan)
  // en el runtime Edge.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startScheduledJobs } = await import("@/server/jobs/scheduler");
    startScheduledJobs();
  }
}
