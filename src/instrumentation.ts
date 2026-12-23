export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.SEO_EXTERNAL_CRON !== "1") {
    const { startSeoDailyScheduler } = await import("@/lib/seoScheduler");
    const { startSeoIndexScheduler } = await import("@/lib/seoIndexScheduler");
    startSeoDailyScheduler();
    startSeoIndexScheduler();
  }
}
