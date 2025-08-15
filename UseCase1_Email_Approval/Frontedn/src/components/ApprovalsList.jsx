// web/src/components/ApprovalsList.jsx
import React, { useState, useEffect } from 'react';
import { approvalAPI } from '../services/api';
 
const ApprovalsList = ({ refreshTrigger }) => {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    approverEmail: ''
  });
 
  const fetchApprovals = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await approvalAPI.list(filters);
      
      if (response.success) {
        setApprovals(response.data.approvals || []);
      } else {
        setError(response.error || 'Failed to fetch approvals');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => {
    fetchApprovals();
  }, [refreshTrigger, filters]);
 
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };
 
  const clearFilters = () => {
    setFilters({
      status: '',
      approverEmail: ''
    });
  };
 
  const getStatusBadge = (status) => {
    const styles = {
      'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Approved': 'bg-green-100 text-green-800 border-green-200',
      'Rejected': 'bg-red-100 text-red-800 border-red-200',
      'On Hold': 'bg-gray-100 text-gray-800 border-gray-200'
    };
 
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${styles[status] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
        {status}
      </span>
    );
  };
 
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };
 
  const isExpired = (expiresAt) => {
    return new Date(expiresAt) < new Date();
  };
 
  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }
 
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Approval Requests</h2>
        <button
          onClick={fetchApprovals}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-200 transition-colors"
          disabled={loading}
        >
          🔄 Refresh
        </button>
      </div>
 
      {/* Filters */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="text-lg font-medium text-gray-700 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option className='text-black' value="Pending">Pending</option>
              <option className='text-black' value="Approved">Approved</option>
              <option className='text-black' value="Rejected">Rejected</option>
              <option className='text-black' value="On Hold">On Hold</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="approverEmail" className="block text-sm font-medium text-gray-700 mb-2">
              Approver Email
            </label>
            <input
              type="email"
              id="approverEmail"
              name="approverEmail"
              value={filters.approverEmail}
              onChange={handleFilterChange}
              placeholder="Filter by approver email"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:ring-2 focus:ring-gray-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>
 
      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <span className="text-red-600 text-xl mr-2">⚠️</span>
            <h3 className="text-red-800 font-semibold">Error Loading Approvals</h3>
          </div>
          <p className="text-red-700 mt-2">{error}</p>
          <button
            onClick={fetchApprovals}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
 
      {/* Approvals List */}
      {!error && (
        <>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {approvals.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-gray-400 text-6xl mb-4">📄</div>
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Approval Requests Found</h3>
                <p className="text-gray-600">
                  {Object.values(filters).some(v => v) 
                    ? 'Try adjusting your filters or create a new approval request.'
                    : 'Create your first approval request to get started.'
                  }
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Title
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Approver
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Expires
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {approvals.map((approval) => (
                      <tr key={approval._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {approval.title}
                            </div>
                            {approval.description && (
                              <div className="text-sm text-gray-500 mt-1 max-w-xs truncate">
                                {approval.description}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{approval.approverEmail}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            {getStatusBadge(approval.status)}
                            {approval.status === 'Pending' && isExpired(approval.expiresAt) && (
                              <span className="text-red-500 text-sm">⚠️ Expired</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(approval.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={isExpired(approval.expiresAt) ? 'text-red-600 font-medium' : ''}>
                            {formatDate(approval.expiresAt)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
 
          {/* Summary Stats */}
          {approvals.length > 0 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-2xl font-bold text-blue-600">{approvals.length}</div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-2xl font-bold text-yellow-600">
                  {approvals.filter(a => a.status === 'Pending').length}
                </div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-2xl font-bold text-green-600">
                  {approvals.filter(a => a.status === 'Approved').length}
                </div>
                <div className="text-sm text-gray-600">Approved</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-2xl font-bold text-red-600">
                  {approvals.filter(a => a.status === 'Rejected').length}
                </div>
                <div className="text-sm text-gray-600">Rejected</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
 
export default ApprovalsList;
 