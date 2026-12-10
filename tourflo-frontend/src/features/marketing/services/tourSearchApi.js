import apiClient from '../../../api/apiClient';

export const fetchTours = (pickup, destination) => {
  return apiClient.get('/tours/search', {
    params: {
      pickup,
      destination,
    },
  });
};