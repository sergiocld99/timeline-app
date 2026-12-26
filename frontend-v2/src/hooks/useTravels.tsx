import type { Travel, TravelsData } from "@/types/travel";;

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useDateRange } from "@/contexts/DateRangeContext";
import { useUser } from "@/contexts/UserContext";
import TravelService from "@/services/TravelService";

type Options = {
  sortingField?: string;
  locFrom?: string;
  locTo?: string;
  /** "<idA>,<idB>": travels between both locations, in either direction. */
  locBetween?: string;
  modeOfTransport?: string;
  includeByLine?: boolean;
};

const useTravels = ({
  sortingField = 'duration',
  locFrom = '',
  locTo = '',
  locBetween = '',
  modeOfTransport = '',
  includeByLine = false,
}: Options = {}) => {
  const { dateFrom, dateTo } = useDateRange();
  const { currentUser, loading: userLoading, error: userError, reloadUser } = useUser();
  const [travels, setTravels] = useState<TravelsData>({ travels: [] });
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const lastRequestId = useRef(0);

  const refetch = useCallback((crossIds?: string[]) => {
    setLoading(true);
    const userId = currentUser?.userId;
    // A slower, older response must not replace the result of a newer request.
    const requestId = ++lastRequestId.current;
    const isOutdated = () => requestId !== lastRequestId.current;

    TravelService.getAll({ dateFrom, dateTo, crossIds, sortingField, userId, locFrom, locTo, locBetween, modeOfTransport, includeByLine }).then(data => {
      if (isOutdated()) return;
      setTravels({ ...data, dateFrom, dateTo })
      setError(null)
      setLoading(false)
    }).catch(err => {
      if (isOutdated()) return;
      setError(err)
      setLoading(false)
    })
  }, [dateFrom, dateTo, sortingField, currentUser, locFrom, locTo, locBetween, modeOfTransport, includeByLine]);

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
