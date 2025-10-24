import { useState, useEffect } from 'react';

// Service components
const UserServicePage = () => (
  <div className="px-6 py-8">
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-white mb-2">User Service</h1>
      <p className="text-gray-400">Quản lý người dùng và thông tin cá nhân</p>
    </div>

    {/* Service Overview */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Port</p>
            <p className="text-2xl font-bold text-blue-400">6001</p>
          </div>
          <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
            <span className="text-blue-400 font-bold">U</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Status</p>
            <p className="text-2xl font-bold text-green-400">Healthy</p>
          </div>
          <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Response Time</p>
            <p className="text-2xl font-bold text-purple-400">23ms</p>
          </div>
          <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    {/* API Endpoints */}
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 mb-8">
      <h2 className="text-xl font-bold text-white mb-6">API Endpoints</h2>
      <div className="space-y-4">
        {[
          { method: 'GET', endpoint: '/api/users', description: 'Lấy danh sách người dùng' },
          { method: 'GET', endpoint: '/api/users/count', description: 'Lấy số lượng người dùng' },
          { method: 'GET', endpoint: '/api/users/:id', description: 'Lấy thông tin người dùng theo ID' },
          { method: 'POST', endpoint: '/api/users', description: 'Tạo người dùng mới' },
          { method: 'PUT', endpoint: '/api/users/:id', description: 'Cập nhật thông tin người dùng' },
          { method: 'DELETE', endpoint: '/api/users/:id', description: 'Xóa người dùng (soft delete)' },
          { method: 'GET', endpoint: '/api/users/profile', description: 'Lấy profile người dùng hiện tại' },
          { method: 'PUT', endpoint: '/api/users/profile', description: 'Cập nhật profile người dùng hiện tại' }
        ].map((api, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-xl">
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                api.method === 'GET' ? 'bg-blue-500/20 text-blue-400' :
                api.method === 'POST' ? 'bg-green-500/20 text-green-400' :
                api.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {api.method}
              </span>
              <code className="text-white font-mono">{api.endpoint}</code>
            </div>
            <p className="text-gray-400 text-sm">{api.description}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Service Actions */}
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
      <h2 className="text-xl font-bold text-white mb-6">Service Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button className="p-4 rounded-xl border border-gray-600/50 hover:border-blue-500/50 hover:bg-gray-700/50 transition-all duration-200 text-left">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">🔄</div>
            <div>
              <h3 className="font-semibold text-white">Restart Service</h3>
              <p className="text-sm text-gray-400">Khởi động lại User Service</p>
            </div>
          </div>
        </button>
        <button className="p-4 rounded-xl border border-gray-600/50 hover:border-blue-500/50 hover:bg-gray-700/50 transition-all duration-200 text-left">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">📊</div>
            <div>
              <h3 className="font-semibold text-white">View Logs</h3>
              <p className="text-sm text-gray-400">Xem logs của User Service</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  </div>
);

const AuthServicePage = () => (
  <div className="px-6 py-8">
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-white mb-2">Auth Service</h1>
      <p className="text-gray-400">Xác thực và phân quyền người dùng</p>
    </div>

    {/* Service Overview */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Port</p>
            <p className="text-2xl font-bold text-blue-400">6002</p>
          </div>
          <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
            <span className="text-blue-400 font-bold">A</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Status</p>
            <p className="text-2xl font-bold text-green-400">Healthy</p>
          </div>
          <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Response Time</p>
            <p className="text-2xl font-bold text-purple-400">31ms</p>
          </div>
          <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    {/* API Endpoints */}
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 mb-8">
      <h2 className="text-xl font-bold text-white mb-6">API Endpoints</h2>
      <div className="space-y-4">
        {[
          { method: 'POST', endpoint: '/api/auth/login', description: 'Đăng nhập người dùng' },
          { method: 'POST', endpoint: '/api/auth/register', description: 'Đăng ký người dùng mới' },
          { method: 'POST', endpoint: '/api/auth/logout', description: 'Đăng xuất người dùng' },
          { method: 'POST', endpoint: '/api/auth/refresh', description: 'Làm mới token' },
          { method: 'POST', endpoint: '/api/auth/verify', description: 'Xác thực token' },
          { method: 'GET', endpoint: '/api/auth/me', description: 'Lấy thông tin người dùng hiện tại' },
          { method: 'PUT', endpoint: '/api/auth/me', description: 'Cập nhật thông tin người dùng hiện tại' },
          { method: 'POST', endpoint: '/api/auth/check-permission', description: 'Kiểm tra quyền hạn' },
          { method: 'GET', endpoint: '/api/rbac/roles', description: 'Lấy danh sách roles' },
          { method: 'POST', endpoint: '/api/rbac/roles', description: 'Tạo role mới' },
          { method: 'GET', endpoint: '/api/rbac/permissions', description: 'Lấy danh sách permissions' },
          { method: 'POST', endpoint: '/api/rbac/permissions', description: 'Tạo permission mới' },
          { method: 'GET', endpoint: '/api/rbac/users/:id/roles', description: 'Lấy roles của user' },
          { method: 'POST', endpoint: '/api/rbac/users/:id/roles', description: 'Gán role cho user' },
          { method: 'GET', endpoint: '/api/rbac/users/:id/permissions', description: 'Lấy permissions của user' }
        ].map((api, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-xl">
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                api.method === 'GET' ? 'bg-blue-500/20 text-blue-400' :
                api.method === 'POST' ? 'bg-green-500/20 text-green-400' :
                api.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {api.method}
              </span>
              <code className="text-white font-mono">{api.endpoint}</code>
            </div>
            <p className="text-gray-400 text-sm">{api.description}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Service Actions */}
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
      <h2 className="text-xl font-bold text-white mb-6">Service Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button className="p-4 rounded-xl border border-gray-600/50 hover:border-blue-500/50 hover:bg-gray-700/50 transition-all duration-200 text-left">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">🔐</div>
            <div>
              <h3 className="font-semibold text-white">Manage Permissions</h3>
              <p className="text-sm text-gray-400">Quản lý quyền hạn người dùng</p>
            </div>
          </div>
        </button>
        <button className="p-4 rounded-xl border border-gray-600/50 hover:border-blue-500/50 hover:bg-gray-700/50 transition-all duration-200 text-left">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">📊</div>
            <div>
              <h3 className="font-semibold text-white">View Logs</h3>
              <p className="text-sm text-gray-400">Xem logs của Auth Service</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  </div>
);

const HealthChecksPage = ({ 
  servicesHealth, 
  checkAllServicesHealth 
}: {
  servicesHealth: {[key: string]: any};
  checkAllServicesHealth: () => Promise<any>;
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-400 bg-green-600/20 border-green-500/30';
      case 'unhealthy': return 'text-yellow-400 bg-yellow-600/20 border-yellow-500/30';
      case 'error': return 'text-red-400 bg-red-600/20 border-red-500/30';
      default: return 'text-gray-400 bg-gray-600/20 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return '🟢';
      case 'unhealthy': return '🟡';
      case 'error': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Health Checks</h1>
        <p className="text-gray-400">Kiểm tra tình trạng sức khỏe của tất cả microservices</p>
        
        <div className="mt-4 flex gap-3">
          <button
            onClick={checkAllServicesHealth}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            🔍 Check All Services
          </button>
          <button
            onClick={() => {
              // Auto refresh every 30 seconds
              setInterval(checkAllServicesHealth, 30000);
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            ⏰ Auto Refresh (30s)
          </button>
        </div>
      </div>

      {/* Services Health Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {Object.entries(servicesHealth).map(([serviceName, health]) => (
          <div key={serviceName} className={`bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border ${getStatusColor(health.status)}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white capitalize">
                {serviceName.replace('-', ' ')}
              </h3>
              <span className="text-2xl">{getStatusIcon(health.status)}</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-300">Port:</span>
                <span className="text-white font-mono">{health.port}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-300">Status:</span>
                <span className={`font-bold ${health.status === 'healthy' ? 'text-green-400' : health.status === 'unhealthy' ? 'text-yellow-400' : 'text-red-400'}`}>
                  {health.status.toUpperCase()}
                </span>
              </div>
              
              {health.responseTime && (
                <div className="flex justify-between">
                  <span className="text-gray-300">Response Time:</span>
                  <span className="text-white font-mono">{health.responseTime}ms</span>
                </div>
              )}
              
              {health.lastChecked && (
                <div className="flex justify-between">
                  <span className="text-gray-300">Last Checked:</span>
                  <span className="text-white text-sm">
                    {new Date(health.lastChecked).toLocaleTimeString('vi-VN')}
                  </span>
                </div>
              )}
            </div>
            
            {health.error && (
              <div className="mt-4 p-3 bg-red-900/30 rounded-lg">
                <p className="text-red-400 text-sm">{health.error}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Health Check History */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
        <h2 className="text-2xl font-bold text-white mb-6">Health Check History</h2>
        <div className="space-y-4">
          {Object.entries(servicesHealth).map(([serviceName, health]) => (
            <div key={serviceName} className="bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getStatusIcon(health.status)}</span>
                  <div>
                    <h3 className="text-lg font-bold text-white capitalize">
                      {serviceName.replace('-', ' ')}
                    </h3>
                    <p className="text-sm text-gray-400">
                      Last checked: {health.lastChecked ? new Date(health.lastChecked).toLocaleString('vi-VN') : 'Never'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-300">Response Time</p>
                  <p className="text-lg font-bold text-white">{health.responseTime || 'N/A'}ms</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SystemLogsPage = () => {
  const [logs, setLogs] = useState<Array<{id: string, timestamp: string, level: string, service: string, message: string}>>([]);
  const [selectedService, setSelectedService] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');

  // Mock logs data
  const mockLogs = [
    { id: '1', timestamp: new Date().toISOString(), level: 'info', service: 'user-service', message: 'User service started successfully on port 6001' },
    { id: '2', timestamp: new Date(Date.now() - 60000).toISOString(), level: 'info', service: 'auth-service', message: 'Auth service started successfully on port 6002' },
    { id: '3', timestamp: new Date(Date.now() - 120000).toISOString(), level: 'info', service: 'email-service', message: 'Email service started successfully on port 6003' },
    { id: '4', timestamp: new Date(Date.now() - 180000).toISOString(), level: 'warn', service: 'user-service', message: 'Database connection pool reached 80% capacity' },
    { id: '5', timestamp: new Date(Date.now() - 240000).toISOString(), level: 'error', service: 'auth-service', message: 'Failed to connect to database: Connection timeout' },
    { id: '6', timestamp: new Date(Date.now() - 300000).toISOString(), level: 'info', service: 'email-service', message: 'Email queue processed 25 messages' },
  ];

  useEffect(() => {
    setLogs(mockLogs);
  }, []);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-red-400 bg-red-600/20';
      case 'warn': return 'text-yellow-400 bg-yellow-600/20';
      case 'info': return 'text-blue-400 bg-blue-600/20';
      default: return 'text-gray-400 bg-gray-600/20';
    }
  };

  const filteredLogs = logs.filter(log => {
    const serviceMatch = selectedService === 'all' || log.service === selectedService;
    const levelMatch = selectedLevel === 'all' || log.level === selectedLevel;
    return serviceMatch && levelMatch;
  });

  return (
    <div className="px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">System Logs</h1>
        <p className="text-gray-400">Xem và theo dõi logs của tất cả microservices</p>
        
        <div className="mt-4 flex gap-3">
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white py-2 px-3 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Services</option>
            <option value="user-service">User Service</option>
            <option value="auth-service">Auth Service</option>
            <option value="email-service">Email Service</option>
          </select>
          
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white py-2 px-3 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Levels</option>
            <option value="error">Error</option>
            <option value="warn">Warning</option>
            <option value="info">Info</option>
          </select>
          
          <button
            onClick={() => setLogs([...mockLogs, {
              id: Date.now().toString(),
              timestamp: new Date().toISOString(),
              level: 'info',
              service: 'system',
              message: 'New log entry added'
            }])}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            🔄 Refresh Logs
          </button>
        </div>
      </div>

      {/* Logs Display */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {filteredLogs.map((log) => (
            <div key={log.id} className="bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(log.level)}`}>
                    {log.level.toUpperCase()}
                  </span>
                  <div>
                    <p className="text-white font-mono text-sm">{log.message}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      {log.service} • {new Date(log.timestamp).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SettingsPage = () => {
  const [settings, setSettings] = useState({
    autoRefresh: true,
    refreshInterval: 30,
    notifications: true,
    darkMode: true,
    language: 'vi',
    theme: 'dark'
  });

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-gray-400">Cài đặt và cấu hình hệ thống</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* General Settings */}
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-6">General Settings</h2>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-medium">Auto Refresh</h3>
                <p className="text-gray-400 text-sm">Tự động làm mới dữ liệu</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoRefresh}
                  onChange={(e) => handleSettingChange('autoRefresh', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div>
              <label className="block text-white font-medium mb-2">Refresh Interval (seconds)</label>
              <select
                value={settings.refreshInterval}
                onChange={(e) => handleSettingChange('refreshInterval', parseInt(e.target.value))}
                className="w-full bg-gray-700 border border-gray-600 text-white py-2 px-3 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value={10}>10 seconds</option>
                <option value={30}>30 seconds</option>
                <option value={60}>1 minute</option>
                <option value={300}>5 minutes</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-medium">Notifications</h3>
                <p className="text-gray-400 text-sm">Nhận thông báo khi có lỗi</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Appearance Settings */}
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-6">Appearance</h2>
          <div className="space-y-6">
            <div>
              <label className="block text-white font-medium mb-2">Language</label>
              <select
                value={settings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white py-2 px-3 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="block text-white font-medium mb-2">Theme</label>
              <select
                value={settings.theme}
                onChange={(e) => handleSettingChange('theme', e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white py-2 px-3 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="auto">Auto</option>
              </select>
            </div>
          </div>
        </div>

        {/* System Information */}
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-6">System Information</h2>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-300">Version:</span>
              <span className="text-white">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Environment:</span>
              <span className="text-white">Development</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Last Updated:</span>
              <span className="text-white">{new Date().toLocaleDateString('vi-VN')}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-6">Actions</h2>
          <div className="space-y-4">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
              💾 Save Settings
            </button>
            <button className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors">
              🔄 Reset to Default
            </button>
            <button className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors">
              🗑️ Clear Cache
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ServiceMonitorPage = ({ 
  servicesHealth, 
  isMonitoring, 
  checkAllServicesHealth, 
  startMonitoring, 
  stopMonitoring 
}: {
  servicesHealth: {[key: string]: any};
  isMonitoring: boolean;
  checkAllServicesHealth: () => Promise<any>;
  startMonitoring: () => void;
  stopMonitoring: () => void;
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-400 bg-green-600/20 border-green-500/30';
      case 'unhealthy': return 'text-yellow-400 bg-yellow-600/20 border-yellow-500/30';
      case 'error': return 'text-red-400 bg-red-600/20 border-red-500/30';
      default: return 'text-gray-400 bg-gray-600/20 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return '🟢';
      case 'unhealthy': return '🟡';
      case 'error': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Service Monitor</h1>
        <p className="text-gray-400">Monitor và test tất cả microservices</p>
        
        {/* Control Buttons */}
        <div className="mt-4 flex gap-3">
          <button
            onClick={checkAllServicesHealth}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            🔍 Check Health
          </button>
          <button
            onClick={isMonitoring ? stopMonitoring : startMonitoring}
            className={`px-4 py-2 rounded-lg transition-colors ${
              isMonitoring 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isMonitoring ? '⏹️ Stop Monitor' : '▶️ Start Monitor'}
          </button>
        </div>
      </div>

      {/* Services Health Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {Object.entries(servicesHealth).map(([serviceName, health]) => (
          <div key={serviceName} className={`bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border ${getStatusColor(health.status)}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white capitalize">
                {serviceName.replace('-', ' ')}
              </h3>
              <span className="text-2xl">{getStatusIcon(health.status)}</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-300">Port:</span>
                <span className="text-white font-mono">{health.port}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-300">Status:</span>
                <span className={`font-bold ${health.status === 'healthy' ? 'text-green-400' : health.status === 'unhealthy' ? 'text-yellow-400' : 'text-red-400'}`}>
                  {health.status.toUpperCase()}
                </span>
              </div>
              
              {health.responseTime && (
                <div className="flex justify-between">
                  <span className="text-gray-300">Response Time:</span>
                  <span className="text-white font-mono">{health.responseTime}ms</span>
                </div>
              )}
              
              {health.lastChecked && (
                <div className="flex justify-between">
                  <span className="text-gray-300">Last Checked:</span>
                  <span className="text-white text-sm">
                    {new Date(health.lastChecked).toLocaleTimeString('vi-VN')}
                  </span>
                </div>
              )}
            </div>
            
            {health.error && (
              <div className="mt-4 p-3 bg-red-900/30 rounded-lg">
                <p className="text-red-400 text-sm">{health.error}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* API Testing Section */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
        <h2 className="text-2xl font-bold text-white mb-6">Quick API Testing</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(servicesHealth).map(([serviceName, health]) => (
            <div key={serviceName} className="bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-lg font-bold text-white mb-4 capitalize">
                {serviceName.replace('-', ' ')}
              </h3>
              
              <div className="space-y-2">
                <button
                  onClick={() => window.open(`http://localhost:${health.port}/health`, '_blank')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  🔍 Health Check
                </button>
                
                <button
                  onClick={() => window.open(`http://localhost:${health.port}/api`, '_blank')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  📚 API Docs
                </button>
                
                {serviceName === 'user-service' && (
                  <button
                    onClick={() => window.open(`http://localhost:${health.port}/api/users`, '_blank')}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors"
                  >
                    👥 Users API
                  </button>
                )}
                
                {serviceName === 'auth-service' && (
                  <button
                    onClick={() => window.open(`http://localhost:${health.port}/api/auth/login`, '_blank')}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors"
                  >
                    🔐 Auth API
                  </button>
                )}
                
                {serviceName === 'email-service' && (
                  <button
                    onClick={() => window.open(`http://localhost:${health.port}/api/email/send`, '_blank')}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors"
                  >
                    📧 Email API
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const APITestingPage = () => {
  const [selectedService, setSelectedService] = useState('user-service');
  const [selectedEndpoint, setSelectedEndpoint] = useState('');
  const [requestMethod, setRequestMethod] = useState('GET');
  const [requestBody, setRequestBody] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [authToken, setAuthToken] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Auto login with admin account
  const autoLogin = async () => {
    try {
      const response = await fetch('http://localhost:6002/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'huuthienit.2018@gmail.com',
          password: 'Thien@2025'
        })
      });
      
      const data = await response.json();
      if (data.success && data.data.token) {
        const token = data.data.token;
        setAuthToken(token);
        setIsLoggedIn(true);
        localStorage.setItem('authToken', token);
        localStorage.setItem('tokenExpiry', (Date.now() + 24 * 60 * 60 * 1000).toString()); // 24 hours
        return token;
      }
    } catch (error) {
      console.error('Auto login failed:', error);
    }
    return null;
  };

  // Create test user
  const createTestUser = async () => {
    try {
      const testEmail = `test-user-${Date.now()}@example.com`;
      const testUser = {
        email: testEmail,
        password: 'TestPassword123!',
        name: 'Test User',
        role: 'USER'
      };

      const response = await fetch('http://localhost:6002/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testUser)
      });

      const data = await response.json();
      if (data.success) {
        // Store test user info with expiry
        const testUserInfo = {
          email: testEmail,
          password: 'TestPassword123!',
          name: 'Test User',
          createdAt: Date.now(),
          expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
        };
        localStorage.setItem('testUser', JSON.stringify(testUserInfo));
        return testUserInfo;
      }
    } catch (error) {
      console.error('Create test user failed:', error);
    }
    return null;
  };

  // Get request body template for common endpoints
  const getRequestBodyTemplate = (endpoint: string, method: string) => {
    const templates: { [key: string]: string } = {
      'POST /api/auth/login': JSON.stringify({
        email: 'huuthienit.2018@gmail.com',
        password: 'Thien@2025'
      }, null, 2),
      'POST /api/auth/register': JSON.stringify({
        email: 'newuser@example.com',
        password: 'Password123!',
        name: 'New User',
        role: 'USER'
      }, null, 2),
      'POST /api/users': JSON.stringify({
        email: 'newuser@example.com',
        name: 'New User',
        phone: '+1234567890',
        role: 'USER'
      }, null, 2),
      'PUT /api/users/:id': JSON.stringify({
        name: 'Updated Name',
        phone: '+0987654321'
      }, null, 2),
      'POST /api/email/send': JSON.stringify({
        to: 'huuthien.tech@gmail.com',
        subject: 'Test Email từ Admin Dashboard',
        html: '<h1>Test Email từ Admin Dashboard</h1><p>Đây là email test từ admin dashboard của microservice system</p><p>Thời gian: ' + new Date().toLocaleString('vi-VN') + '</p>'
      }, null, 2),
      'POST /api/email/send-template': JSON.stringify({
        to: 'huuthien.tech@gmail.com',
        templateId: 'welcome',
        variables: {
          name: 'Huu Thien',
          email: 'huuthien.tech@gmail.com'
        }
      }, null, 2),
      'POST /api/email/send-bulk': JSON.stringify({
        recipients: [
          { email: 'huuthien.tech@gmail.com', name: 'Huu Thien' },
          { email: 'test@example.com', name: 'Test User' }
        ],
        subject: 'Bulk Test Email từ Admin Dashboard',
        html: '<h1>Bulk Test Email</h1><p>Đây là bulk test email từ admin dashboard</p>'
      }, null, 2)
    };
    
    return templates[`${method} ${endpoint}`] || '';
  };

  const services = {
    'user-service': {
      name: 'User Service',
      port: 6001,
      endpoints: [
        { method: 'GET', path: '/api/users', description: 'Lấy danh sách người dùng' },
        { method: 'GET', path: '/api/users/count', description: 'Lấy số lượng người dùng' },
        { method: 'GET', path: '/api/users/:id', description: 'Lấy thông tin người dùng theo ID' },
        { method: 'POST', path: '/api/users', description: 'Tạo người dùng mới' },
        { method: 'PUT', path: '/api/users/:id', description: 'Cập nhật thông tin người dùng' },
        { method: 'DELETE', path: '/api/users/:id', description: 'Xóa người dùng (soft delete)' },
        { method: 'GET', path: '/api/users/profile', description: 'Lấy profile người dùng hiện tại' },
        { method: 'PUT', path: '/api/users/profile', description: 'Cập nhật profile người dùng hiện tại' }
      ]
    },
    'auth-service': {
      name: 'Auth Service',
      port: 6002,
      endpoints: [
        // Authentication endpoints
        { method: 'POST', path: '/api/auth/login', description: 'Đăng nhập người dùng' },
        { method: 'POST', path: '/api/auth/register', description: 'Đăng ký người dùng mới' },
        { method: 'POST', path: '/api/auth/logout', description: 'Đăng xuất người dùng' },
        { method: 'POST', path: '/api/auth/refresh', description: 'Làm mới token' },
        { method: 'POST', path: '/api/auth/verify', description: 'Xác thực token' },
        { method: 'GET', path: '/api/auth/me', description: 'Lấy thông tin người dùng hiện tại' },
        { method: 'PUT', path: '/api/auth/me', description: 'Cập nhật thông tin người dùng hiện tại' },
        { method: 'POST', path: '/api/auth/check-permission', description: 'Kiểm tra quyền hạn' },
        
        // Password management endpoints
        { method: 'POST', path: '/api/auth/change-password', description: 'Thay đổi mật khẩu' },
        { method: 'POST', path: '/api/auth/forgot-password', description: 'Quên mật khẩu' },
        { method: 'POST', path: '/api/auth/reset-password', description: 'Đặt lại mật khẩu' },
        { method: 'POST', path: '/api/auth/verify-email', description: 'Xác thực email' },
        { method: 'POST', path: '/api/auth/resend-verification', description: 'Gửi lại email xác thực' },
        { method: 'GET', path: '/api/auth/password-strength', description: 'Kiểm tra độ mạnh mật khẩu' },
        { method: 'POST', path: '/api/auth/generate-password', description: 'Tạo mật khẩu ngẫu nhiên' },
        
        // Session management endpoints
        { method: 'GET', path: '/api/auth/sessions', description: 'Lấy danh sách sessions' },
        { method: 'DELETE', path: '/api/auth/sessions/:id', description: 'Thu hồi session theo ID' },
        { method: 'DELETE', path: '/api/auth/sessions', description: 'Thu hồi tất cả sessions' },
        { method: 'GET', path: '/api/auth/sessions/stats', description: 'Thống kê sessions' },
        { method: 'POST', path: '/api/auth/sessions/cleanup', description: 'Dọn dẹp sessions cũ' },
        
        // RBAC endpoints
        { method: 'GET', path: '/api/rbac/roles', description: 'Lấy danh sách roles' },
        { method: 'POST', path: '/api/rbac/roles', description: 'Tạo role mới' },
        { method: 'GET', path: '/api/rbac/permissions', description: 'Lấy danh sách permissions' },
        { method: 'POST', path: '/api/rbac/permissions', description: 'Tạo permission mới' },
        { method: 'GET', path: '/api/rbac/users/:id/roles', description: 'Lấy roles của user' },
        { method: 'POST', path: '/api/rbac/users/:id/roles', description: 'Gán role cho user' },
        { method: 'GET', path: '/api/rbac/users/:id/permissions', description: 'Lấy permissions của user' }
      ]
    },
    'email-service': {
      name: 'Email Service',
      port: 6003,
      endpoints: [
        // Email sending endpoints
        { method: 'POST', path: '/api/email/send', description: 'Gửi email đơn lẻ' },
        { method: 'POST', path: '/api/email/send-bulk', description: 'Gửi email hàng loạt' },
        { method: 'POST', path: '/api/email/send-template', description: 'Gửi email từ template' },
        { method: 'GET', path: '/api/email/stats/delivery', description: 'Thống kê gửi email' },
        { method: 'GET', path: '/api/email/stats/queue', description: 'Thống kê queue email' },
        
        // Template management endpoints
        { method: 'GET', path: '/api/email/templates', description: 'Lấy danh sách templates' },
        { method: 'POST', path: '/api/email/templates', description: 'Tạo template mới' },
        { method: 'GET', path: '/api/email/templates/:id', description: 'Lấy template theo ID' },
        { method: 'PUT', path: '/api/email/templates/:id', description: 'Cập nhật template' },
        { method: 'DELETE', path: '/api/email/templates/:id', description: 'Xóa template' },
        { method: 'POST', path: '/api/email/templates/:id/test', description: 'Test template' },
        
        // Provider management endpoints
        { method: 'GET', path: '/api/email/providers', description: 'Lấy danh sách providers' },
        { method: 'GET', path: '/api/email/providers/active', description: 'Lấy provider đang hoạt động' },
        { method: 'GET', path: '/api/email/providers/:name', description: 'Lấy provider theo tên' },
        { method: 'POST', path: '/api/email/providers', description: 'Thêm provider mới' },
        { method: 'PUT', path: '/api/email/providers/:name/config', description: 'Cập nhật cấu hình provider' },
        { method: 'PUT', path: '/api/email/providers/:name/activate', description: 'Kích hoạt provider' },
        { method: 'DELETE', path: '/api/email/providers/:name', description: 'Xóa provider' },
        { method: 'POST', path: '/api/email/providers/:name/test', description: 'Test provider' },
        { method: 'GET', path: '/api/email/providers/:name/stats', description: 'Thống kê provider' },
        { method: 'GET', path: '/api/email/providers/:name/capabilities', description: 'Khả năng của provider' },
        { method: 'GET', path: '/api/email/providers/health/check', description: 'Kiểm tra sức khỏe tất cả providers' },
        { method: 'GET', path: '/api/email/providers/stats/summary', description: 'Tóm tắt thống kê providers' },
        { method: 'PUT', path: '/api/email/providers/:id/rate-limits', description: 'Cập nhật giới hạn tốc độ provider' },
        { method: 'GET', path: '/api/email/providers/:name/health', description: 'Trạng thái sức khỏe provider' },
        
        // Tracking endpoints
        { method: 'GET', path: '/api/email/tracking/:token', description: 'Lấy thông tin tracking theo token' },
        { method: 'GET', path: '/api/email/tracking/:token/pixel.gif', description: 'Lấy tracking pixel (1x1 GIF)' },
        { method: 'GET', path: '/api/email/tracking/link/:token', description: 'Track link click' },
        { method: 'GET', path: '/api/email/tracking/stats/overview', description: 'Tổng quan thống kê tracking' },
        { method: 'GET', path: '/api/email/tracking/analytics/summary', description: 'Tóm tắt analytics tracking' },
        { method: 'GET', path: '/api/email/tracking/email/:email', description: 'Lấy tracking events theo email' },
        { method: 'POST', path: '/api/email/tracking/pixel/create', description: 'Tạo tracking pixel URL' },
        { method: 'POST', path: '/api/email/tracking/link/create', description: 'Tạo tracking link URL' },
        { method: 'POST', path: '/api/email/tracking/event', description: 'Track custom event' },
        { method: 'POST', path: '/api/email/tracking/cleanup', description: 'Dọn dẹp dữ liệu tracking cũ' },
        { method: 'GET', path: '/api/email/tracking/log/:logId', description: 'Lấy email tracking theo log ID' }
      ]
    }
  };

  const handleTestAPI = async () => {
    if (!selectedEndpoint) return;
    
    setLoading(true);
    setResponse('');
    
    try {
      const service = services[selectedService as keyof typeof services];
      const url = `http://localhost:${service.port}${selectedEndpoint}`;
      
      // Auto login if needed for protected endpoints
      let token = authToken;
      if (!token && (selectedEndpoint.includes('/auth/') || requestMethod !== 'GET')) {
        token = await autoLogin();
      }
      
      const options: RequestInit = {
        method: requestMethod,
        headers: {
          'Content-Type': 'application/json',
        },
      };
      
      // Add authorization header if token exists
      if (token) {
        options.headers = {
          ...options.headers,
          'Authorization': `Bearer ${token}`
        };
      }
      
      if (requestMethod !== 'GET' && requestBody) {
        options.body = requestBody;
      }
      
      const res = await fetch(url, options);
      const data = await res.text();
      
      setResponse(JSON.stringify(JSON.parse(data), null, 2));
    } catch (error) {
      setResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEndpointSelect = (endpoint: any) => {
    setSelectedEndpoint(endpoint.path);
    setRequestMethod(endpoint.method);
    
    // Auto-fill request body template
    const template = getRequestBodyTemplate(endpoint.path, endpoint.method);
    setRequestBody(template);
    
    setResponse('');
  };

  return (
    <div className="px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">API Testing</h1>
        <p className="text-gray-400">Test các API endpoints của microservices</p>
        
        {/* Quick Actions */}
        <div className="mt-4 flex gap-3">
          <button
            onClick={autoLogin}
            disabled={isLoggedIn}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
          >
            {isLoggedIn ? '✅ Đã đăng nhập' : '🔑 Auto Login Admin'}
          </button>
          <button
            onClick={createTestUser}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            👤 Tạo Test User
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Service Selection */}
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-4">Chọn Service</h2>
          <div className="space-y-3">
            {Object.entries(services).map(([key, service]) => (
              <button
                key={key}
                onClick={() => {
                  setSelectedService(key);
                  setSelectedEndpoint('');
                  setResponse('');
                }}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  selectedService === key
                    ? 'bg-blue-600/20 border border-blue-500/30 text-blue-400'
                    : 'bg-gray-700/50 hover:bg-gray-700/70 text-gray-300'
                }`}
              >
                <div className="font-semibold">{service.name}</div>
                <div className="text-sm text-gray-400">Port: {service.port}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Endpoint Selection */}
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-4">Chọn Endpoint</h2>
          <div className="space-y-2">
            {services[selectedService as keyof typeof services].endpoints.map((endpoint, index) => (
              <button
                key={index}
                onClick={() => handleEndpointSelect(endpoint)}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  selectedEndpoint === endpoint.path
                    ? 'bg-green-600/20 border border-green-500/30'
                    : 'bg-gray-700/50 hover:bg-gray-700/70'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    endpoint.method === 'GET' ? 'bg-blue-500/20 text-blue-400' :
                    endpoint.method === 'POST' ? 'bg-green-500/20 text-green-400' :
                    endpoint.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {endpoint.method}
                  </span>
                  <span className="text-white font-mono text-sm">{endpoint.path}</span>
                </div>
                <div className="text-xs text-gray-400 mt-1">{endpoint.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Request Configuration */}
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-4">Cấu hình Request</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Method</label>
              <select
                value={requestMethod}
                onChange={(e) => setRequestMethod(e.target.value)}
                className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Request Body (JSON)</label>
              <textarea
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                placeholder='{"key": "value"}'
                className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white h-24 resize-none"
              />
            </div>

            <div className="space-y-2">
              <button
                onClick={handleTestAPI}
                disabled={!selectedEndpoint || loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg transition-colors"
              >
                {loading ? 'Testing...' : 'Test API'}
              </button>
              
              {requestMethod === 'GET' && (
                <button
                  onClick={handleTestAPI}
                  disabled={!selectedEndpoint || loading}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg transition-colors"
                >
                  🚀 Test ngay (GET)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Response */}
      {response && (
        <div className="mt-6 bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
          <h2 className="text-xl font-bold text-white mb-4">Response</h2>
          <pre className="bg-gray-900 p-4 rounded-lg text-green-400 text-sm overflow-x-auto">
            {response}
          </pre>
        </div>
      )}
    </div>
  );
};

const EmailServicePage = () => (
  <div className="px-6 py-8">
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-white mb-2">Email Service</h1>
      <p className="text-gray-400">Gửi email và quản lý template</p>
    </div>

    {/* Service Overview */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Port</p>
            <p className="text-2xl font-bold text-blue-400">6003</p>
          </div>
          <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
            <span className="text-blue-400 font-bold">E</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Status</p>
            <p className="text-2xl font-bold text-green-400">Healthy</p>
          </div>
          <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">Response Time</p>
            <p className="text-2xl font-bold text-purple-400">45ms</p>
          </div>
          <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    {/* API Endpoints */}
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 mb-8">
      <h2 className="text-xl font-bold text-white mb-6">API Endpoints</h2>
      <div className="space-y-4">
        {[
          { method: 'POST', endpoint: '/api/email/send', description: 'Gửi email đơn lẻ' },
          { method: 'POST', endpoint: '/api/email/send-bulk', description: 'Gửi email hàng loạt' },
          { method: 'POST', endpoint: '/api/email/send-template', description: 'Gửi email bằng template' },
          { method: 'POST', endpoint: '/api/email/schedule', description: 'Lên lịch gửi email' },
          { method: 'GET', endpoint: '/api/email/status/:id', description: 'Kiểm tra trạng thái email' },
          { method: 'DELETE', endpoint: '/api/email/:id', description: 'Hủy email đã lên lịch' },
          { method: 'POST', endpoint: '/api/email/:id/retry', description: 'Gửi lại email thất bại' },
          { method: 'GET', endpoint: '/api/email/stats/delivery', description: 'Thống kê gửi email' },
          { method: 'GET', endpoint: '/api/email/stats/queue', description: 'Thống kê queue email' },
          { method: 'GET', endpoint: '/api/email/templates', description: 'Lấy danh sách templates' },
          { method: 'POST', endpoint: '/api/email/templates', description: 'Tạo template mới' },
          { method: 'GET', endpoint: '/api/email/templates/:id', description: 'Lấy template theo ID' },
          { method: 'PUT', endpoint: '/api/email/templates/:id', description: 'Cập nhật template' },
          { method: 'DELETE', endpoint: '/api/email/templates/:id', description: 'Xóa template' },
          { method: 'POST', endpoint: '/api/email/templates/:id/test', description: 'Test template' },
          { method: 'GET', endpoint: '/api/email/providers', description: 'Lấy danh sách email providers' },
          { method: 'POST', endpoint: '/api/email/providers', description: 'Tạo email provider mới' }
        ].map((api, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-xl">
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                api.method === 'GET' ? 'bg-blue-500/20 text-blue-400' :
                api.method === 'POST' ? 'bg-green-500/20 text-green-400' :
                api.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {api.method}
              </span>
              <code className="text-white font-mono">{api.endpoint}</code>
            </div>
            <p className="text-gray-400 text-sm">{api.description}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Service Actions */}
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
      <h2 className="text-xl font-bold text-white mb-6">Service Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button className="p-4 rounded-xl border border-gray-600/50 hover:border-blue-500/50 hover:bg-gray-700/50 transition-all duration-200 text-left">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">📧</div>
            <div>
              <h3 className="font-semibold text-white">Send Test Email</h3>
              <p className="text-sm text-gray-400">Gửi email test để kiểm tra</p>
            </div>
          </div>
        </button>
        <button className="p-4 rounded-xl border border-gray-600/50 hover:border-blue-500/50 hover:bg-gray-700/50 transition-all duration-200 text-left">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">📊</div>
            <div>
              <h3 className="font-semibold text-white">View Logs</h3>
              <p className="text-sm text-gray-400">Xem logs của Email Service</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  </div>
);

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [servicesHealth, setServicesHealth] = useState<{[key: string]: any}>({});
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Check health of all services
  const checkAllServicesHealth = async () => {
    const services = [
      { name: 'user-service', port: 6001, url: 'http://localhost:6001/health' },
      { name: 'auth-service', port: 6002, url: 'http://localhost:6002/health' },
      { name: 'email-service', port: 6003, url: 'http://localhost:6003/health' }
    ];

    const healthResults: {[key: string]: any} = {};

    for (const service of services) {
      try {
        const startTime = Date.now();
        const response = await fetch(service.url, { 
          method: 'GET',
          signal: AbortSignal.timeout(5000) // 5 second timeout
        });
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        
        const data = await response.json();
        
        healthResults[service.name] = {
          status: response.ok ? 'healthy' : 'unhealthy',
          statusCode: response.status,
          responseTime: responseTime,
          data: data,
          lastChecked: new Date().toISOString(),
          port: service.port
        };
      } catch (error) {
        healthResults[service.name] = {
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
          lastChecked: new Date().toISOString(),
          port: service.port
        };
      }
    }

    setServicesHealth(healthResults);
    return healthResults;
  };

  // Start monitoring services
  const startMonitoring = () => {
    setIsMonitoring(true);
    checkAllServicesHealth(); // Initial check
    
    const interval = setInterval(() => {
      if (isMonitoring) {
        checkAllServicesHealth();
      } else {
        clearInterval(interval);
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  };

  // Stop monitoring
  const stopMonitoring = () => {
    setIsMonitoring(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900/95 backdrop-blur-sm border-r border-gray-700/50 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Admin Panel</h1>
                <p className="text-xs text-gray-400">Microservice System</p>
              </div>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            <button 
              onClick={() => setCurrentPage('dashboard')}
              className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                currentPage === 'dashboard' 
                  ? 'text-white bg-blue-600/20 border border-blue-500/30' 
                  : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              </svg>
              <span className="font-medium">Dashboard</span>
            </button>
            
            {/* System Management Section */}
            <div className="space-y-2">
              <div className="px-4 py-2">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">System Management</h3>
              </div>
              
              <button 
                onClick={() => setCurrentPage('services')}
                className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  (currentPage === 'services' || currentPage === 'user-service' || currentPage === 'auth-service' || currentPage === 'email-service')
                    ? 'text-white bg-blue-600/20 border border-blue-500/30' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span>Services</span>
              </button>
              
              {/* Service Submenu */}
              {(currentPage === 'services' || currentPage === 'user-service' || currentPage === 'auth-service' || currentPage === 'email-service') && (
                <div className="ml-4 space-y-2">
                  <button 
                    onClick={() => setCurrentPage('user-service')}
                    className={`flex items-center space-x-3 px-4 py-2 w-full text-left text-sm rounded-lg transition-colors ${
                      currentPage === 'user-service' 
                        ? 'text-blue-400 bg-blue-600/20 border border-blue-500/30' 
                        : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                    <span>User Service</span>
                  </button>
                  <button 
                    onClick={() => setCurrentPage('auth-service')}
                    className={`flex items-center space-x-3 px-4 py-2 w-full text-left text-sm rounded-lg transition-colors ${
                      currentPage === 'auth-service' 
                        ? 'text-green-400 bg-green-600/20 border border-green-500/30' 
                        : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                    <span>Auth Service</span>
                  </button>
                  <button 
                    onClick={() => setCurrentPage('email-service')}
                    className={`flex items-center space-x-3 px-4 py-2 w-full text-left text-sm rounded-lg transition-colors ${
                      currentPage === 'email-service' 
                        ? 'text-purple-400 bg-purple-600/20 border border-purple-500/30' 
                        : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                    <span>Email Service</span>
                  </button>
                </div>
              )}
              
              <button
                onClick={() => setCurrentPage('service-monitor')}
                className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  currentPage === 'service-monitor' 
                    ? 'text-white bg-blue-600/20 border border-blue-500/30' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Service Monitor</span>
              </button>

              <button
                onClick={() => setCurrentPage('api-testing')}
                className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  currentPage === 'api-testing' 
                    ? 'text-white bg-blue-600/20 border border-blue-500/30' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>API Testing</span>
              </button>

              <button
                onClick={() => setCurrentPage('health-checks')}
                className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  currentPage === 'health-checks' 
                    ? 'text-white bg-blue-600/20 border border-blue-500/30' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span>Health Checks</span>
              </button>

              <button
                onClick={() => setCurrentPage('system-logs')}
                className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  currentPage === 'system-logs' 
                    ? 'text-white bg-blue-600/20 border border-blue-500/30' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <span>System Logs</span>
              </button>

              <button
                onClick={() => setCurrentPage('settings')}
                className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  currentPage === 'settings' 
                    ? 'text-white bg-blue-600/20 border border-blue-500/30' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Settings</span>
              </button>
            </div>
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-700/50">
            <div className="flex items-center space-x-3 p-3 bg-gray-800/50 rounded-lg">
              <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-white">A</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">Admin User</p>
                <p className="text-xs text-gray-400">admin@example.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Top Header */}
        <header className="bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-40">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                  <p className="text-sm text-gray-400">Microservice Management System</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 px-3 py-2 bg-green-900/30 rounded-full border border-green-500/30">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-400">All Systems Operational</span>
                </div>
                <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5-5-5h5v-5a7.5 7.5 0 00-15 0v5h5l-5 5-5-5h5v-5a7.5 7.5 0 0115 0v5z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Render content based on current page */}
        {currentPage === 'dashboard' && (
        <div className="px-6 py-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Total Services</p>
                  <p className="text-3xl font-bold text-white">3</p>
                </div>
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="text-sm text-green-400 font-medium">+100%</span>
                <span className="text-sm text-gray-500 ml-2">from last month</span>
              </div>
            </div>

            <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Healthy Services</p>
                  <p className="text-3xl font-bold text-green-400">3</p>
                </div>
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="text-sm text-green-400 font-medium">100%</span>
                <span className="text-sm text-gray-500 ml-2">uptime</span>
              </div>
            </div>

            <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Response Time</p>
                  <p className="text-3xl font-bold text-blue-400">45ms</p>
                </div>
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="text-sm text-blue-400 font-medium">-12ms</span>
                <span className="text-sm text-gray-500 ml-2">from last hour</span>
              </div>
            </div>

            <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Total Requests</p>
                  <p className="text-3xl font-bold text-purple-400">1.2K</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="text-sm text-purple-400 font-medium">+23%</span>
                <span className="text-sm text-gray-500 ml-2">from last week</span>
              </div>
            </div>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Services Status */}
            <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Services Status</h2>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-400">Live</span>
                </div>
              </div>
              
              <div className="space-y-4">
                {[
                  { name: 'User Service', port: 6001, status: 'healthy', responseTime: '23ms' },
                  { name: 'Auth Service', port: 6002, status: 'healthy', responseTime: '31ms' },
                  { name: 'Email Service', port: 6003, status: 'healthy', responseTime: '45ms' }
                ].map((service, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-xl border border-gray-600/50 hover:bg-gray-700/70 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{service.port.toString().slice(-2)}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{service.name}</h3>
                        <p className="text-sm text-gray-400">Port {service.port}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-sm font-medium text-white">{service.responseTime}</p>
                        <p className="text-xs text-gray-400">Response time</p>
                      </div>
                      <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 rounded-full border border-green-500/30">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span className="text-sm font-medium text-green-400 capitalize">{service.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-lg">
              <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { title: 'Test API Endpoints', description: 'Run health checks on all services', icon: '🔍', color: 'blue' },
                  { title: 'View System Logs', description: 'Monitor real-time application logs', icon: '📋', color: 'gray' },
                  { title: 'Restart Services', description: 'Restart all microservices', icon: '🔄', color: 'green' },
                  { title: 'Database Status', description: 'Check database connections', icon: '🗄️', color: 'purple' }
                ].map((action, index) => (
                  <button key={index} className="p-4 rounded-xl border border-gray-600/50 hover:border-blue-500/50 hover:bg-gray-700/50 transition-all duration-200 text-left group">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{action.icon}</div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white group-hover:text-gray-300">{action.title}</h3>
                        <p className="text-sm text-gray-400">{action.description}</p>
                      </div>
                      <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Recent Activity</h2>
              <button className="text-sm text-blue-400 hover:text-blue-300 font-medium">View all</button>
            </div>
            
            <div className="space-y-4">
              {[
                { service: 'User Service', action: 'Health check passed', time: '2 minutes ago', status: 'success' },
                { service: 'Auth Service', action: 'Health check passed', time: '2 minutes ago', status: 'success' },
                { service: 'Email Service', action: 'Health check passed', time: '2 minutes ago', status: 'success' },
                { service: 'Database', action: 'Connection pool optimized', time: '5 minutes ago', status: 'info' },
                { service: 'System', action: 'Memory usage normalized', time: '8 minutes ago', status: 'info' }
              ].map((activity, index) => (
                <div key={index} className="flex items-center space-x-4 p-4 bg-gray-700/50 rounded-xl hover:bg-gray-700/70 transition-colors">
                  <div className={`w-3 h-3 rounded-full ${
                    activity.status === 'success' ? 'bg-green-400' : 
                    activity.status === 'info' ? 'bg-blue-400' : 'bg-yellow-400'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{activity.service}</p>
                    <p className="text-sm text-gray-400">{activity.action}</p>
                  </div>
                  <span className="text-xs text-gray-500">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}

            {/* Service Pages */}
            {currentPage === 'user-service' && <UserServicePage />}
            {currentPage === 'auth-service' && <AuthServicePage />}
            {currentPage === 'email-service' && <EmailServicePage />}
            {currentPage === 'service-monitor' && (
              <ServiceMonitorPage
                servicesHealth={servicesHealth}
                isMonitoring={isMonitoring}
                checkAllServicesHealth={checkAllServicesHealth}
                startMonitoring={startMonitoring}
                stopMonitoring={stopMonitoring}
              />
            )}
            {currentPage === 'api-testing' && <APITestingPage />}
            {currentPage === 'health-checks' && (
              <HealthChecksPage
                servicesHealth={servicesHealth}
                checkAllServicesHealth={checkAllServicesHealth}
              />
            )}
            {currentPage === 'system-logs' && <SystemLogsPage />}
            {currentPage === 'settings' && <SettingsPage />}

        {/* Services Overview Page */}
        {currentPage === 'services' && (
          <div className="px-6 py-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Services Overview</h1>
              <p className="text-gray-400">Tổng quan về tất cả các microservices</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* User Service Card */}
              <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 cursor-pointer" onClick={() => setCurrentPage('user-service')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <span className="text-blue-400 font-bold text-lg">U</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">User Service</h3>
                      <p className="text-sm text-gray-400">Port 6001</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 rounded-full border border-green-500/30">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-400">Healthy</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Response Time:</span>
                    <span className="text-white">23ms</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Uptime:</span>
                    <span className="text-green-400">100%</span>
                  </div>
                </div>
              </div>

              {/* Auth Service Card */}
              <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 hover:border-green-500/50 transition-all duration-300 cursor-pointer" onClick={() => setCurrentPage('auth-service')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                      <span className="text-green-400 font-bold text-lg">A</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Auth Service</h3>
                      <p className="text-sm text-gray-400">Port 6002</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 rounded-full border border-green-500/30">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-400">Healthy</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Response Time:</span>
                    <span className="text-white">31ms</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Uptime:</span>
                    <span className="text-green-400">100%</span>
                  </div>
                </div>
              </div>

              {/* Email Service Card */}
              <div className="bg-gray-800/70 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 cursor-pointer" onClick={() => setCurrentPage('email-service')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                      <span className="text-purple-400 font-bold text-lg">E</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Email Service</h3>
                      <p className="text-sm text-gray-400">Port 6003</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 rounded-full border border-green-500/30">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-400">Healthy</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Response Time:</span>
                    <span className="text-white">45ms</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Uptime:</span>
                    <span className="text-green-400">100%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;