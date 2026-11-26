import React, { createContext, useContext, useState, useEffect } from 'react';

export type TicketPriority = 'NORMAL' | 'URGENT' | 'CRITICAL';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type TicketCategory =
  | 'HARDWARE_PRINTER'
  | 'POS_SOFTWARE'
  | 'PAYMENT_GATEWAY'
  | 'KITCHEN_BUMP_BAR'
  | 'STOCK_INVENTORY'
  | 'GENERAL';

export interface TicketReply {
  id: string;
  senderName: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  createdAt: string;
  outlet: string;
  station: string;
  senderName: string;
  senderEmail: string;
  senderRole: string;
  priority: TicketPriority;
  category: TicketCategory;
  subject: string;
  message: string;
  status: TicketStatus;
  replies: TicketReply[];
}

interface SupportContextType {
  tickets: SupportTicket[];
  createTicket: (data: Omit<SupportTicket, 'id' | 'createdAt' | 'status' | 'replies'>) => SupportTicket;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
  replyToTicket: (ticketId: string, replyMessage: string, senderName: string, senderRole: string) => void;
  deleteTicket: (ticketId: string) => void;
}

const STORAGE_KEY = 'ebiz_support_tickets_v1';

const defaultTickets: SupportTicket[] = [
  {
    id: 'TIC-1081',
    createdAt: 'Today, 02:40 PM',
    outlet: 'Pune FC Road',
    station: 'Table POS (Waiter)',
    senderName: 'Rahul Verma',
    senderEmail: 'waiter@saihotel.test',
    senderRole: 'WAITER',
    priority: 'URGENT',
    category: 'PAYMENT_GATEWAY',
    subject: 'Table T-04 handheld EDC bluetooth disconnected',
    message: 'Guests at table 4 want to pay via card. Handheld machine not pairing with terminal.',
    status: 'IN_PROGRESS',
    replies: [
      {
        id: 'REP-1',
        senderName: 'Rajesh Sharma (Owner)',
        senderRole: 'ORGANIZATION_OWNER',
        message: 'Rebooted EDC bluetooth router. Please re-pair from Settings > Bluetooth menu.',
        createdAt: 'Today, 02:45 PM',
      },
    ],
  },
  {
    id: 'TIC-1082',
    createdAt: 'Today, 02:15 PM',
    outlet: 'Pune FC Road',
    station: 'Billing Station 1',
    senderName: 'Amit Deshmukh',
    senderEmail: 'cashier@saihotel.test',
    senderRole: 'CASHIER',
    priority: 'CRITICAL',
    category: 'HARDWARE_PRINTER',
    subject: '80mm Thermal Receipt Printer paper feeder jammed',
    message: 'Thermal roll gear locked up during rush hour. Multiple bills queued up for print.',
    status: 'OPEN',
    replies: [],
  },
  {
    id: 'TIC-1083',
    createdAt: 'Today, 01:20 PM',
    outlet: 'Mumbai Bandra',
    station: 'Kitchen Line (KDS)',
    senderName: 'Chef Kunal',
    senderEmail: 'kitchen@saihotel.test',
    senderRole: 'KITCHEN_STAFF',
    priority: 'NORMAL',
    category: 'KITCHEN_BUMP_BAR',
    subject: '86-Stockout toggle sync took 45s to reflect on tablets',
    message: 'Sold out Biryani Handi item at 1:15pm but Captain punched order at 1:17pm. Need faster push notification sync.',
    status: 'OPEN',
    replies: [],
  },
  {
    id: 'TIC-1084',
    createdAt: 'Yesterday, 10:15 PM',
    outlet: 'Pune FC Road',
    station: 'Manager Terminal',
    senderName: 'Priya Kulkarni',
    senderEmail: 'manager@saihotel.test',
    senderRole: 'BRANCH_MANAGER',
    priority: 'NORMAL',
    category: 'STOCK_INVENTORY',
    subject: 'End-of-day Shift Float reconciled with ₹450 minor variance',
    message: 'Evening shift cashier deposited excess ₹450 from tips jar. Manually adjusted in ledger.',
    status: 'RESOLVED',
    replies: [
      {
        id: 'REP-2',
        senderName: 'Super Admin',
        senderRole: 'PLATFORM_ADMIN',
        message: 'Audited and approved variance in GST ledger.',
        createdAt: 'Yesterday, 11:00 PM',
      },
    ],
  },
];

const SupportContext = createContext<SupportContextType | undefined>(undefined);

export const SupportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved support tickets', e);
    }
    return defaultTickets;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
    } catch (e) {
      console.warn('Failed to persist support tickets', e);
    }
  }, [tickets]);

  const createTicket = (data: Omit<SupportTicket, 'id' | 'createdAt' | 'status' | 'replies'>): SupportTicket => {
    const newId = `TIC-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTicket: SupportTicket = {
      ...data,
      id: newId,
      createdAt: 'Just now',
      status: 'OPEN',
      replies: [],
    };
    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const updateTicketStatus = (ticketId: string, status: TicketStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
  };

  const replyToTicket = (ticketId: string, replyMessage: string, senderName: string, senderRole: string) => {
    const reply: TicketReply = {
      id: `REP-${Date.now()}`,
      senderName,
      senderRole,
      message: replyMessage,
      createdAt: 'Just now',
    };
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          return {
            ...t,
            status: t.status === 'OPEN' ? 'IN_PROGRESS' : t.status,
            replies: [...t.replies, reply],
          };
        }
        return t;
      })
    );
  };

  const deleteTicket = (ticketId: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
  };

  return (
    <SupportContext.Provider
      value={{
        tickets,
        createTicket,
        updateTicketStatus,
        replyToTicket,
        deleteTicket,
      }}
    >
      {children}
    </SupportContext.Provider>
  );
};

export const useSupport = (): SupportContextType => {
  const context = useContext(SupportContext);
  if (!context) {
    throw new Error('useSupport must be used within a SupportProvider');
  }
  return context;
};
