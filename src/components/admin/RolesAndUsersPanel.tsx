'use client';

import { Plus, Save, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Drawer, PageHeader, StatusBadge } from '@/components/admin/ui/AdminPrimitives';
import { adminFetch } from '@/lib/adminClient';

interface RoleItem {
  _id: string;
  key: string;
  name: string;
  permissions: Array<{ resource: string; actions: string[] }>;
}

interface UserItem {
  _id: string;
  name: string;
  email: string;
  roleKey: string;
  isActive: boolean;
  twoFactorEnabled?: boolean;
}

const RESOURCES = [
  'dashboard',
  'pages',
  'categories',
  'products',
  'finished-products',
  'applications',
  'attributes',
  'forms',
  'submissions',
  'enquiry-statuses',
  'languages',
  'translations',
  'email-templates',
  'email-rules',
  'redirects',
  'certifications',
  'media',
  'settings',
  'roles',
  'users',
  'audit',
];

const ACTIONS = ['read', 'create', 'update', 'delete', 'publish', 'export'];

export function RolesAndUsersPanel() {
  const [subTab, setSubTab] = useState<'users' | 'roles'>('users');
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(null);
  const [userDrawer, setUserDrawer] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', roleKey: 'editor' });

  const load = useCallback(async () => {
    const [rRes, uRes] = await Promise.all([
      adminFetch<{ items: RoleItem[] }>('/admin/roles?limit=50'),
      adminFetch<{ items: UserItem[] }>('/admin/users'),
    ]);
    if (rRes.ok && rRes.data?.items) {
      setRoles(rRes.data.items);
      setSelectedRole((prev) => prev || rRes.data?.items[0] || null);
    }
    if (uRes.ok && uRes.data?.items) setUsers(uRes.data.items);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([
      adminFetch<{ items: RoleItem[] }>('/admin/roles?limit=50'),
      adminFetch<{ items: UserItem[] }>('/admin/users'),
    ]).then(([rRes, uRes]) => {
      if (!active) return;
      if (rRes.ok && rRes.data?.items) {
        setRoles(rRes.data.items);
        if (rRes.data.items[0]) setSelectedRole(rRes.data.items[0]);
      }
      if (uRes.ok && uRes.data?.items) setUsers(uRes.data.items);
    });
    return () => {
      active = false;
    };
  }, []);

  function hasAction(role: RoleItem, resName: string, action: string): boolean {
    return role.permissions.some(
      (p) => (p.resource === '*' || p.resource === resName) && p.actions.includes(action)
    );
  }

  function togglePermission(resName: string, action: string) {
    if (!selectedRole) return;
    const existing = selectedRole.permissions.find((p) => p.resource === resName);
    let nextPerms = [...selectedRole.permissions];
    if (existing) {
      const nextActions = existing.actions.includes(action)
        ? existing.actions.filter((a) => a !== action)
        : [...existing.actions, action];
      nextPerms = nextPerms.map((p) =>
        p.resource === resName ? { ...p, actions: nextActions } : p
      );
    } else {
      nextPerms.push({ resource: resName, actions: [action] });
    }
    setSelectedRole({ ...selectedRole, permissions: nextPerms });
  }

  async function saveRole() {
    if (!selectedRole) return;
    const res = await adminFetch(`/admin/roles/${selectedRole._id}`, {
      method: 'PUT',
      body: JSON.stringify(selectedRole),
    });
    if (res.ok) {
      toast.success('Role permissions saved');
      void load();
    } else {
      toast.error(res.error || 'Failed to save role');
    }
  }

  async function createUser() {
    const res = await adminFetch('/admin/users', {
      method: 'POST',
      body: JSON.stringify({ ...newUser, isActive: true }),
    });
    if (res.ok) {
      toast.success('User created');
      setUserDrawer(false);
      setNewUser({ name: '', email: '', password: '', roleKey: 'editor' });
      void load();
    } else {
      toast.error(res.error || 'Failed to create user');
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Roles & Users"
        description="Manage admin team accounts, 2FA status, and dynamic RBAC permission matrices."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSubTab('users')}
              className={`h-9 rounded-[var(--adm-radius)] px-3.5 text-xs font-semibold ${
                subTab === 'users'
                  ? 'bg-[var(--adm-primary)] text-white'
                  : 'border border-[var(--adm-border)] bg-[var(--adm-surface)]'
              }`}
            >
              Users ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('roles')}
              className={`h-9 rounded-[var(--adm-radius)] px-3.5 text-xs font-semibold ${
                subTab === 'roles'
                  ? 'bg-[var(--adm-primary)] text-white'
                  : 'border border-[var(--adm-border)] bg-[var(--adm-surface)]'
              }`}
            >
              Permission Matrix ({roles.length})
            </button>
            {subTab === 'users' && (
              <button
                type="button"
                onClick={() => setUserDrawer(true)}
                className="inline-flex h-9 items-center gap-1 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-3.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add User
              </button>
            )}
          </div>
        }
      />

      {subTab === 'users' ? (
        <div className="overflow-x-auto rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-surface-2)] text-[var(--adm-muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">2FA</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-[var(--adm-border)] last:border-0">
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3 font-mono">{u.email}</td>
                  <td className="px-4 py-3 uppercase">{u.roleKey}</td>
                  <td className="px-4 py-3">
                    {u.twoFactorEnabled ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600">
                        <ShieldCheck className="h-3.5 w-3.5" /> Enabled
                      </span>
                    ) : (
                      <span className="text-[var(--adm-muted)]">Off</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={u.isActive ? 'Active' : 'Disabled'}
                      color={u.isActive ? '#15803d' : '#dc2626'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {roles.map((r) => (
                <button
                  key={r._id}
                  type="button"
                  onClick={() => setSelectedRole(r)}
                  className={`h-8 rounded-md px-3 text-xs font-semibold ${
                    selectedRole?._id === r._id
                      ? 'bg-[var(--adm-primary)] text-white'
                      : 'border border-[var(--adm-border)] bg-[var(--adm-surface)]'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>
            {selectedRole && (
              <button
                type="button"
                onClick={() => void saveRole()}
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
              >
                <Save className="h-3.5 w-3.5" />
                Save Matrix
              </button>
            )}
          </div>

          {selectedRole && (
            <div className="overflow-x-auto rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-surface-2)] text-[var(--adm-muted)]">
                  <tr>
                    <th className="px-4 py-3">Resource</th>
                    {ACTIONS.map((a) => (
                      <th key={a} className="px-3 py-3 text-center uppercase">
                        {a}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RESOURCES.map((resName) => (
                    <tr key={resName} className="border-b border-[var(--adm-border)] last:border-0">
                      <td className="px-4 py-2.5 font-mono font-semibold">{resName}</td>
                      {ACTIONS.map((a) => (
                        <td key={a} className="px-3 py-2.5 text-center">
                          <input
                            type="checkbox"
                            checked={hasAction(selectedRole, resName, a)}
                            disabled={selectedRole.key === 'super_admin'}
                            onChange={() => togglePermission(resName, a)}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Drawer
        open={userDrawer}
        onOpenChange={setUserDrawer}
        title="Invite / Create Admin User"
        footer={
          <button
            type="button"
            onClick={() => void createUser()}
            className="h-9 rounded-[var(--adm-radius)] bg-[var(--adm-primary)] px-4 text-xs font-semibold text-white"
          >
            Create User
          </button>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold">Full Name</label>
            <input
              type="text"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Email</label>
            <input
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Password (min 8 chars)</label>
            <input
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Role</label>
            <select
              value={newUser.roleKey}
              onChange={(e) => setNewUser({ ...newUser, roleKey: e.target.value })}
              className="mt-1 h-9 w-full rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-sm"
            >
              {roles.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
