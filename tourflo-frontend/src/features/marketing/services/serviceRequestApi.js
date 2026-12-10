import apiClient from '../../../api/apiClient';

export const submitServiceRequest = (requestData) => {
  return apiClient.post('/tours/service-request', requestData);
};