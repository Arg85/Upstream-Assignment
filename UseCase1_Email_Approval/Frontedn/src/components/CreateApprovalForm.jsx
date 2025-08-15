// web/src/components/CreateApprovalForm.jsx
import React, { useState } from 'react';
import { approvalAPI } from '../services/api';
 
const CreateApprovalForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    approverEmail: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});
 
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };
 
  const validateForm = () => {
    const newErrors = {};
 
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title must be 200 characters or less';
    }
 
    if (!formData.approverEmail.trim()) {
      newErrors.approverEmail = 'Approver email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.approverEmail)) {
      newErrors.approverEmail = 'Please enter a valid email address';
    }
 
    if (formData.description && formData.description.length > 1000) {
      newErrors.description = 'Description must be 1000 characters or less';
    }
 
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
 
    setLoading(true);
    setResult(null);
 
    try {
      const response = await approvalAPI.create({
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        approverEmail: formData.approverEmail.trim()
      });
 
      if (response.success) {
        setResult({
          type: 'success',
          data: response.data
        });
        
        // Clear form
        setFormData({
          title: '',
          description: '',
          approverEmail: ''
        });
        
        // Notify parent component
        if (onSuccess) {
          onSuccess(response.data);
        }
      } else {
        setResult({
          type: 'error',
          message: response.error || 'Failed to create approval request'
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: 'An unexpected error occurred'
      });
    } finally {
      setLoading(false);
    }
  };
 
  const inputStyle = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black";
  const errorStyle = "w-full px-3 py-2 border border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-red-50";
 
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Create Approval Request</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={errors.title ? errorStyle : inputStyle}
            placeholder="Enter approval request title"
            maxLength="200"
            disabled={loading}
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          <p className="mt-1 text-sm text-gray-500">{formData.title.length}/200 characters</p>
        </div>
 
        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className={errors.description ? errorStyle : inputStyle}
            placeholder="Enter optional description or details"
            maxLength="1000"
            disabled={loading}
          />
          {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          <p className="mt-1 text-sm text-gray-500">{formData.description.length}/1000 characters</p>
        </div>
 
        {/* Approver Email */}
        <div>
          <label htmlFor="approverEmail" className="block text-sm font-medium text-gray-700 mb-2">
            Approver Email *
          </label>
          <input
            type="email"
            id="approverEmail"
            name="approverEmail"
            value={formData.approverEmail}
            onChange={handleChange}
            className={errors.approverEmail ? errorStyle : inputStyle}
            placeholder="Enter approver's email address"
            disabled={loading}
          />
          {errors.approverEmail && <p className="mt-1 text-sm text-red-600">{errors.approverEmail}</p>}
        </div>
 
        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
            loading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-200'
          }`}
        >
          {loading ? 'Creating Request...' : 'Create Approval Request'}
        </button>
      </form>
 
      {/* Result Messages */}
      {result && (
        <div className={`mt-6 p-4 rounded-lg ${
          result.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {result.type === 'success' ? (
            <div>
              <div className="flex items-center mb-3">
                <span className="text-green-600 text-xl mr-2">✓</span>
                <h3 className="text-green-800 font-semibold">Approval Request Created Successfully!</h3>
              </div>
              
              <div className="space-y-2 text-sm text-green-700">
                
<p>ID: {result.data.approval.id}</p>
                <p><strong>Status:</strong> {result.data.approval.status}</p>
                <p><strong>Expires:</strong> {new Date(result.data.approval.expiresAt).toLocaleString()}</p>
              </div>
 
              {result.data.email && (
                <div className="mt-4 p-3 bg-white rounded border">
                  <h4 className="font-medium text-gray-800 mb-2">📧 Email Status:</h4>
                  {result.data.email.sent ? (
                    <div className="space-y-2">
                      <p className="text-green-600">✓ Email sent successfully!</p>
                      {result.data.email.previewUrl && (
                        <p>
                          <a 
                            href={result.data.email.previewUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            📧 Preview Email
                          </a>
                        </p>
                      )}
                      {result.data.email.actionLinks && (
                        <div className="mt-3">
                          <h5 className="font-medium text-gray-700 mb-2">Action Links (for testing):</h5>
                          <div className="space-y-1 text-xs font-mono bg-gray-50 p-2 rounded">
                            <div>
                              <span className="text-green-600">Approve:</span>
                              {/* Check */}
                            <a { ...result.data.email.actionLinks.approve} className="ml-2 text-blue-600 hover:underline break-all">
                                {result.data.email.actionLinks.approve}
                              </a>
                            </div>
                            <div>
                              <span className="text-red-600">Reject:</span>
                              <a {...result.data.email.actionLinks.reject} className="ml-2 text-blue-600 hover:underline break-all">
                                {result.data.email.actionLinks.reject}
                              </a>
                            </div>
                            <div>
                              <span className="text-yellow-600">Hold:</span>
                              {/* Check */}
                             <a {...result.data.email.actionLinks.hold} className="ml-2 text-blue-600 hover:underline break-all">
                                {result.data.email.actionLinks.hold}
                              </a>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-red-600">
                      
 <p> Email sending failed: {result.data.email.error}</p>
                      <p className="text-sm mt-1">The request was created but email notification failed.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="flex items-center mb-2">
                <span className="text-red-600 text-xl mr-2">✗</span>
                <h3 className="text-red-800 font-semibold">Error Creating Request</h3>
              </div>
              <p className="text-red-700">{result.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
 
export default CreateApprovalForm;
 