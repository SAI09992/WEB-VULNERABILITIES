'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface ScheduledScan {
  id: string;
  url: string;
  name: string;
  schedule_type: 'random' | 'weekly' | 'monthly';
  schedule_config: any;
  is_active: boolean;
  last_run: string | null;
  next_run: string | null;
  total_runs: number;
  email_notifications: boolean;
  created_at: string;
}

interface CreateScheduledScanRequest {
  url: string;
  name: string;
  schedule_type: 'random' | 'weekly' | 'monthly';
  schedule_config: any;
  email_notifications?: boolean;
}

export default function ScheduledScans() {
  const { user } = useAuth();
  const [scheduledScans, setScheduledScans] = useState<ScheduledScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [urlValidation, setUrlValidation] = useState<{
    isValid: boolean;
    isLive: boolean;
    error?: string;
    isValidating: boolean;
  }>({ isValid: false, isLive: false, isValidating: false });
  const [formData, setFormData] = useState<CreateScheduledScanRequest>({
    url: '',
    name: '',
    schedule_type: 'random',
    schedule_config: {
      minIntervalHours: 24,
      maxIntervalHours: 72
    },
    email_notifications: true
  });

  // Load scheduled scans
  useEffect(() => {
    if (user) {
      loadScheduledScans();
    }
  }, [user]);

  // URL validation effect - only check if live, be lenient with format
  useEffect(() => {
    if (!formData.url) {
      setUrlValidation({ isValid: true, isLive: false, isValidating: false });
      return;
    }

    // Normalize URL - add https:// if no protocol is specified
    let normalizedUrl = formData.url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    // Be very lenient with URL format - only check if it has a hostname
    try {
      const urlObj = new URL(normalizedUrl);
      if (!urlObj.hostname || urlObj.hostname.length < 3) {
        setUrlValidation({ 
          isValid: true, 
          isLive: false, 
          error: 'Please enter a valid domain name',
          isValidating: false 
        });
        return;
      }
    } catch {
      setUrlValidation({ 
        isValid: true, 
        isLive: false, 
        error: 'Please enter a valid domain name',
        isValidating: false 
      });
      return;
    }

    // Debounce URL validation
    const timeoutId = setTimeout(async () => {
      setUrlValidation(prev => ({ ...prev, isValidating: true }));
      
      try {
        const response = await fetch('/api/validate-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: normalizedUrl })
        });
        
        const result = await response.json();
        console.log('Scheduling URL validation result:', result);
        
        setUrlValidation({
          isValid: true, // Always consider format valid for scheduling
          isLive: result.isLive,
          error: result.isLive ? undefined : result.error,
          isValidating: false
        });
      } catch (error) {
        console.error('URL validation error:', error);
        setUrlValidation({
          isValid: true,
          isLive: false,
          error: 'Unable to check if website is live',
          isValidating: false
        });
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [formData.url]);

  const loadScheduledScans = async () => {
    if (!user) return;
    
    try {
      const response = await fetch(`/api/scheduled-scans?userId=${user.uid}`);
      const result = await response.json();
      
      if (result.success) {
        setScheduledScans(result.data);
      }
    } catch (error) {
      console.error('Error loading scheduled scans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateScan = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      alert('Please log in to create scheduled scans');
      return;
    }
    
    console.log('Form data being sent:', formData);
    
    try {
      const response = await fetch('/api/scheduled-scans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          userId: user.uid
        })
      });
      
      const result = await response.json();
      console.log('API response:', result);
      
      if (result.success) {
        setScheduledScans([result.data, ...scheduledScans]);
        setShowCreateForm(false);
        setFormData({
          url: '',
          name: '',
          schedule_type: 'random',
          schedule_config: {
            minIntervalHours: 24,
            maxIntervalHours: 72
          },
          email_notifications: true
        });
      } else {
        alert('Error creating scheduled scan: ' + result.error);
      }
    } catch (error) {
      console.error('Error creating scheduled scan:', error);
      alert('Error creating scheduled scan');
    }
  };

  const handleToggleScan = async (scanId: string) => {
    if (!user) {
      alert('Please log in to toggle scheduled scans');
      return;
    }
    
    try {
      const response = await fetch(`/api/scheduled-scans/${scanId}/toggle?userId=${user.uid}`, {
        method: 'POST'
      });
      
      const result = await response.json();
      
      if (result.success) {
        setScheduledScans(scheduledScans.map(scan => 
          scan.id === scanId ? result.data : scan
        ));
      } else {
        alert('Error toggling scheduled scan: ' + result.error);
      }
    } catch (error) {
      console.error('Error toggling scheduled scan:', error);
      alert('Error toggling scheduled scan');
    }
  };

  const handleDeleteScan = async (scanId: string) => {
    if (!user) {
      alert('Please log in to delete scheduled scans');
      return;
    }
    
    if (!confirm('Are you sure you want to delete this scheduled scan?')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/scheduled-scans/${scanId}?userId=${user.uid}`, {
        method: 'DELETE'
      });
      
      const result = await response.json();
      
      if (result.success) {
        setScheduledScans(scheduledScans.filter(scan => scan.id !== scanId));
      } else {
        alert('Error deleting scheduled scan: ' + result.error);
      }
    } catch (error) {
      console.error('Error deleting scheduled scan:', error);
      alert('Error deleting scheduled scan');
    }
  };

  const updateScheduleConfig = (type: string, config: any) => {
    setFormData(prev => ({
      ...prev,
      schedule_type: type as 'random' | 'weekly' | 'monthly',
      schedule_config: config
    }));
  };

  const formatNextRun = (nextRun: string | null) => {
    if (!nextRun) return 'Not scheduled';
    return new Date(nextRun).toLocaleString();
  };

  const formatLastRun = (lastRun: string | null) => {
    if (!lastRun) return 'Never';
    return new Date(lastRun).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading scheduled scans...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">📅 Scheduled Scans</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          + Schedule New Scan
        </button>
      </div>

      {/* Create Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Schedule New Scan</h3>
            
            <form onSubmit={handleCreateScan} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website URL
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.url}
                    onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                    className={`w-full px-3 py-2 border-2 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 transition-all ${
                      urlValidation.isValidating 
                        ? 'border-yellow-400' 
                        : urlValidation.isLive
                        ? 'border-green-500'
                        : formData.url && !urlValidation.isLive
                        ? 'border-red-500'
                        : 'border-gray-300'
                    }`}
                    placeholder="https://example.com"
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {urlValidation.isValidating ? (
                      <div className="h-4 w-4 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
                    ) : urlValidation.isLive ? (
                      <div className="h-4 w-4 rounded-full bg-green-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✓</span>
                      </div>
                    ) : formData.url && !urlValidation.isLive ? (
                      <div className="h-4 w-4 rounded-full bg-red-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✕</span>
                      </div>
                    ) : null}
                  </div>
                </div>
                
                {/* Validation feedback */}
                {formData.url && (
                  <div className="mt-2 text-sm">
                    {urlValidation.isValidating ? (
                      <span className="text-yellow-600 flex items-center">
                        <div className="h-3 w-3 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mr-1"></div>
                        Checking if website is live...
                      </span>
                    ) : urlValidation.isLive ? (
                      <span className="text-green-600 flex items-center">
                        <div className="h-3 w-3 rounded-full bg-green-500 flex items-center justify-center mr-1">
                          <span className="text-white text-xs font-bold">✓</span>
                        </div>
                        Website is live and ready for scheduling
                      </span>
                    ) : urlValidation.error ? (
                      <span className="text-red-600 flex items-center">
                        <div className="h-3 w-3 rounded-full bg-red-500 flex items-center justify-center mr-1">
                          <span className="text-white text-xs font-bold">✕</span>
                        </div>
                        {urlValidation.error}
                      </span>
                    ) : null}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scan Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 transition-all"
                  placeholder="My Website Security Scan"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Schedule Type
                </label>
                <select
                  value={formData.schedule_type}
                  onChange={(e) => {
                    const type = e.target.value as 'random' | 'weekly' | 'monthly';
                    let defaultConfig = {};
                    if (type === 'random') {
                      defaultConfig = { minIntervalHours: 24, maxIntervalHours: 72 };
                    } else if (type === 'weekly') {
                      defaultConfig = { dayOfWeek: 1, hour: 9 };
                    } else if (type === 'monthly') {
                      defaultConfig = { dayOfMonth: 1, hour: 9 };
                    }
                    setFormData(prev => ({ ...prev, schedule_type: type, schedule_config: defaultConfig }));
                  }}
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 transition-all"
                >
                  <option value="random">🎲 Random Intervals</option>
                  <option value="weekly">📅 Weekly</option>
                  <option value="monthly">📆 Monthly</option>
                </select>
              </div>

              {/* Schedule Configuration */}
              {formData.schedule_type === 'random' && (
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900">Random Interval Configuration</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Min Interval (hours)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="168"
                        value={formData.schedule_config.minIntervalHours || 24}
                        onChange={(e) => updateScheduleConfig('random', {
                          ...formData.schedule_config,
                          minIntervalHours: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Interval (hours)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="168"
                        value={formData.schedule_config.maxIntervalHours || 72}
                        onChange={(e) => updateScheduleConfig('random', {
                          ...formData.schedule_config,
                          maxIntervalHours: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Scans will run at random intervals between these times
                  </p>
                </div>
              )}

              {formData.schedule_type === 'weekly' && (
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900">Weekly Schedule Configuration</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Day of Week
                      </label>
                      <select
                        value={formData.schedule_config.dayOfWeek || 1}
                        onChange={(e) => updateScheduleConfig('weekly', {
                          ...formData.schedule_config,
                          dayOfWeek: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="0">Sunday</option>
                        <option value="1">Monday</option>
                        <option value="2">Tuesday</option>
                        <option value="3">Wednesday</option>
                        <option value="4">Thursday</option>
                        <option value="5">Friday</option>
                        <option value="6">Saturday</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Hour (24h)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="23"
                        value={formData.schedule_config.hour || 9}
                        onChange={(e) => updateScheduleConfig('weekly', {
                          ...formData.schedule_config,
                          hour: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Minute
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="59"
                        value={formData.schedule_config.minute || 0}
                        onChange={(e) => updateScheduleConfig('weekly', {
                          ...formData.schedule_config,
                          minute: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {formData.schedule_type === 'monthly' && (
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900">Monthly Schedule Configuration</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Day of Month
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={formData.schedule_config.dayOfMonth || 1}
                        onChange={(e) => updateScheduleConfig('monthly', {
                          ...formData.schedule_config,
                          dayOfMonth: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Hour (24h)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="23"
                        value={formData.schedule_config.hour || 9}
                        onChange={(e) => updateScheduleConfig('monthly', {
                          ...formData.schedule_config,
                          hour: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Minute
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="59"
                        value={formData.schedule_config.minute || 0}
                        onChange={(e) => updateScheduleConfig('monthly', {
                          ...formData.schedule_config,
                          minute: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="email_notifications"
                  checked={formData.email_notifications}
                  onChange={(e) => setFormData(prev => ({ ...prev, email_notifications: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="email_notifications" className="ml-2 block text-sm text-gray-900">
                  Send email notifications with scan results
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!urlValidation.isLive}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
                >
                  Schedule Scan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Scheduled Scans List */}
      {scheduledScans.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-xl font-medium text-gray-900 mb-2">No Scheduled Scans</h3>
          <p className="text-gray-600 mb-4">Create your first scheduled scan to automate security monitoring</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Schedule Your First Scan
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          {scheduledScans.map((scan) => (
            <div key={scan.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{scan.name}</h3>
                  <p className="text-sm text-gray-600">{scan.url}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    scan.is_active 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {scan.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    onClick={() => handleToggleScan(scan.id)}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      scan.is_active
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {scan.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDeleteScan(scan.id)}
                    className="px-3 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded text-sm font-medium transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Schedule:</span>
                  <p className="text-gray-600 capitalize">
                    {scan.schedule_type === 'random' && '🎲 Random Intervals'}
                    {scan.schedule_type === 'weekly' && '📅 Weekly'}
                    {scan.schedule_type === 'monthly' && '📆 Monthly'}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Next Run:</span>
                  <p className="text-gray-600">{formatNextRun(scan.next_run)}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Last Run:</span>
                  <p className="text-gray-600">{formatLastRun(scan.last_run)}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Total Runs:</span>
                  <p className="text-gray-600">{scan.total_runs}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center text-sm text-gray-600">
                <span className="mr-4">
                  📧 Email notifications: {scan.email_notifications ? 'Enabled' : 'Disabled'}
                </span>
                <span>
                  📅 Created: {new Date(scan.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
