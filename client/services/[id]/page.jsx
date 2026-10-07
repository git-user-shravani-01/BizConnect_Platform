import EntityPage from "@/components/dynamic/EntityPage";

export default async function Page({ params }) {
  const resolvedParams = await params;
  return <EntityPage type="service" id={resolvedParams.id} />;
}
