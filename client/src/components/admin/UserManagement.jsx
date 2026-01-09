import React, { useState, useEffect } from 'react';
import { Users, Search, Ban, CheckCircle, RefreshCw, Filter } from 'lucide-react';
import adminService from '../../services/adminService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    role: '',
    isBlocked: '',
    isApproved: '',
    search: ''
  });
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [page, filters]);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const params = { page, limit: 20 };
      if (filters.role) params.role = filters.role;
      if (filters.isBlocked) params.isBlocked = filters.isBlocked;
      if (filters.isApproved) params.isApproved = filters.isApproved;
      if (filters.search) params.search = filters.search;

      const response = await adminService.getAllUsers(params);

      if (response.success) {
        setUsers(response.data.users || []);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId, block) => {
    setProcessingId(userId);

    try {
      const response = await adminService.blockUser(userId, block);

      if (response.success) {
        toast.success(block ? 'User blocked successfully' : 'User unblocked successfully');
        fetchUsers();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update user status');
    } finally {
      setProcessingId(null);
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      user: 'badge-info',
      retailer: 'badge-warning',
      admin: 'badge-danger'
    };
    return <span className={`badge ${badges[role]}`}>{role}</span>;
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20 lg:pb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900">User Management</h2>
          <p className="text-sm text-gray-600 mt-1">View and manage all users</p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="btn btn-secondary flex items-center justify-center lg:justify-start"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-soft p-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input pl-10"
            />
          </div>
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="input"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="retailer">Retailer</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={filters.isBlocked}
            onChange={(e) => setFilters({ ...filters, isBlocked: e.target.value })}
            className="input"
          >
            <option value="">All Status</option>
            <option value="false">Active</option>
            <option value="true">Blocked</option>
          </select>
          <select
            value={filters.isApproved}
            onChange={(e) => setFilters({ ...filters, isApproved: e.target.value })}
            className="input"
          >
            <option value="">All Approval</option>
            <option value="true">Approved</option>
            <option value="false">Pending</option>
          </select>
        </div>
      </div>

      <ErrorMessage message={error} />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-soft p-4">
          <p className="text-sm text-gray-600">Total Users</p>
          <p className="text-2xl font-bold text-gray-900">{users.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-soft p-4">
          <p className="text-sm text-gray-600">Customers</p>
          <p className="text-2xl font-bold text-primary-600">
            {users.filter(u => u.role === 'user').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-soft p-4">
          <p className="text-sm text-gray-600">Retailers</p>
          <p className="text-2xl font-bold text-warning-600">
            {users.filter(u => u.role === 'retailer').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-soft p-4">
          <p className="text-sm text-gray-600">Blocked</p>
          <p className="text-2xl font-bold text-danger-600">
            {users.filter(u => u.isBlocked).length}
          </p>
        </div>
      </div>

      {/* Users Table */}
      {users.length === 0 ? (
        <div className="bg-white rounded-lg shadow-soft p-12 text-center">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Users Found</h3>
          <p className="text-gray-600">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          {/* Mobile View */}
          <div className="lg:hidden space-y-4">
            {users.map((user) => (
              <div key={user._id} className="bg-white rounded-lg shadow-soft p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{user.name}</h3>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                  {getRoleBadge(user.role)}
                </div>
                {user.role === 'retailer' && (
                  <p className="text-sm text-gray-600 mb-3">{user.businessName}</p>
                )}
                <div className="flex items-center justify-between text-sm mb-3">
                  <span className={user.isBlocked ? 'text-danger-600' : 'text-success-600'}>
                    {user.isBlocked ? '🔴 Blocked' : '🟢 Active'}
                  </span>
                  {user.role === 'retailer' && (
                    <span className={user.isApproved ? 'text-success-600' : 'text-warning-600'}>
                      {user.isApproved ? '✅ Approved' : '⏳ Pending'}
                    </span>
                  )}
                </div>
                {user.role !== 'admin' && (
                  <button
                    onClick={() => handleBlockUser(user._id, !user.isBlocked)}
                    disabled={processingId === user._id}
                    className={`w-full btn ${user.isBlocked ? 'btn-success' : 'btn-danger'} flex items-center justify-center`}
                  >
                    {processingId === user._id ? (
                      <LoadingSpinner size="sm" className="mr-2" />
                    ) : user.isBlocked ? (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    ) : (
                      <Ban className="h-4 w-4 mr-2" />
                    )}
                    {user.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block bg-white rounded-lg shadow-soft overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Business</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{user.name}</div>
                      <div className="text-sm text-gray-500">{user.phone || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{getRoleBadge(user.role)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {user.businessName || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <span className={`badge ${user.isBlocked ? 'badge-danger' : 'badge-success'}`}>
                          {user.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                        {user.role === 'retailer' && (
                          <span className={`badge ${user.isApproved ? 'badge-success' : 'badge-warning'}`}>
                            {user.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => handleBlockUser(user._id, !user.isBlocked)}
                          disabled={processingId === user._id}
                          className={`btn ${user.isBlocked ? 'btn-success' : 'btn-danger'} flex items-center`}
                        >
                          {processingId === user._id ? (
                            <LoadingSpinner size="sm" className="mr-2" />
                          ) : user.isBlocked ? (
                            <CheckCircle className="h-4 w-4 mr-2" />
                          ) : (
                            <Ban className="h-4 w-4 mr-2" />
                          )}
                          {user.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 pt-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-secondary"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UserManagement;