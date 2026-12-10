import { useMemo } from 'react';

const getText = (value) =>
  typeof value === 'string' ? value.trim() : '';

export default function useRouteSearchOptions(routes = [], fromCity = '') {
  const fromCities = useMemo(() => {
    return [
      ...new Set(
        routes
          .map((route) => getText(route?.pickupCity))
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [routes]);

  const destinations = useMemo(() => {
    if (!fromCity) return [];

    return [
      ...new Set(
        routes
          .filter((route) => getText(route?.pickupCity) === fromCity)
          .map((route) => getText(route?.destinationCity))
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [routes, fromCity]);

  return { fromCities, destinations };
}