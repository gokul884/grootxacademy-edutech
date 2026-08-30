import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import Modal from '../../components/Modal';
import { Users, Plus, Edit2, Trash2, Shield, BookOpen, GraduationCap } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [batchId, setBatchId] = useState('');

  const loadData = async () => {
    try {
      const [uData, bData] = await Promise.all([
        apiFetch(`/admin/users${roleFilter ? `?role=${roleFilter}` : ''}`),
        apiFetch('/admin/batches')
      ]);
      setUsers(uData);
      setBatches(bData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [roleFilter]);

  const handleOpenModal = (userToEdit = null) => {
    if (userToEdit) {
      setEditingUser(userToEdit);
      setName(userToEdit.name);
      setEmail(userToEdit.email);
      setPassword('');
      setRole(userToEdit.role);
      setBatchId(userToEdit.batch_id || '');
    } else {
      setEditingUser(null);
      setName('');
      setEmail('');
      setPassword('');
      setRole('student');
      setBatchId('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { name, email, role, batch_id: batchId || null };
      if (password) payload.password = password;

      if (editingUser) {
        await apiFetch(`/admin/users/${editingUser.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await apiFetch('/admin/users', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to save user');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await apiFetch(`/admin/users/${id}`, { method: 'DELETE' });
        loadData();
      } catch (err) {
        alert('Failed to delete user');
      }
    }
  };

  const roleIcons = {
    admin: <Shield className="w-3.5 h-3.5 text-purple-600" />,
    tutor: <BookOpen className="w-3.5 h-3.5 text-emerald-600" />,
    student: <GraduationCap className="w-3.5 h-3.5 text-orange-600" />
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">User Management</h2>
          <p className="text-xs sm:text-sm text-slate-500">Manage students, tutors, administrators, and batch assignments</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer min-h-[44px] w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" /> Add New User
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl">
        {['', 'student', 'tutor', 'admin'].map((r) => (
          <button
            key={r}
            onClick={() => setRoleFilter(r)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer min-h-[44px] flex items-center justify-center ${
              roleFilter === r
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {r === '' ? 'All Roles' : r}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Batch Assignment</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{u.name}</td>
                  <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold capitalize bg-slate-100 border border-slate-200">
                      {roleIcons[u.role]}
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    {u.role === 'student' ? (
                      u.batch_name ? (
                        <span className="text-slate-800 font-medium">{u.batch_name}</span>
                      ) : (
                        <span className="text-rose-500 text-xs italic">Unassigned</span>
                      )
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => handleOpenModal(u)}
                        className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors min-w-[40px] min-h-[40px]"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors min-w-[40px] min-h-[40px]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile User Cards */}
        <div className="md:hidden divide-y divide-slate-100 p-3 space-y-3">
          {users.map((u) => (
            <div key={u.id} className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{u.name}</h4>
                  <p className="text-xs text-slate-500 font-mono truncate">{u.email}</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold capitalize bg-white border border-slate-200">
                  {roleIcons[u.role]}
                  {u.role}
                </span>
              </div>

              {u.role === 'student' && (
                <p className="text-xs text-slate-600">
                  <strong>Batch:</strong> {u.batch_name || <span className="text-rose-500 italic">Unassigned</span>}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/60">
                <button
                  onClick={() => handleOpenModal(u)}
                  className="px-3 py-2 bg-white border border-slate-200 text-orange-600 rounded-xl text-xs font-semibold flex items-center gap-1 min-h-[44px]"
                >
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(u.id)}
                  className="px-3 py-2 bg-white border border-rose-200 text-rose-600 rounded-xl text-xs font-semibold flex items-center gap-1 min-h-[44px]"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Edit User' : 'Create New User'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-medium outline-none min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@grootx.com"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-medium outline-none min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Password {editingUser && '(leave blank to keep current)'}
            </label>
            <input
              type="password"
              required={!editingUser}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-medium outline-none min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-medium outline-none min-h-[44px]"
            >
              <option value="student">Student</option>
              <option value="tutor">Tutor</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {role === 'student' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Assign to Batch</label>
              <select
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-medium outline-none min-h-[44px]"
              >
                <option value="">-- Select Batch --</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.course_name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl shadow-sm min-h-[44px]"
            >
              {editingUser ? 'Save User' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}