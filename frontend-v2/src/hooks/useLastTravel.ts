import { useQuery } from "@tanstack/react-query";

import { useUser } from "@/contexts/UserContext";
import TravelService from "@/services/TravelService";

export const LAST_TRAVEL_KEY = 'user_last_travel';

/** Most recent travel of the current user, or null if there is none in the last 30 days. */
const useLastTravel = () => {
  const { currentUser, loading } = useUser();

  const { data = null } = useQuery({
    queryKey: [LAST_TRAVEL_KEY, currentUser?.userId],
    queryFn: () => TravelService.getMostRecent(currentUser?.userId),
    enabled: !loading,
    // Travels are also edited and deleted in other pages, so check again on every visit.
    refetchOnMount: 'always',
  });

  return data;
};

export default useLastTravel;
