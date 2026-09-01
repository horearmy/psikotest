import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AssessmentCard } from "@/components/assessment/assessment-card";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold capitalize">Category: {slug}</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AssessmentCard slug="cfit-sample" category={slug} name="Sample Assessment" purpose="Placeholder filtered by category" />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
