import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Scan, CheckCircle, AlertTriangle, User, Store, UserCog, TrendingUp, Lock, Zap, BarChart3, FileText } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [user, setUser] = React.useState(null);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      const redirectPath = 
        user?.role === 'admin' ? '/admin' :
        user?.role === 'retailer' ? '/retailer' :
        '/user';
      navigate(redirectPath);
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 sticky top-0 bg-white z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">FakeDetect</span>
            </div>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <button
                  onClick={handleGetStarted}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <button
                    onClick={() => navigate('/login')}
                    className="px-6 py-2 text-gray-700 hover:text-gray-900 font-medium"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => navigate('/register')}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Register
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
              <Zap className="h-4 w-4 mr-2" />
              AI-Powered Product Verification
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Detect Fake Products<br />
              <span className="text-blue-600">with Confidence</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              Advanced AI-powered image recognition using EfficientNet-B0 to verify product authenticity in real-time. Protect consumers, retailers, and brands from counterfeit products.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleGetStarted}
                className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Get Started Free
              </button>
              <button
                onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold text-lg border-2 border-gray-200"
              >
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Simple, fast, and accurate product verification in three easy steps
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="relative bg-white rounded-xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="absolute -top-4 left-8">
                <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">1</div>
              </div>
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 mt-4">
                <Scan className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-gray-900">Scan Product</h3>
              <p className="text-gray-600 leading-relaxed">
                Capture a clear photo of the product using your camera or upload an existing image from your device.
              </p>
            </div>

            <div className="relative bg-white rounded-xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="absolute -top-4 left-8">
                <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">2</div>
              </div>
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 mt-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-gray-900">AI Analysis</h3>
              <p className="text-gray-600 leading-relaxed">
                Our EfficientNet-B0 deep learning model analyzes the image and compares it with authentic product database in real-time.
              </p>
            </div>

            <div className="relative bg-white rounded-xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="absolute -top-4 left-8">
                <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">3</div>
              </div>
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mb-6 mt-4">
                <AlertTriangle className="h-8 w-8 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-gray-900">Get Results</h3>
              <p className="text-gray-600 leading-relaxed">
                Receive instant verification with confidence scores: Genuine (≥90%), Suspicious (75-89%), or Fake (&lt;75%).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Everyone
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive tools for consumers, retailers, and administrators
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <Scan className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Product Scanning</h3>
              <p className="text-gray-600 text-sm">
                Quick image-based verification with AI-powered detection
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <Lock className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Serial Verification</h3>
              <p className="text-gray-600 text-sm">
                Verify product authenticity using unique serial numbers
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <FileText className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Scan History</h3>
              <p className="text-gray-600 text-sm">
                Track all your verification attempts with detailed records
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <AlertTriangle className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Report Fakes</h3>
              <p className="text-gray-600 text-sm">
                Submit reports for suspicious products to help others
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <Store className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Product Management</h3>
              <p className="text-gray-600 text-sm">
                Retailers can add and manage authentic product databases
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <BarChart3 className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Scan Analytics</h3>
              <p className="text-gray-600 text-sm">
                View detailed analytics on product verification activity
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <UserCog className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">User Management</h3>
              <p className="text-gray-600 text-sm">
                Admin controls for managing users and retailer approvals
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-100">
              <TrendingUp className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">System Analytics</h3>
              <p className="text-gray-600 text-sm">
                Comprehensive insights and reporting dashboard
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* User Roles */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Built for Different User Types
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Tailored experiences for consumers, retailers, and system administrators
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl p-8 border-2 border-blue-200">
              <div className="bg-blue-600 w-14 h-14 rounded-full flex items-center justify-center mb-6">
                <User className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Consumers</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Scan products to verify authenticity</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Check serial numbers</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>View scan history</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Report fake products</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-white rounded-xl p-8 border-2 border-green-200">
              <div className="bg-green-600 w-14 h-14 rounded-full flex items-center justify-center mb-6">
                <Store className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Retailers</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Add authentic products to database</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Manage product catalog</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Track scan activity</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>View reports and analytics</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl p-8 border-2 border-purple-200">
              <div className="bg-purple-600 w-14 h-14 rounded-full flex items-center justify-center mb-6">
                <UserCog className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Administrators</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Approve retailer registrations</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Manage all users</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Review fake product reports</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Access system-wide analytics</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Trusted by Many</h2>
            <p className="text-xl text-blue-100">
              Delivering reliable product verification powered by AI
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div className="bg-white/10 backdrop-blur rounded-lg p-6">
              <div className="text-5xl font-bold mb-2">90%+</div>
              <div className="text-blue-100 text-lg">Accuracy Rate</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-6">
              <div className="text-5xl font-bold mb-2">AI</div>
              <div className="text-blue-100 text-lg">EfficientNet-B0</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-6">
              <div className="text-5xl font-bold mb-2">&lt;2s</div>
              <div className="text-blue-100 text-lg">Verification Time</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-6">
              <div className="text-5xl font-bold mb-2">24/7</div>
              <div className="text-blue-100 text-lg">Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Ready to Start Detecting Fakes?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of users protecting themselves from counterfeit products
          </p>
          <button
            onClick={handleGetStarted}
            className="px-10 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Get Started for Free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <Shield className="h-8 w-8 text-blue-400" />
                <span className="text-2xl font-bold">FakeDetect</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                AI-powered product verification system using EfficientNet-B0 deep learning to protect consumers from counterfeit products.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-lg">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Features</li>
                <li>How it Works</li>
                <li>Pricing</li>
                <li>FAQ</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-lg">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li>About Us</li>
                <li>Contact</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© 2025 FakeDetect. Built with React + Node.js + EfficientNet-B0 AI</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;