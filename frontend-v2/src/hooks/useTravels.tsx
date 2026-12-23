import type { Travel, TravelsData } from "@/types/travel";;

import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useDateRange } from "@/contexts/DateRangeContext";
import { useUser } from "@/contexts/UserContext";
import TravelService from "@/services/TravelService";

const useTravels = (sortingField = 'duration', locFrom = '', locTo = '', modeOfTransport = '', includeByLine = false) => {
  const { dateFrom, dateTo } = useDateRange();
  const { currentUser, loading: userLoading, error: userError, reloadUser } = useUser();
  const [travels, setTravels] = useState<TravelsData>({ travels: [] });
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  const refetch = useCallback((crossIds?: string[]) => {
    setLoading(true);
    const userId = currentUser?.userId;

    TravelService.getAll({ dateFrom, dateTo, crossIds, sortingField, userId, locFrom, locTo, modeOfTransport, includeByLine }).then(data => {
      setTravels({ ...data, dateFrom, dateTo })
      setError(null)
      setLoading(false)
    }).catch(err => {
      setError(err)
      setLoading(false)
    })
  }, [dateFrom, dateTo, sortingField, currentUser, locFrom, locTo, modeOfTransport, includeByLine]);

  const updateTravel = async (id: string, updates: Partial<Travel>) => {
    const updatedTravel = await TravelService.update(id, updates);
    refetch();
    void queryClient.invalidateQueries({ queryKey: ['travel_stats'] });
    return updatedTravel;
  };

  const deleteTravel = async (id: string) => {
    await TravelService.delete(id);
    void queryClient.invalidateQueries({ queryKey: ['travel_stats'] });
    setTravels(prev => ({ ...prev, travels: prev.travels.filter(travel => travel._id !== id) }));
  };

  // Travels are not requested until the user loads, so a user failure is retried first.
  const retry = (crossIds?: string[]) => {
    if (userError) {
      void reloadUser();
      return;
    }
    refetch(crossIds);
  };

  useEffect(() => {
    if (!userLoading) {
      refetch();
    }
  }, [dateFrom, dateTo, refetch, userLoading]);

  // `error` only covers loading: update and delete failures are thrown to the caller.
  return {
    travels,
    error: userError ?? error,
    loading: userError ? false : loading,
    refetch,
    retry,
    updateTravel,
    deleteTravel
  };
};

export default useTravels;
