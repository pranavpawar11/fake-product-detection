import React, { useState } from 'react';
import {
  Scan,
  History,
  Shield,
  AlertCircle,
  LogOut,
  Menu,
  X,
  FileText,
  ChevronRight,
  User
} from 'lucide-react';

// Import actual components
import ScanProduct from '../../components/user/ScanProduct';
import ScanHistory from '../../components/user/ScanHistory';
import VerifySerial from '../../components/user/VerifySerial';
import ReportFake from '../../components/user/ReportFake';
import MyReports from '../../components/user/MyReports';
import { useAuth } from '../../context/AuthContext';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('scan');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'scan', label: 'Scan Product', icon: Scan },
    { id: 'history', label: 'History', icon: History },
    { id: 'verify', label: 'Verify Product', icon: Shield },
    { id: 'report', label: 'Report Fake', icon: AlertCircle },
    { id: 'my-reports', label: 'My Reports', icon: FileText },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'scan': return <ScanProduct />;
      case 'history': return <ScanHistory />;
      case 'verify': return <VerifySerial />;
      case 'report': return <ReportFake />;
      case 'my-reports': return <MyReports />;
      default: return <ScanProduct />;
    }
  };

  return (
    <>
      {/* Mobile View */}
      <div className="lg:hidden min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        {/* Enhanced Mobile Header - Sticky */}
        <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2.5 rounded-xl shadow-lg">
                    <Scan className="h-5 w-5 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <h1 className="font-bold text-gray-900 text-lg">FakeDetect</h1>
                  <p className="text-xs text-gray-500">{user?.name}</p>
                </div>
              </div>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6 text-gray-700" />
                ) : (
                  <Menu className="h-6 w-6 text-gray-700" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <div className="border-t border-gray-100 bg-white shadow-xl">
              <nav className="p-3 space-y-1 max-h-96 overflow-y-auto">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-[0.98]'
                          : 'text-gray-700 hover:bg-gray-50 active:scale-95'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`p-2 rounded-lg ${isActive ? 'bg-white/20' : 'bg-gray-100'}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="ml-3 font-medium">{item.label}</span>
                      </div>
                      {isActive && <ChevronRight className="h-5 w-5" />}
                    </button>
                  );
                })}
                
                <div className="pt-3 mt-3 border-t border-gray-100">
                  <button
                    onClick={logout}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-red-600 hover:bg-red-50 rounded-xl transition-all active:scale-95"
                  >
                    <div className="flex items-center">
                      <div className="p-2 rounded-lg bg-red-50">
                        <LogOut className="h-5 w-5" />
                      </div>
                      <span className="ml-3 font-medium">Logout</span>
                    </div>
                  </button>
                </div>
              </nav>
            </div>
          )}
        </div>

        {/* Mobile Content */}
        <div className="px-4 py-6 pb-28">
          {renderContent()}
        </div>

        {/* Mobile Bottom Navigation - Fixed */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-2xl">
          <div className="flex items-center justify-around px-2 py-3 safe-area-bottom">
            {menuItems.slice(0, 4).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center py-2 px-3 rounded-xl transition-all duration-200 ${
                    isActive ? 'transform scale-110' : 'active:scale-95'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg' 
                      : 'bg-gray-100'
                  }`}>
                    <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-gray-600'}`} />
                  </div>
                  <span className={`text-xs mt-1.5 font-medium ${
                    isActive ? 'text-blue-600' : 'text-gray-600'
                  }`}>
                    {item.label.split(' ')[0]}
                  </span>
                  {isActive && (
                    <div className="w-1 h-1 bg-blue-600 rounded-full mt-1"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop View */}
      <div className="hidden lg:flex min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        {/* Desktop Sidebar - Fixed */}
        <div 
          className={`${
            sidebarOpen ? 'w-72' : 'w-20'
          } bg-white border-r border-gray-200 transition-all duration-300 fixed left-0 top-0 h-screen z-30 shadow-xl`}
        >
          <div className="h-full flex flex-col">
            {/* Logo Section */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-shrink-0 bg-gradient-to-r from-blue-50 to-purple-50">
              {sidebarOpen && (
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2.5 rounded-xl shadow-lg">
                    <Scan className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      FakeDetect
                    </h1>
                    <p className="text-xs text-gray-500">User Panel</p>
                  </div>
                </div>
              )}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-white rounded-lg transition-all shadow-sm"
              >
                {sidebarOpen ? (
                  <X className="h-5 w-5 text-gray-600" />
                ) : (
                  <Menu className="h-5 w-5 text-gray-600" />
                )}
              </button>
            </div>

            {/* User Info Card */}
            <div className="p-4 border-b border-gray-100 flex-shrink-0">
              <div className={`flex items-center ${!sidebarOpen && 'justify-center'}`}>
                <div className="relative">
                  <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                {sidebarOpen && (
                  <div className="ml-3 min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                    <p className="text-xs text-gray-500 truncate">Customer</p>
                  </div>
                )}
              </div>
            </div>

            {/* Menu Items - Scrollable */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between ${
                      sidebarOpen ? 'px-4' : 'justify-center px-2'
                    } py-3.5 rounded-xl transition-all duration-200 group ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-[0.98]'
                        : 'text-gray-700 hover:bg-gray-50 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`p-2 rounded-lg transition-all ${
                        isActive ? 'bg-white/20' : 'bg-gray-100 group-hover:bg-gray-200'
                      }`}>
                        <Icon className="h-5 w-5 flex-shrink-0" />
                      </div>
                      {sidebarOpen && (
                        <span className="ml-3 text-sm font-medium">{item.label}</span>
                      )}
                    </div>
                    {sidebarOpen && isActive && (
                      <ChevronRight className="h-5 w-5" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Logout Section */}
            <div className="p-4 border-t border-gray-100 flex-shrink-0">
              <button
                onClick={logout}
                className={`w-full flex items-center ${
                  sidebarOpen ? 'px-4' : 'justify-center px-2'
                } py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all`}
              >
                <LogOut className="h-5 w-5 flex-shrink-0" />
                {sidebarOpen && <span className="ml-3 text-sm font-medium">Logout</span>}
              </button>
            </div>
          </div>
        </div>

        {/* Main Content - With left margin for fixed sidebar */}
        <div 
          className={`flex-1 ${
            sidebarOpen ? 'ml-72' : 'ml-20'
          } transition-all duration-300`}
        >
          <div className="min-h-screen p-8">
            <div className="max-w-7xl mx-auto">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        .safe-area-bottom {
          padding-bottom: env(safe-area-inset-bottom);
        }
      `}</style>
    </>
  );
};

export default UserDashboard;