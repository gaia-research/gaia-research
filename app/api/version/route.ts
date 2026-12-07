export const dynamic = "force-static";
export const revalidate = false;

export async function GET() {
  const commitSha =
    process.env.WORKERS_CI_COMMIT_SHA?.trim() ||
    process.env.CF_PAGES_COMMIT_SHA?.trim() ||
    process.env.GITHUB_SHA?.trim() ||
    process.env.NEXT_PUBLIC_GIT_COMMIT_SHA?.trim() ||
    "unknown";

  return Response.json(
    {
      commitSha,
      status: "ok",
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
