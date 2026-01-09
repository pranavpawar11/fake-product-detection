// pages/retailer/RetailerDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import {
  Package,
  Plus,
  Activity,
  AlertCircle,
  BarChart3,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import ProductList from '../../components/retailer/ProductList';
import AddProduct from '../../components/retailer/AddProduct';
import ScanActivity from '../../components/retailer/ScanActivity';
import RetailerReports from '../../components/retailer/RetailerReports';
import RetailerAnalytics from '../../components/retailer/RetailerAnalytics';

const RetailerDashboard = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  const menuItems = [
    { id: 'products', label: 'My Products', icon: Package },
    { id: 'add-product', label: 'Add Product', icon: Plus },
    { id: 'scan-activity', label: 'Scan Activity', icon: Activity },
    { id: 'reports', label: 'Reports', icon: AlertCircle },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'products':
        return <ProductList onAddProduct={() => setActiveTab('add-product')} />;
      case 'add-product':
        return <AddProduct />;
      case 'scan-activity':
        return <ScanActivity />;
      case 'reports':
        return <RetailerReports />;
      case 'analytics':
        return <RetailerAnalytics />;
      default:
        return <ProductList onAddProduct={() => setActiveTab('add-product')} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Fixed */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 fixed left-0 top-0 h-screen z-30`}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
            {sidebarOpen && <h1 className="text-xl font-bold text-primary-600">Retailer Panel</h1>}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-gray-200 flex-shrink-0">
            <div className={`flex items-center ${!sidebarOpen && 'justify-center'}`}>
              <div className="bg-primary-100 p-2 rounded-full">
                <Package className="h-6 w-6 text-primary-600" />
              </div>
              {sidebarOpen && (
                <div className="ml-3 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user?.businessName || user?.name}</p>
                  <p className="text-xs text-gray-600">Retailer</p>
                </div>
              )}
            </div>
          </div>

          {/* Menu Items - Scrollable */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center ${sidebarOpen ? 'px-4' : 'justify-center px-2'} py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-primary-50 text-primary-600 shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {sidebarOpen && <span className="ml-3 text-sm font-medium">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-200 flex-shrink-0">
            <button
              onClick={logout}
              className={`w-full flex items-center ${sidebarOpen ? 'px-4' : 'justify-center px-2'} py-3 text-danger-600 hover:bg-danger-50 rounded-lg transition-all`}
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && <span className="ml-3 text-sm font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - With left margin to account for fixed sidebar */}
      <div className={`flex-1 ${sidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300`}>
        <div className="min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export { RetailerDashboard };