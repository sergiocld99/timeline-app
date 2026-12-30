import Header from "@/components/layout/Header";
import RouteViewerPageClient from "@/components/pages/RouteViewerPageClient";

type Props = {
  params: Promise<{
    locationAId: string;
    locationBId: string;
  }>;
};

const RouteViewerPage = async ({ params }: Props) => {
  const { locationAId, locationBId } = await params;

  return (
    <>
      <Header />
      <RouteViewerPageClient locationAId={locationAId} locationBId={locationBId} />
    </>
  );
};

export default RouteViewerPage;
