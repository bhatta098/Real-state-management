import { ListingDetail } from "@/components/listing-detail";

export default async function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="min-h-screen bg-[#f0efea]">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-6">
        <ListingDetail id={id} />
      </div>
    </main>
  );
}
