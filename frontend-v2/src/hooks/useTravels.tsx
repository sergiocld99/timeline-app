import type { TravelsData, TravelUpdate } from "@/types/travel";

import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useDateRange } from "@/contexts/DateRangeContext";
import { useUser } from "@/contexts/UserContext";
import TravelService from "@/services/TravelService";

const useTravels = (sortingField = 'duration', locFrom = '', locTo = '', modeOfTransport = '', includeByLine = false) => {
  const { dateFrom, dateTo } = useDateRange();
  const { currentUser, loading: userLoading } = useUser();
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

  const updateTravel = async (id: string, updates: TravelUpdate) => {
    try {
      const updatedTravel = await TravelService.update(id, updates);
      refetch();
      void queryClient.invalidateQueries({ queryKey: ['travel_stats'] });
      return updatedTravel;
    } catch (error) {
      setError(error);
      throw error;
    }
  };

  const deleteTravel = async (id: string) => {
    try {
      await TravelService.delete(id);
      void queryClient.invalidateQueries({ queryKey: ['travel_stats'] });
      setTravels(prev => ({ ...prev, travels: prev.travels.filter(travel => travel._id !== id) }));
    } catch (error) {
      setError(error);
      throw error;
    }
  };

  useEffect(() => {
    if (!userLoading) {
      refetch();
    }
  }, [dateFrom, dateTo, refetch, userLoading]);

  return { travels, error, loading, refetch, updateTravel, deleteTravel };
};

export default useTravels;
