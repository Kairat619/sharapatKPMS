/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { UserRecord, UserRole } from '../types';
import { UserPlus, Edit3, Trash2, Ban, CheckCircle, RefreshCw, X } from 'lucide-react';

export const Users: React.FC = () => {
  const { t, currentUser } = useSettings();
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Modal configuration
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [formData, setFormData] = useState<Partial<UserRecord>>({
    email: '',
    name: '',
    role: 'Office Manager',
    department: 'Sales',
    status: 'Active'
  });
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await KPMSApiService.getUsers();
      // Map GAS headers
      const mapped = data.map((u: any) => ({
        email: u.Email,
        name: u.Name,
        role: u.Role as UserRole,
        department: u.Department,
        status: u.Status as 'Active' | 'Disabled',
        createdAt: u.CreatedAt
      }));
      setUsers(mapped);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error occurred listing operators.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenCreateModal = () => {
    setEditMode(false);
    setFormData({ email: '', name: '', role: 'Office Manager', department: 'Sales', status: 'Active' });
    setModalError(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (user: UserRecord) => {
    setEditMode(true);
    setFormData({ ...user });
    setModalError(null);
    setModalOpen(true);
  };

  const handleToggleStatus = async (user: UserRecord) => {
    const confirmation = window.confirm(
      `Are you sure you want to ${user.status === 'Active' ? 'Disable' : 'Enable'} the operator ${user.name}?`
    );
    if (!confirmation) return;

    try {
      setLoading(true);
      const updatedStatus = user.status === 'Active' ? 'Disabled' : 'Active';
      const payload = {
        name: user.name,
        role: user.role,
        department: user.department,
        status: updatedStatus
      };

      const res = await KPMSApiService.updateUser(user.email, payload);
      if (res.success) {
        fetchUsers();
      } else {
        setError(res.error || 'Failed to toggle user status');
        setLoading(false);
      }
    } catch (e: any) {
      setError(e.message || 'Error updating status');
      setLoading(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!formData.email || !formData.name) {
      setModalError("Please complete all operator credentials!");
      return;
    }

    try {
      if (editMode) {
        // Update
        const payload = {
          name: formData.name,
          role: formData.role,
          department: formData.department,
          status: formData.status
        };
        const res = await KPMSApiService.updateUser(formData.email, payload);
        if (res.success) {
          setModalOpen(false);
          fetchUsers();
        } else {
          setModalError(res.error || 'Update failed');
        }
      } else {
        // Create
        const res = await KPMSApiService.createUser(formData);
        if (res.success) {
          setModalOpen(false);
          fetchUsers();
        } else {
          setModalError(res.error || 'Profile generation failed');
        }
      }
    } catch (err: any) {
      setModalError(err.message || 'Error occurred communicating mutation.');
    }
  };

  if (loading && users.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-theme-panel w-1/4 rounded-lg animate-pulse" />
        <div className="h-44 bg-theme-panel rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-theme-white mb-1">
            {t('usersTitle')}
          </h2>
          <p className="text-sm text-theme-muted">
            {t('usersSubtitle')}
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-md hover:shadow-emerald-600/10 transition"
        >
          <UserPlus className="w-4 h-4 text-white" />
          {t('createUser')}
        </button>
      </div>

      {error && (
        <div className="text-rose-400 p-4 bg-rose-500/10 rounded-xl border border-rose-500/20 text-xs">
          {error}
        </div>
      )}

      {/* Grid of registered user personnel */}
      <div className="bg-theme-panel border border-theme-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono text-theme-muted border-collapse min-w-[650px]">
            <thead>
              <tr className="border-b border-theme-border text-theme-muted uppercase tracking-widest text-[9px] font-bold">
                <th className="py-3 px-4 md:py-3.5 md:px-6">display Name</th>
                <th className="py-3 px-4 md:py-3.5 md:px-6">{t('email')}</th>
                <th className="py-3 px-4 md:py-3.5 md:px-6">security Role</th>
                <th className="py-3 px-4 md:py-3.5 md:px-6">assigned workspace</th>
                <th className="py-3 px-4 md:py-3.5 md:px-6">operator Status</th>
                <th className="py-3 px-4 md:py-3.5 md:px-6 text-right">actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e293b]/55 font-sans">
              {users.map((user) => (
                <tr key={user.email} className={`hover:bg-theme-hover/30 transition ${user.status === 'Disabled' ? 'opacity-55' : ''}`}>
                  <td className="py-3 px-4 md:py-4 md:px-6 text-xs md:text-sm font-semibold text-theme-white">
                    {user.name}
                  </td>
                  <td className="py-3 px-4 md:py-4 md:px-6 text-[10px] md:text-xs text-theme-muted font-mono">
                    {user.email}
                  </td>
                  <td className="py-3 px-4 md:py-4 md:px-6">
                    <span className={`text-[9px] md:text-[10px] uppercase font-mono tracking-wider font-semibold px-2 md:px-2.5 py-0.5 rounded-full ${
                      user.role === 'Owner' ? 'bg-emerald-500/10 text-emerald-400' :
                      'bg-blue-500/10 text-blue-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 md:py-4 md:px-6 text-[10px] md:text-xs text-theme-muted font-mono">
                    {user.department}
                  </td>
                  <td className="py-3 px-4 md:py-4 md:px-6">
                    <div className="flex items-center gap-1.5 text-[11px] md:text-xs">
                      <span className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${user.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <span className="text-theme-muted">{user.status}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 md:py-4 md:px-6 text-right">
                    <div className="flex items-center justify-end gap-1 md:gap-2">
                      <button
                        onClick={() => handleOpenEditModal(user)}
                        className="p-1 md:px-2.5 bg-theme-hover/55 text-theme-muted hover:text-white rounded-md hover:bg-gray-800 transition text-[10px] font-semibold flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3 text-theme-muted" />
                        <span className="hidden md:inline">Edit</span>
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user)}
                        title={user.status === 'Active' ? 'Disable operator' : 'Enable operator'}
                        className={`p-1.5 rounded-md transition ${
                          user.status === 'Active' ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creation and editing Pop-up modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 z-50 animate-fade-in">
          <div className="bg-theme-panel border border-theme-border-sub rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-theme-muted hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-theme-white mb-4">
              {editMode ? t('editUser') : t('createUser')}
            </h3>

            {modalError && (
              <div className="text-rose-400 p-3 bg-rose-500/10 rounded-lg border border-rose-500/25 text-xs mb-4">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-4 text-xs">
              <div>
                <label className="block text-theme-muted mb-1 font-medium">{t('email')}</label>
                <input
                  type="email"
                  required
                  disabled={editMode}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. employee@sharapat.com"
                  className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-white placeholder-theme-dim focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-theme-muted mb-1 font-medium">{t('fullName')}</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Display name"
                  className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-white placeholder-theme-dim focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-theme-muted mb-1 font-medium">Assigned Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="Owner">Owner (Full access)</option>
                    <option value="Office Manager">Office Manager (Limited access)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-theme-muted mb-1 font-medium">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-theme-hover border border-theme-border-sub rounded-lg px-3 py-2 text-sm text-theme-text focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="Sales">Sales</option>
                    <option value="Livestream">Livestream</option>
                    <option value="SMM">SMM</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Warehouse">Warehouse</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-theme-border/55 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-theme-hover hover:bg-theme-accent-hover rounded-lg font-semibold text-theme-muted text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-md transition"
                >
                  {t('saveProfile')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
