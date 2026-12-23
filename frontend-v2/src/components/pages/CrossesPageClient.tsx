"use client";

import type { CheckedState } from "@radix-ui/react-checkbox";
import type { Dispatch, SetStateAction } from "react"
import type { Cross } from "@/types/cross";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

import CrossForm from "@/components/forms/CrossForm";
import CrossTable from "@/components/tables/CrossTable";
import TravelTable from "@/components/tables/TravelTable";
import useCrosses from "@/hooks/useCrosses";
import useTravels from "@/hooks/useTravels";
import { getApiErrorMessage } from "@/utils/apiError";

const CrossesPageClient = () => {
  const t = useTranslations("Crosses");
  const { crosses, remove } = useCrosses();
  const { travels: travelsData, error, loading, refetch: refetchTravels, retry, updateTravel } = useTravels();
  const [orCrosses, setOrCrosses] = useState<Cross[]>([]);
  const [editCrosses, setEditCrosses] = useState<Cross[]>([]);

  const { travels, stats } = travelsData;

  const updateSet = (checked: CheckedState, item: Cross, setFn: Dispatch<SetStateAction<Cross[]>>) => {
    if (checked === true) {
      setFn(prev => [...prev, item]);
    } else {
      setFn(prev => prev.filter(c => c._id !== item._id));
    }
  };

  const onDeleteCross = async (id: string) => {
    await remove(id);
    setOrCrosses(prev => prev.filter(c => c._id !== id));
    setEditCrosses(prev => prev.filter(c => c._id !== id));
  };

  useEffect(() => {
    refetchTravels(orCrosses.map(cross => cross._id));
  }, [orCrosses, refetchTravels]);

  const onCheckOR = (checked: CheckedState, item: Cross) => {
    updateSet(checked, item, setOrCrosses);
  };

  const onCheckEdit = (checked: CheckedState, item: Cross) => {
    updateSet(checked, item, setEditCrosses);
  };

  const onAddCrosses = async (travelId: string) => {
    if (editCrosses.length === 0) {
      toast.info(t("messages.noAdditionNeeded"));
      return;
    }

    const currentTravelCrosses = travels.find(t => t._id === travelId)?.crosses ?? [];
    const crosses = [...currentTravelCrosses, ...editCrosses];

    updateTravel(travelId, { crosses })
      .then(tRes => {
        toast.success(t("messages.addedCrossesSuccess", { count: tRes.crosses.length, wanted: crosses.length }));
      })
      .catch(err => {
        toast.error(getApiErrorMessage(err, t, "messages.addedCrossesError", { error: err.message || err }));
      });
  };

  const onRemoveCrosses = async (travelId: string) => {
    const crossIdsToRemove = editCrosses.map(c => c._id);
    const currentTravelCrosses = travels.find(t => t._id === travelId)?.crosses ?? [];
    const crosses = currentTravelCrosses.filter(c => !crossIdsToRemove.includes(c._id));

    if (currentTravelCrosses.length === crosses.length) {
      toast.info(t("messages.noDeletionNeeded"));
      return;
    }

    updateTravel(travelId, { crosses })
      .then(tRes => {
        toast.success(t("messages.removedCrossesSuccess", { count: tRes.crosses.length, wanted: crosses.length }));
      })
      .catch(err => {
        toast.error(getApiErrorMessage(err, t, "messages.removedCrossesError", { error: err.message || err }));
      })
      .finally(() => refetchTravels(orCrosses.map(cross => cross._id)));
  };

  return (
    <main className="py-8 bg-gray-50 dark:bg-gray-900 min-h-screen gap-8 px-8 w-full">
      <div className="flex flex-col lg:flex-row gap-8 mx-auto">
        <div className="w-full lg:w-1/3">
          <CrossForm />
        </div>
        <div className="hidden lg:block w-2/3">
          <CrossTable data={crosses} onCheckOR={onCheckOR} onCheckEdit={onCheckEdit} deleteFn={onDeleteCross} />
        </div>
        <div className="lg:hidden w-full">
          <CrossTable data={crosses} onCheckOR={onCheckOR} deleteFn={onDeleteCross} isMobile />
        </div>
      </div>
      <div className="py-8 space-y-8">
        <TravelTable
          travels={travels}
          stats={stats}
          isLoading={loading}
          hasLoadError={!!error}
          onRetry={() => retry(orCrosses.map(cross => cross._id))}
          onAddCrosses={onAddCrosses}
          onRemoveCrosses={onRemoveCrosses}
        />
      </div>
    </main>
  );
};

export default CrossesPageClient;

