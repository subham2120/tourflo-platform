
import apiClient from '../../../api/apiClient';

const partnerService = {
  getProfile: () => apiClient.get('/owner/profile'),

  getVehicles: () => apiClient.get('/owner/vehicles'),

  getDocuments: () => apiClient.get('/owner/documents'),

  getDrivers: () => apiClient.get('/owner/drivers'),

  getDriver: (id) => apiClient.get(`/owner/drivers/${id}`),

  createDriver: (driver) => apiClient.post('/owner/drivers', driver),

  createVehicle: (vehicle) =>
    apiClient.post('/owner/vehicles', vehicle),

  uploadDocument: (documentType, file, vehicleId) => {
    const formData = new FormData();
    formData.append('documentType', documentType);
    if (vehicleId) formData.append('vehicleId', vehicleId);
    formData.append('file', file);

    return apiClient.post('/owner/documents', formData);
  },

  uploadDriverDocument: (driverId, documentType, file) => {
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('driverId', driverId);
    formData.append('file', file);

    return apiClient.post('/owner/documents', formData);
  },

  downloadDocument: (documentId) =>
    apiClient.get(`/owner/documents/${documentId}/download`, {
      responseType: 'blob',
    }),
};

export default partnerService;
