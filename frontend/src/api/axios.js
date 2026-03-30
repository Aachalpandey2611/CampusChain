import axios from 'axios';

// --- FRONTEND-ONLY MOCK SYSTEM ---
// This system simulates a backend for deployment/demo purposes.
const MOCK_DATA = {
  '/auth/login': (data) => {
    const isAdmin = data.email?.includes('admin');
    return {
      success: true,
      token: 'mock-jwt-token',
      user: {
        id: '1',
        name: isAdmin ? 'Admin User' : 'Student Participant',
        email: data.email || 'user@campus.edu',
        role: isAdmin ? 'admin' : 'student',
        balance: 12500.75,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.email}`
      }
    };
  },
  '/auth/register': (data) => ({
    success: true,
    token: 'mock-jwt-token',
    user: { ...data, id: '2', role: 'student', balance: 500.00 }
  }),
  '/dashboard': () => ({
    success: true,
    stats: {
      totalBalance: 12500.75,
      monthlyIncome: 2400.00,
      monthlyExpense: 850.50,
      savingsRate: 64
    },
    recentTransactions: [
      { id: 'tx1', type: 'debit', amount: 45.00, merchant: 'Campus Cafeteria', date: new Date().toISOString() },
      { id: 'tx2', type: 'credit', amount: 1500.00, merchant: 'Stipend Deposit', date: new Date().toISOString() },
      { id: 'tx3', type: 'debit', amount: 120.00, merchant: 'University Bookstore', date: new Date().toISOString() },
    ]
  }),
  '/wallet': () => ({
    success: true,
    balance: 12500.75,
    walletId: 'CC-8829-XJ2',
    history: [
      { id: 'w1', type: 'credit', amount: 500, merchant: 'University Grant', status: 'completed', date: new Date().toISOString() },
      { id: 'w2', type: 'debit', amount: 50, merchant: 'Library Fine', status: 'completed', date: new Date().toISOString() }
    ]
  }),
  '/transactions': () => {
    const txs = [];
    const merchants = ['Campus Cafeteria', 'University Bookstore', 'Fee Payment', 'Library Service', 'Vending Gen-4', 'Stipend Deposit', 'Event Access', 'P2P Transfer'];
    const types = ['debit', 'credit', 'p2p', 'topup', 'fee'];
    
    for (let i = 0; i < 20; i++) {
        txs.push({
            id: 'tx-' + i,
            amount: Math.floor(Math.random() * 500) + 10,
            type: types[i % 5],
            status: i % 10 === 0 ? 'pending' : 'completed',
            merchant: merchants[i % merchants.length],
            date: new Date(Date.now() - (i * 3600000 * 2)).toISOString(), // Staggered dates
        });
    }
    return { success: true, transactions: txs };
  },
  '/admin/stats': () => ({
    success: true,
    stats: {
        totalUsers: 2842,
        grossVolume: 420000.50,
        systemIntegrity: 99.98,
        activeNodes: 12,
        totalTransactions: 12480,
        monthlyData: [
            { _id: { month: 1 }, volume: 45000, count: 1200 },
            { _id: { month: 2 }, volume: 52000, count: 1400 },
            { _id: { month: 3 }, volume: 61000, count: 1800 },
        ],
        volumeByType: [
            { _id: 'fees', total: 250000 },
            { _id: 'services', total: 120000 },
            { _id: 'p2p', total: 50000 },
        ]
    }
  }),
  '/admin/users': () => {
    const users = [];
    const names = ['Michael Jordan', 'Dr. Sarah Chen', 'James Wilson', 'Elena Rodriguez', 'Prof. Alan Turing', 'Ada Lovelace', 'Sherlock Holmes'];
    for (let i = 0; i < names.length; i++) {
        users.push({
            _id: 'u' + i,
            name: names[i],
            email: names[i].toLowerCase().replace(' ', '.') + '@campus.edu',
            campusId: (i % 2 === 0 ? 'STU-' : 'FAC-') + (1000 + i),
            balance: Math.floor(Math.random() * 5000) + 500,
            role: i === 1 ? 'admin' : (i % 3 === 0 ? 'vendor' : 'student'),
            isActive: i !== 5,
        });
    }
    return { success: true, users };
  },
  '/admin/transactions': () => {
    const txs = [];
    for (let i = 0; i < 10; i++) {
        txs.push({
            _id: 'atx-' + i,
            senderId: { name: 'User ' + i },
            receiverId: { name: 'Vendor ' + (i % 3) },
            amount: Math.floor(Math.random() * 100) + 5,
            status: 'completed',
            txHash: '0x' + Math.random().toString(16).slice(2, 40).toUpperCase(),
        });
    }
    return { success: true, transactions: txs };
  },
  '/insights/weekly': () => ({
    success: true,
    weekly: [
        { _id: { day: 1 }, total: 450 },
        { _id: { day: 2 }, total: 120 },
        { _id: { day: 3 }, total: 890 },
        { _id: { day: 4 }, total: 340 },
        { _id: { day: 5 }, total: 670 },
        { _id: { day: 6 }, total: 210 },
        { _id: { day: 7 }, total: 540 },
    ],
    byCategory: [
        { _id: 'Food', total: 1200 },
        { _id: 'Transport', total: 450 },
        { _id: 'Academics', total: 3200 },
        { _id: 'Entertainment', total: 800 },
    ]
  }),
  '/insights/monthly': () => ({
    success: true,
    monthly: {
        sent: [
            { _id: { year: 2024, month: 1 }, spent: 4500 },
            { _id: { year: 2024, month: 2 }, spent: 5200 },
            { _id: { year: 2024, month: 3 }, spent: 4800 },
        ],
        received: [
            { _id: { year: 2024, month: 1 }, received: 5000 },
            { _id: { year: 2024, month: 2 }, received: 4800 },
            { _id: { year: 2024, month: 3 }, received: 6000 },
        ]
    }
  }),
  '/recurring': () => ({
    success: true,
    recurring: [
        { _id: 'r1', merchant: 'Campus Housing', amount: 850.00, frequency: 'monthly', nextDate: '2024-04-01T00:00:00Z', isActive: true },
        { _id: 'r2', merchant: 'Meal Plan Standard', amount: 240.00, frequency: 'monthly', nextDate: '2024-04-05T00:00:00Z', isActive: true },
        { _id: 'r3', merchant: 'Gym Access', amount: 45.00, frequency: 'monthly', nextDate: '2024-04-12T00:00:00Z', isActive: false },
    ]
  })
};

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// INTERCEPTOR TO MOCK RESPONSES
api.interceptors.request.use(async (config) => {
  const url = config.url.split('?')[0].replace('/api', '');
  console.log(`[Mock API] Intercepting ${url}`, config.data);

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  let mockResponse = null;

  if (MOCK_DATA[url]) {
    mockResponse = MOCK_DATA[url](config.data || {});
  } else if (url.startsWith('/transactions/')) {
    // Dynamic transaction detail mock
    const txId = url.split('/').pop();
    mockResponse = {
      success: true,
      transaction: {
        _id: txId,
        amount: 450.00,
        type: 'debit',
        status: 'completed',
        merchant: 'Campus Bookstore',
        senderId: { name: 'Student Account', campusId: 'STU-8821' },
        receiverId: { name: 'Main Library', campusId: 'FAC-0012' },
        createdAt: new Date().toISOString(),
        note: 'Textbook purchase for CS-402',
        blockIndex: 492012,
        txHash: '0x' + Math.random().toString(16).slice(2, 40).toUpperCase(),
        prevHash: '0x' + Math.random().toString(16).slice(2, 40).toUpperCase(),
      }
    };
  }

  if (mockResponse) {
    config.adapter = () => {
      return Promise.resolve({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: config,
      });
    };
  } else {
     // Default mock for any other request
     config.adapter = () => {
        return Promise.resolve({
          data: { success: true, message: 'Mock data for ' + url },
          status: 200,
          statusText: 'OK',
          headers: {},
          config: config,
        });
      };
  }
  return config;
});

// Attach JWT to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('cc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cc_token');
      localStorage.removeItem('cc_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export default api;


