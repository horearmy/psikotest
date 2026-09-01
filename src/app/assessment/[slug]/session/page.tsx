import { AssessmentSessionClient } from "./session-client";

export default async function SessionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <AssessmentSessionClient slug={slug} />;
}
