
import apiClient from '../../../api/apiClient';

const partnerService = {
  getProfile: () => apiClient.get('/owner/profile'),

  getVehicles: () => apiClient.get('/owner/vehicles'),

  getDocuments: () => apiClient.get('/owner/documents'),

  createVehicle: (vehicle) =>
    apiClient.post('/owner/vehicles', vehicle),

  uploadDocument: (documentType, file, vehicleId) => {
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('vehicleId', vehicleId);
    formData.append('file', file);

    return apiClient.post('/owner/documents', formData);
  },

  downloadDocument: (documentId) =>
    apiClient.get(`/owner/documents/${documentId}/download`, {
      responseType: 'blob'
    })
};

export default partnerService;
