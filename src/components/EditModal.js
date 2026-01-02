import React, { useState, useEffect } from 'react';
import { countriesAPI } from '../services/api';

const EditModal = ({ isOpen, onClose, rowData, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    country: '',
  });
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && rowData) {
      setFormData({
        name: rowData.name || '',
        country: rowData.country || '',
      });
      fetchCountries();
    }
  }, [isOpen, rowData]);

  const fetchCountries = async () => {
    try {
      setLoading(true);
      const response = await countriesAPI.getCountries();
      setCountries(response.data);
    } catch (err) {
      setError('Failed to load countries');
      console.error('Error fetching countries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const updatedData = {
        ...rowData,
        name: formData.name.trim(),
        country: formData.country,
      };
      
      await onSave(updatedData);
      onClose();
    } catch (err) {
      setError('Failed to save changes');
      console.error('Error saving:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Record</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-input"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter name"
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="country">
              Country
            </label>
            <select
              id="country"
              name="country"
              className="form-select"
              value={formData.country}
              onChange={handleInputChange}
            >
              <option value="">Select a country</option>
              {countries.map((country) => (
                <option key={country.id} value={country.name}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          
          {error && (
            <div className="error">
              {error}
            </div>
          )}
          
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditModal;