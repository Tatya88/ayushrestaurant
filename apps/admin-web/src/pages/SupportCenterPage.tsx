import React, { useState } from 'react';
import {
  Headphones,
  Send,
  ShieldCheck,
  PlusCircle,
  Trash2,
  Radio,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  useSupport,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
  type SupportTicket,
} from '../context/SupportContext';

export default function SupportCenterPage() {
  const { user } = useAuth();
  const userName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Staff Member';
  const { showToast } = useToast();
  const { tickets, createTicket, updateTicketStatus, replyToTicket, deleteTicket } = useSupport();

  // Role detection
  const isManagement =
    user?.roles?.includes('PLATFORM_ADMIN') ||
    user?.roles?.includes('ORGANIZATION_OWNER') ||
    user?.roles?.includes('BRANCH_MANAGER');

  // UI state
  const [activeTab, setActiveTab] = useState<'inbox' | 'request'>(isManagement ? 'inbox' : 'request');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');

  // Form state for creating ticket
  const defaultStation = user?.roles?.includes('WAITER')
    ? 'Table POS (Waiter)'
    : user?.roles?.includes('CASHIER')
    ? 'Billing Station 1'
    : user?.roles?.includes('KITCHEN_STAFF')
    ? 'Kitchen Line (KDS)'
    : 'Outlet Station';

  const [formStation, setFormStation] = useState(defaultStation);
  const [formOutlet, setFormOutlet] = useState('Pune FC Road');
  const [formPriority, setFormPriority] = useState<TicketPriority>('NORMAL');
  const [formCategory, setFormCategory] = useState<TicketCategory>('POS_SOFTWARE');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');

  // Inbox filters
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [outletFilter, setOutletFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubject.trim() || !formMessage.trim()) {
      showToast('Please provide a subject and description', 'warning');
      return;
    }

    const newTicket = createTicket({
      outlet: formOutlet,
      station: formStation,
      senderName: userName,
      senderEmail: user?.email || 'staff@saihotel.test',
      senderRole: user?.roles?.[0] || 'STAFF',
      priority: formPriority,
      category: formCategory,
      subject: formSubject.trim(),
      message: formMessage.trim(),
    });

    showToast(
      `Assistance Ticket #${newTicket.id} submitted to Restaurant Management`,
      'success',
      'Request Dispatched'
    );

    setFormSubject('');
    setFormMessage('');
    if (!isManagement) {
      setSelectedTicket(newTicket);
    } else {
      setActiveTab('inbox');
    }
  };

  const handleSendReply = (ticketId: string) => {
    if (!replyText.trim()) return;
    replyToTicket(
      ticketId,
      replyText.trim(),
      userName,
      user?.roles?.[0] || 'ADMIN'
    );
    showToast('Reply dispatched to terminal', 'info');
    setReplyText('');

    // Keep selected ticket updated
    const updated = tickets.find((t) => t.id === ticketId);
    if (updated) setSelectedTicket(updated);
  };

  const filteredTickets = tickets.filter((t) => {
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (outletFilter !== 'ALL' && t.outlet !== outletFilter) return false;
    if (searchTerm) {
      const match =
        t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.id.toLowerCase().includes(searchTerm.toLowerCase());
      if (!match) return false;
    }
    return true;
  });

  const openTicketsCount = tickets.filter((t) => t.status === 'OPEN').length;
  const inProgressCount = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED').length;

  return (
    <div style={{ padding: '28px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: '#ecfdf5',
                color: '#059669',
                padding: '3px 10px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.5px',
              }}
            >
              <Radio size={12} className="animate-pulse" />
              TERMINAL SUPPORT LINE ACTIVE
            </span>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>· Response SLA &lt; 5m</span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            Support & Terminal Assistance Center
          </h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>
            Instant incident reporting, hardware diagnostics, and central command dispatch for all outlets.
          </p>
        </div>

        {/* Tab Controls */}
        <div style={{ display: 'flex', gap: '8px', background: '#f1f5f9', padding: '4px', borderRadius: '10px' }}>
          {isManagement && (
            <button
              type="button"
              onClick={() => setActiveTab('inbox')}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'inbox' ? '#ffffff' : 'transparent',
                fontWeight: 700,
                fontSize: '13px',
                color: activeTab === 'inbox' ? '#0f172a' : '#64748b',
                boxShadow: activeTab === 'inbox' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Headphones size={15} />
              Support Inbox
              {openTicketsCount > 0 && (
                <span
                  style={{
                    background: '#ef4444',
                    color: '#ffffff',
                    padding: '1px 6px',
                    borderRadius: '10px',
                    fontSize: '11px',
                  }}
                >
                  {openTicketsCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('request')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'request' ? '#ffffff' : 'transparent',
              fontWeight: 700,
              fontSize: '13px',
              color: activeTab === 'request' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'request' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <PlusCircle size={15} />
            {isManagement ? 'Broadcast Alert / New Ticket' : 'Request Terminal Assistance'}
          </button>
        </div>
      </div>

      {/* Metrics Row (for managers & admins) */}
      {isManagement && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              padding: '18px 20px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Active Terminal Issues</span>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#ef4444', margin: '4px 0' }}>
              {openTicketsCount}
            </div>
            <small style={{ color: '#ef4444', fontWeight: 600 }}>Needs immediate intervention</small>
          </div>

          <div
            style={{
              background: '#ffffff',
              padding: '18px 20px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>In Diagnostics / Progress</span>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#f59e0b', margin: '4px 0' }}>
              {inProgressCount}
            </div>
            <small style={{ color: '#f59e0b', fontWeight: 600 }}>Being worked on by tech lead</small>
          </div>

          <div
            style={{
              background: '#ffffff',
              padding: '18px 20px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Resolved Today</span>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#10b981', margin: '4px 0' }}>
              {resolvedCount}
            </div>
            <small style={{ color: '#10b981', fontWeight: 600 }}>100% resolution rate</small>
          </div>

          <div
            style={{
              background: '#ffffff',
              padding: '18px 20px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          >
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Avg Response Latency</span>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
              2m 45s
            </div>
            <small style={{ color: '#059669', fontWeight: 600 }}>Exceeding 5m SLA target</small>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {activeTab === 'request' ? (
        /* Staff Assistance Request Form */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {/* Submission Card */}
          <div
            style={{
              background: '#ffffff',
              padding: '28px',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
            }}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
              Dispatch Urgent Assistance Request
            </h3>
            <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '13px' }}>
              Notifies the restaurant owner, branch manager, and technical administrator instantly.
            </p>

            <form onSubmit={handleCreateTicket} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Current Outlet
                  </label>
                  <select
                    value={formOutlet}
                    onChange={(e) => setFormOutlet(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  >
                    <option value="Pune FC Road">Pune FC Road Outlet</option>
                    <option value="Mumbai Bandra">Mumbai Bandra Outlet</option>
                    <option value="Nashik College Rd">Nashik College Rd Outlet</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Terminal / Station
                  </label>
                  <input
                    type="text"
                    value={formStation}
                    onChange={(e) => setFormStation(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Priority Level
                  </label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as TicketPriority)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  >
                    <option value="NORMAL">Normal (Query / Minor)</option>
                    <option value="URGENT">Urgent (Floor Delay / Handheld)</option>
                    <option value="CRITICAL">Critical (Billing / Line Blocked)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as TicketCategory)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  >
                    <option value="POS_SOFTWARE">POS Software / UI Bug</option>
                    <option value="HARDWARE_PRINTER">Receipt / KOT Printer Jam</option>
                    <option value="PAYMENT_GATEWAY">EDC / Card Machine / UPI</option>
                    <option value="KITCHEN_BUMP_BAR">Kitchen KDS / 86-Stockout</option>
                    <option value="STOCK_INVENTORY">Stock & Wastage Ledger</option>
                    <option value="GENERAL">General Operational Query</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Issue Summary
                </label>
                <input
                  type="text"
                  placeholder="e.g. Card machine EDC bluetooth disconnected at Table 4"
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Detailed Description & Steps to Reproduce
                </label>
                <textarea
                  rows={4}
                  placeholder="Explain what happened, error message shown on screen, or physical device behavior..."
                  value={formMessage}
                  onChange={(e) => setFormMessage(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="submit"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: '#e52432',
                    color: '#ffffff',
                    border: 'none',
                    padding: '11px 22px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <Send size={15} />
                  Dispatch Help Request
                </button>
              </div>
            </form>
          </div>

          {/* Quick Support Guide & Hotline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                background: '#ffffff',
                padding: '24px',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
              }}
            >
              <h4 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                Emergency Hotline & Escalations
              </h4>
              <p style={{ margin: '0 0 14px', color: '#64748b', fontSize: '13px', lineHeight: 1.5 }}>
                For active power failure or total terminal outages during peak service hours:
              </p>
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  padding: '14px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '10px',
                }}
              >
                <Headphones size={20} color="#e52432" />
                <div>
                  <strong style={{ display: 'block', fontSize: '13px' }}>Toll-Free POS Support</strong>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>+91 (020) 4800-EBIZ (24x7)</span>
                </div>
              </div>
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  padding: '14px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <ShieldCheck size={20} color="#059669" />
                <div>
                  <strong style={{ display: 'block', fontSize: '13px' }}>Manager Shift In-Charge</strong>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Priya Kulkarni · Intercom #201</span>
                </div>
              </div>
            </div>

            {/* My Active Tickets */}
            <div
              style={{
                background: '#ffffff',
                padding: '24px',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                flex: 1,
              }}
            >
              <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                Recent Terminal Activity
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {tickets.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      cursor: 'pointer',
                      background: selectedTicket?.id === t.id ? '#f8fafc' : '#ffffff',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '12px', color: '#0f172a' }}>{t.id}</strong>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '10px',
                          background:
                            t.status === 'RESOLVED'
                              ? '#dcfce7'
                              : t.status === 'IN_PROGRESS'
                              ? '#fef3c7'
                              : '#fee2e2',
                          color:
                            t.status === 'RESOLVED'
                              ? '#15803d'
                              : t.status === 'IN_PROGRESS'
                              ? '#b45309'
                              : '#b91c1c',
                        }}
                      >
                        {t.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155', fontWeight: 600, marginTop: '4px' }}>
                      {t.subject}
                    </div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                      {t.station} · {t.createdAt}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Owner & Admin Support Inbox */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '20px' }}>
          {/* Ticket List Pane */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '750px',
            }}
          >
            {/* Filter Bar */}
            <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input
                  type="text"
                  placeholder="Search tickets, stations, staff..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                    background: '#ffffff',
                  }}
                >
                  <option value="ALL">All Statuses ({tickets.length})</option>
                  <option value="OPEN">Open Only ({openTicketsCount})</option>
                  <option value="IN_PROGRESS">In Progress ({inProgressCount})</option>
                  <option value="RESOLVED">Resolved ({resolvedCount})</option>
                </select>

                <select
                  value={outletFilter}
                  onChange={(e) => setOutletFilter(e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                    background: '#ffffff',
                  }}
                >
                  <option value="ALL">All Outlets</option>
                  <option value="Pune FC Road">Pune FC Road</option>
                  <option value="Mumbai Bandra">Mumbai Bandra</option>
                  <option value="Nashik College Rd">Nashik College Rd</option>
                </select>
              </div>
            </div>

            {/* Scrollable Items */}
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {filteredTickets.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94a3b8' }}>
                  <Headphones size={36} style={{ margin: '0 auto 8px', color: '#cbd5e1' }} />
                  <p style={{ margin: 0, fontSize: '13px' }}>No support tickets matching current filters</p>
                </div>
              ) : (
                filteredTickets.map((ticket) => {
                  const isSelected = selectedTicket?.id === ticket.id;
                  return (
                    <div
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket)}
                      style={{
                        padding: '16px',
                        borderBottom: '1px solid #f1f5f9',
                        cursor: 'pointer',
                        background: isSelected ? '#f8fafc' : '#ffffff',
                        borderLeft: isSelected ? '4px solid #e52432' : '4px solid transparent',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                        <div>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 800,
                              color: '#64748b',
                              marginRight: '8px',
                            }}
                          >
                            {ticket.id}
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background:
                                ticket.priority === 'CRITICAL'
                                  ? '#fee2e2'
                                  : ticket.priority === 'URGENT'
                                  ? '#ffedd5'
                                  : '#f1f5f9',
                              color:
                                ticket.priority === 'CRITICAL'
                                  ? '#b91c1c'
                                  : ticket.priority === 'URGENT'
                                  ? '#c2410c'
                                  : '#475569',
                            }}
                          >
                            {ticket.priority}
                          </span>
                        </div>

                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '12px',
                            background:
                              ticket.status === 'RESOLVED'
                                ? '#dcfce7'
                                : ticket.status === 'IN_PROGRESS'
                                ? '#fef3c7'
                                : '#fee2e2',
                            color:
                              ticket.status === 'RESOLVED'
                                ? '#15803d'
                                : ticket.status === 'IN_PROGRESS'
                                ? '#b45309'
                                : '#b91c1c',
                          }}
                        >
                          {ticket.status}
                        </span>
                      </div>

                      <strong style={{ display: 'block', fontSize: '13px', color: '#0f172a', marginBottom: '4px' }}>
                        {ticket.subject}
                      </strong>

                      <p
                        style={{
                          margin: '0 0 8px',
                          color: '#64748b',
                          fontSize: '12px',
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {ticket.message}
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#94a3b8' }}>
                        <span>
                          {ticket.senderName} ({ticket.senderRole}) · {ticket.station}
                        </span>
                        <span>{ticket.createdAt}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Ticket Detail & Diagnostics Pane */}
          {selectedTicket ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '750px',
                overflowY: 'auto',
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#e52432' }}>
                      {selectedTicket.id}
                    </span>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>·</span>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                      {selectedTicket.outlet} ({selectedTicket.station})
                    </span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                    {selectedTicket.subject}
                  </h2>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => updateTicketStatus(selectedTicket.id, 'IN_PROGRESS')}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #f59e0b',
                      background: '#fffbeb',
                      color: '#b45309',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Set In Progress
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      updateTicketStatus(selectedTicket.id, 'RESOLVED');
                      showToast(`Ticket #${selectedTicket.id} marked as RESOLVED`, 'success');
                    }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #10b981',
                      background: '#ecfdf5',
                      color: '#059669',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Mark Resolved
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      deleteTicket(selectedTicket.id);
                      setSelectedTicket(null);
                      showToast('Ticket deleted', 'info');
                    }}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#64748b',
                      cursor: 'pointer',
                    }}
                    title="Delete ticket"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Sender Details */}
              <div
                style={{
                  background: '#f8fafc',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                }}
              >
                <div>
                  <span style={{ color: '#64748b' }}>Dispatched by: </span>
                  <strong>{selectedTicket.senderName}</strong> ({selectedTicket.senderRole})
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Category: </span>
                  <strong>{selectedTicket.category}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Time: </span>
                  <strong>{selectedTicket.createdAt}</strong>
                </div>
              </div>

              {/* Description Body */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ margin: '0 0 6px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                  Issue Description
                </h4>
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '14px',
                    fontSize: '13px',
                    color: '#1e293b',
                    lineHeight: 1.6,
                  }}
                >
                  {selectedTicket.message}
                </div>
              </div>

              {/* Replies Thread */}
              <div style={{ flex: 1, marginBottom: '20px' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                  Assistance Dispatch & Replies ({selectedTicket.replies.length})
                </h4>

                {selectedTicket.replies.length === 0 ? (
                  <p style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic', margin: '8px 0' }}>
                    No responses dispatched yet. Enter resolution notes below.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {selectedTicket.replies.map((reply) => (
                      <div
                        key={reply.id}
                        style={{
                          background: '#f1f5f9',
                          borderRadius: '8px',
                          padding: '12px 14px',
                          borderLeft: '3px solid #0f172a',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                          <strong>
                            {reply.senderName} ({reply.senderRole})
                          </strong>
                          <span style={{ color: '#64748b' }}>{reply.createdAt}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '13px', color: '#1e293b' }}>{reply.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reply Input Box */}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Type instructions or resolution dispatch to station..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendReply(selectedTicket.id);
                    }}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSendReply(selectedTicket.id)}
                    style={{
                      background: '#0f172a',
                      color: '#ffffff',
                      border: 'none',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Send size={14} /> Reply
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
                color: '#94a3b8',
              }}
            >
              <Headphones size={48} style={{ color: '#cbd5e1', marginBottom: '12px' }} />
              <h3 style={{ margin: '0 0 6px', color: '#475569', fontSize: '16px' }}>No Ticket Selected</h3>
              <p style={{ margin: 0, fontSize: '13px' }}>
                Select a ticket from the inbox on the left to review diagnostics and dispatch responses.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
