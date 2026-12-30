"use client";

import CrossForm from "@/components/forms/CrossForm";
import CrossTable from "@/components/tables/CrossTable";
import useCrosses from "@/hooks/useCrosses";

const CrossesPageClient = () => {
  const { crosses, remove } = useCrosses();

  return (
    <main className="py-8 bg-gray-50 dark:bg-gray-900 min-h-screen gap-8 px-8 w-full">
      <div className="flex flex-col lg:flex-row gap-8 mx-auto">
        <div className="w-full lg:w-1/3">
          <CrossForm />
        </div>
        <div className="hidden lg:block w-2/3">
          <CrossTable data={crosses} deleteFn={remove} />
        </div>
        <div className="lg:hidden w-full">
          <CrossTable data={crosses} deleteFn={remove} isMobile />
        </div>
      </div>
    </main>
  );
};

export default CrossesPageClient;
