import PagePlaceholder from "@/components/page-placeholder";

// The dashboard placeholder reads route params and renders the auth-aware
// shell, so this segment is allowed to block prerendering (Next 16 `instant`
// route config — see node_modules/next/dist/docs/.../instant.md).
export const instant = false;

/**
 * Catch-all for dashboard sub-routes that have not been built yet.
 * Concrete routes (e.g. /dashboard/user) take precedence over this one,
 * so pages added in the dashboard phase replace these placeholders
 * automatically.
 */
export default function DashboardPlaceholderPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return <DashboardPlaceholderInner params={params} />;
}

async function DashboardPlaceholderInner({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = `/dashboard/${slug.join("/")}`;

  return (
    <PagePlaceholder
      title="Dashboard section"
      description={`The page ${path} is part of the dashboard phase and will be available shortly.`}
      backHref="/"
    />
  );
}
