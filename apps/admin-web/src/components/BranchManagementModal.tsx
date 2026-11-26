import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  Building2,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import {
  getRestaurantBranches,
  addRestaurantBranch,
  updateRestaurantBranch,
  deleteRestaurantBranch,
  type RestaurantBranchRecord,
} from '../services/restaurantOperations';
import { getActiveRestaurant } from '../config/restaurants';
import { useToast } from '../context/ToastContext';

interface BranchManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BranchManagementModal: React.FC<BranchManagementModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { showToast } = useToast();
  const activeRestaurant = getActiveRestaurant();
  const [branches, setBranches] = useState<RestaurantBranchRecord[]>(() =>
    getRestaurantBranches(activeRestaurant.name)
  );

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [city, setCity] = useState(activeRestaurant.city || 'Pune');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('+91 98220 12345');
  const [managerName, setManagerName] = useState('');
  const [managerEmail, setManagerEmail] = useState('');
  const [activeTablesCount, setActiveTablesCount] = useState(10);
  const [status, setStatus] = useState<RestaurantBranchRecord['status']>('ACTIVE');
  const [errorMsg, setErrorMsg] = useState('');

  const refreshBranches = () => {
    const list = getRestaurantBranches(activeRestaurant.name);
    setBranches(list);
  };

  useEffect(() => {
    if (isOpen) {
      refreshBranches();
    }
  }, [isOpen, activeRestaurant.name]);

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setIsEditing(true);
    setEditingId(null);
    setName(`${activeRestaurant.city} Outlet ${branches.length + 1}`);
    setCity(activeRestaurant.city || 'Pune');
    setAddress(`Shop ${10 + branches.length}, Metro Mall, ${activeRestaurant.city}`);
    setPhone('+91 98220 55000');
    setManagerName(`Manager ${branches.length + 1}`);
    setManagerEmail(`manager${branches.length + 1}@${activeRestaurant.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.test`);
    setActiveTablesCount(12);
    setStatus('ACTIVE');
    setErrorMsg('');
  };

  const handleStartEdit = (b: RestaurantBranchRecord) => {
    setIsEditing(true);
    setEditingId(b.id);
    setName(b.name);
    setCity(b.city);
    setAddress(b.address);
    setPhone(b.phone);
    setManagerName(b.managerName);
    setManagerEmail(b.managerEmail);
    setActiveTablesCount(b.activeTablesCount);
    setStatus(b.status);
    setErrorMsg('');
  };

  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Branch outlet name is required');
      return;
    }

    try {
      if (editingId) {
        updateRestaurantBranch(activeRestaurant.name, editingId, {
          name: name.trim(),
          city: city.trim(),
          address: address.trim(),
          phone: phone.trim(),
          managerName: managerName.trim(),
          managerEmail: managerEmail.trim(),
          activeTablesCount: Number(activeTablesCount),
          status,
        });
        showToast(`${name} outlet updated successfully`, 'success', 'Outlet Updated');
      } else {
        addRestaurantBranch(activeRestaurant.name, {
          name: name.trim(),
          city: city.trim(),
          address: address.trim(),
          phone: phone.trim(),
          managerName: managerName.trim(),
          managerEmail: managerEmail.trim(),
          activeTablesCount: Number(activeTablesCount),
          status,
        });
        showToast(`New outlet "${name}" connected to fleet`, 'success', 'Outlet Created');
      }
      setIsEditing(false);
      refreshBranches();
    } catch {
      setErrorMsg('Failed to save outlet');
    }
  };

  const handleDeleteBranch = (id: string, branchName: string) => {
    if (confirm(`Remove outlet "${branchName}" from ${activeRestaurant.name}?`)) {
      deleteRestaurantBranch(activeRestaurant.name, id);
      showToast(`${branchName} outlet removed`, 'info', 'Outlet Deleted');
      refreshBranches();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 110,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          width: '100%',
          maxWidth: '920px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#e0e7ff',
                color: '#4338ca',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Building2 size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                Multi-Branch Outlets &amp; Store Management
              </h2>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                {activeRestaurant.name} • {branches.length} operational outlets in network
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={handleStartAdd}
              style={{
                background: '#4338ca',
                color: '#ffffff',
                border: 'none',
                padding: '8px 14px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Plus size={14} /> Add New Outlet
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Form Drawer (if editing or adding) */}
        {isEditing && (
          <form
            onSubmit={handleSaveBranch}
            style={{
              padding: '16px 24px',
              background: '#f8fafc',
              borderBottom: '2px solid #e2e8f0',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '12px',
              alignItems: 'end',
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Outlet Name *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Pune Highway Dining"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                City
              </label>
              <input
                required
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Contact Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Branch Manager Name
              </label>
              <input
                type="text"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Manager Email
              </label>
              <input
                type="email"
                value={managerEmail}
                onChange={(e) => setManagerEmail(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                Table Capacity
              </label>
              <input
                type="number"
                min="2"
                max="100"
                value={activeTablesCount}
                onChange={(e) => setActiveTablesCount(Number(e.target.value))}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="submit"
                style={{
                  flex: 1,
                  background: '#16a34a',
                  color: '#ffffff',
                  border: 'none',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {editingId ? 'Save Outlet' : 'Create Outlet'}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  background: '#e2e8f0',
                  color: '#475569',
                  border: 'none',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
            {errorMsg && (
              <div style={{ gridColumn: '1 / -1', color: '#dc2626', fontSize: '12px', fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}
          </form>
        )}

        {/* Branches Grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
              gap: '12px',
            }}
          >
            {branches.map((b) => (
              <div
                key={b.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>{b.name}</strong>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        background: b.status === 'ACTIVE' ? '#dcfce7' : '#fee2e2',
                        color: b.status === 'ACTIVE' ? '#166534' : '#991b1b',
                      }}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={13} color="#94a3b8" />
                      <span>{b.address || `${b.city} Center`}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={13} color="#94a3b8" />
                      <span>{b.phone}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={13} color="#94a3b8" />
                      <span>Manager: <strong>{b.managerName}</strong></span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '14px',
                    paddingTop: '10px',
                    borderTop: '1px solid #f1f5f9',
                  }}
                >
                  <span style={{ fontSize: '11px', color: '#475569', fontWeight: 600 }}>
                    {b.activeTablesCount} Floor Tables
                  </span>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(b)}
                      style={{
                        background: '#f1f5f9',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 8px',
                        cursor: 'pointer',
                        color: '#475569',
                      }}
                      title="Edit Outlet"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBranch(b.id, b.name)}
                      style={{
                        background: '#fef2f2',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 8px',
                        cursor: 'pointer',
                        color: '#dc2626',
                      }}
                      title="Delete Outlet"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
