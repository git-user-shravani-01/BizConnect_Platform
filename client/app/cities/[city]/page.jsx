import CityPage from "@/components/dynamic/CityPage";

export default async function Page({ params }) {
  const resolvedParams = await params;
  return <CityPage city={decodeURIComponent(resolvedParams.city)} />;
}
