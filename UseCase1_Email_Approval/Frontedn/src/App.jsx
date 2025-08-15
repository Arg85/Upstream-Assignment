// web/src/App.jsx
import React, { useState } from 'react';
import CreateApprovalForm from './components/CreateApprovalForm';
import ApprovalsList from './components/ApprovalsList';
import './App.css';
 
function App() {
  const [activeTab, setActiveTab] = useState('create');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
 
  const handleApprovalCreated = (approvalData) => {
    // Switch to list tab and refresh data
    setActiveTab('list');
    setRefreshTrigger(prev => prev + 1);
  };
 
  const tabButtonClass = (tabName) => 
    `px-6 py-3 font-medium rounded-t-lg border-b-2 transition-colors ${
      activeTab === tabName
        ? 'text-blue-600 border-blue-600 bg-blue-50'
        : 'text-gray-600 border-transparent hover:text-gray-800 hover:border-gray-300'
    }`;
 
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">
                📋 Upstream Approval System
              </h1>
            </div>
          
          </div>
        </div>
      </header>
 
      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-8 mt-6">
          <button
            onClick={() => setActiveTab('create')}
            className={tabButtonClass('create')}
          >
            ➕ Create Request
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={tabButtonClass('list')}
          >
            📋 View Requests
          </button>
        </nav>
      </div>
 
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'create' && (
          <CreateApprovalForm onSuccess={handleApprovalCreated} />
        )}
        
        {activeTab === 'list' && (
          <ApprovalsList refreshTrigger={refreshTrigger} />
        )}
      </main>
 
      {/* Footer */}
      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center text-sm text-gray-500">
            <p>MERN Stack Approval System - Use Case 1 Implementation</p>
            <p className="mt-1">
              Create approval requests → Email with action buttons → One-click approve/reject/hold
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
 
export default App;
 