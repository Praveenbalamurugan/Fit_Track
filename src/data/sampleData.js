import { getLastNMonths, getMonthKey } from '../utils/formatters';

function dateInMonth(monthKey, day) {
  const [y, m] = monthKey.split('-').map(Number);
  const maxDay = new Date(y, m, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), maxDay);
  return `${monthKey}-${String(safeDay).padStart(2, '0')}`;
}

export function createSampleData() {
  const months = getLastNMonths(6, getMonthKey());
  const [m0, m1, m2, m3, m4, m5] = months;

  const transactions = [
    // Current Month (m5)
    {
      id: 'tx_m5_01',
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 88000,
      date: dateInMonth(m5, 1),
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      notes: 'Primary monthly salary credit'
    },
    {
      id: 'tx_m5_02',
      type: 'income',
      title: 'UI Audit & Consulting',
      amount: 22500,
      date: dateInMonth(m5, 6),
      category: 'Freelancing',
      paymentMethod: 'UPI',
      notes: 'Design sprint retainer milestone'
    },
    {
      id: 'tx_m5_03',
      type: 'income',
      title: 'Index Fund Dividend',
      amount: 6400,
      date: dateInMonth(m5, 9),
      category: 'Investments',
      paymentMethod: 'Net Banking',
      notes: 'Quarterly equity dividend payout'
    },
    {
      id: 'tx_m5_04',
      type: 'expense',
      title: 'Apartment Rent & Maintenance',
      amount: 16500,
      date: dateInMonth(m5, 2),
      category: 'Bills',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly flat rent and society dues'
    },
    {
      id: 'tx_m5_05',
      type: 'expense',
      title: 'Fresh Groceries & Organic Mart',
      amount: 4850,
      date: dateInMonth(m5, 3),
      category: 'Food',
      paymentMethod: 'UPI',
      notes: 'Weekly kitchen essentials & fruits'
    },
    {
      id: 'tx_m5_06',
      type: 'expense',
      title: 'Metro Pass & Fuel Top-up',
      amount: 3400,
      date: dateInMonth(m5, 4),
      category: 'Transport',
      paymentMethod: 'UPI',
      notes: 'Commute pass and petrol refill'
    },
    {
      id: 'tx_m5_07',
      type: 'expense',
      title: 'Winter Jacket & Sneakers',
      amount: 6900,
      date: dateInMonth(m5, 5),
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      notes: 'Seasonal wardrobe upgrade'
    },
    {
      id: 'tx_m5_08',
      type: 'expense',
      title: 'Cloud Architecture Course',
      amount: 3800,
      date: dateInMonth(m5, 7),
      category: 'Education',
      paymentMethod: 'Debit Card',
      notes: 'Annual engineering certification prep'
    },
    {
      id: 'tx_m5_09',
      type: 'expense',
      title: 'Specialty Coffee & Dinner Out',
      amount: 3900,
      date: dateInMonth(m5, 8),
      category: 'Food',
      paymentMethod: 'UPI',
      notes: 'Weekend dinner with friends'
    },
    {
      id: 'tx_m5_10',
      type: 'expense',
      title: 'Annual Health Checkup',
      amount: 2800,
      date: dateInMonth(m5, 9),
      category: 'Healthcare',
      paymentMethod: 'Credit Card',
      notes: 'Preventive diagnostics & lab tests'
    },
    {
      id: 'tx_m5_11',
      type: 'expense',
      title: 'Streaming & IMAX Tickets',
      amount: 2150,
      date: dateInMonth(m5, 10),
      category: 'Entertainment',
      paymentMethod: 'Wallet',
      notes: 'Subscriptions and weekend cinema'
    },
    {
      id: 'tx_m5_12',
      type: 'expense',
      title: 'Home Stationery & Repairs',
      amount: 1450,
      date: dateInMonth(m5, 10),
      category: 'Other Expenses',
      paymentMethod: 'Cash',
      notes: 'Desk lamp & small hardware supplies'
    },

    // Month - 1 (m4)
    {
      id: 'tx_m4_01',
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 88000,
      date: dateInMonth(m4, 1),
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      notes: 'Primary monthly salary credit'
    },
    {
      id: 'tx_m4_02',
      type: 'income',
      title: 'Digital Template Store Revenue',
      amount: 19200,
      date: dateInMonth(m4, 14),
      category: 'Business',
      paymentMethod: 'Net Banking',
      notes: 'Monthly SaaS & UI kit payouts'
    },
    {
      id: 'tx_m4_03',
      type: 'income',
      title: 'Cashback & Referral Bonus',
      amount: 3200,
      date: dateInMonth(m4, 21),
      category: 'Other Income',
      paymentMethod: 'UPI',
      notes: 'Credit card reward redemption'
    },
    {
      id: 'tx_m4_04',
      type: 'expense',
      title: 'Rent & Fiber Broadband',
      amount: 17800,
      date: dateInMonth(m4, 2),
      category: 'Bills',
      paymentMethod: 'Bank Transfer',
      notes: 'Rent + gigabit internet + electricity'
    },
    {
      id: 'tx_m4_05',
      type: 'expense',
      title: 'Supermarket & Dining',
      amount: 8400,
      date: dateInMonth(m4, 9),
      category: 'Food',
      paymentMethod: 'UPI',
      notes: 'Monthly groceries and lunches'
    },
    {
      id: 'tx_m4_06',
      type: 'expense',
      title: 'Ergonomic Desk Accessories',
      amount: 5600,
      date: dateInMonth(m4, 16),
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      notes: 'Monitor arm and mechanical keycaps'
    },
    {
      id: 'tx_m4_07',
      type: 'expense',
      title: 'Cab Rides & Highway Toll',
      amount: 3950,
      date: dateInMonth(m4, 19),
      category: 'Transport',
      paymentMethod: 'UPI',
      notes: 'Intercity travel & cabs'
    },
    {
      id: 'tx_m4_08',
      type: 'expense',
      title: 'Concert Pass & Books',
      amount: 3400,
      date: dateInMonth(m4, 24),
      category: 'Entertainment',
      paymentMethod: 'Debit Card',
      notes: 'Live music show and weekend leisure'
    },

    // Month - 2 (m3)
    {
      id: 'tx_m3_01',
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 85000,
      date: dateInMonth(m3, 1),
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly salary credit'
    },
    {
      id: 'tx_m3_02',
      type: 'income',
      title: 'Frontend Consulting Sprint',
      amount: 26000,
      date: dateInMonth(m3, 18),
      category: 'Freelancing',
      paymentMethod: 'Bank Transfer',
      notes: 'React performance optimization project'
    },
    {
      id: 'tx_m3_03',
      type: 'expense',
      title: 'Apartment Rent & Utilities',
      amount: 17500,
      date: dateInMonth(m3, 3),
      category: 'Bills',
      paymentMethod: 'Bank Transfer',
      notes: 'Rent and electricity bill'
    },
    {
      id: 'tx_m3_04',
      type: 'expense',
      title: 'Groceries & Meal Prep',
      amount: 7600,
      date: dateInMonth(m3, 11),
      category: 'Food',
      paymentMethod: 'UPI',
      notes: 'Organic groceries & meal boxes'
    },
    {
      id: 'tx_m3_05',
      type: 'expense',
      title: 'Technical Books & Workshop',
      amount: 4900,
      date: dateInMonth(m3, 15),
      category: 'Education',
      paymentMethod: 'Credit Card',
      notes: 'System design workshop & ebooks'
    },
    {
      id: 'tx_m3_06',
      type: 'expense',
      title: 'Dental Consultation & Pharmacy',
      amount: 3200,
      date: dateInMonth(m3, 22),
      category: 'Healthcare',
      paymentMethod: 'UPI',
      notes: 'Routine dental care'
    },
    {
      id: 'tx_m3_07',
      type: 'expense',
      title: 'Festive Gifts & Apparel',
      amount: 7900,
      date: dateInMonth(m3, 25),
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      notes: 'Family gifts & clothing'
    },

    // Month - 3 (m2)
    {
      id: 'tx_m2_01',
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 85000,
      date: dateInMonth(m2, 1),
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly salary credit'
    },
    {
      id: 'tx_m2_02',
      type: 'income',
      title: 'Sovereign Bond Interest',
      amount: 9500,
      date: dateInMonth(m2, 12),
      category: 'Investments',
      paymentMethod: 'Net Banking',
      notes: 'Semi-annual bond yield payout'
    },
    {
      id: 'tx_m2_03',
      type: 'income',
      title: 'Digital Template Store Revenue',
      amount: 16400,
      date: dateInMonth(m2, 20),
      category: 'Business',
      paymentMethod: 'Net Banking',
      notes: 'Dashboard starter pack sales'
    },
    {
      id: 'tx_m2_04',
      type: 'expense',
      title: 'Rent & Gas Cylinder',
      amount: 17100,
      date: dateInMonth(m2, 2),
      category: 'Bills',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly apartment bills'
    },
    {
      id: 'tx_m2_05',
      type: 'expense',
      title: 'Dining & Groceries',
      amount: 7200,
      date: dateInMonth(m2, 10),
      category: 'Food',
      paymentMethod: 'UPI',
      notes: 'Groceries & weekend brunch'
    },
    {
      id: 'tx_m2_06',
      type: 'expense',
      title: 'Flight Booking & Cabs',
      amount: 9200,
      date: dateInMonth(m2, 16),
      category: 'Transport',
      paymentMethod: 'Credit Card',
      notes: 'Short family visit flight'
    },
    {
      id: 'tx_m2_07',
      type: 'expense',
      title: 'Fitness & Physiotherapy',
      amount: 3600,
      date: dateInMonth(m2, 23),
      category: 'Healthcare',
      paymentMethod: 'UPI',
      notes: 'Monthly gym & recovery session'
    },

    // Month - 4 (m1)
    {
      id: 'tx_m1_01',
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 85000,
      date: dateInMonth(m1, 1),
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly salary credit'
    },
    {
      id: 'tx_m1_02',
      type: 'income',
      title: 'Brand Website Revamp',
      amount: 24000,
      date: dateInMonth(m1, 17),
      category: 'Freelancing',
      paymentMethod: 'Bank Transfer',
      notes: 'Fintech landing page delivery'
    },
    {
      id: 'tx_m1_03',
      type: 'expense',
      title: 'Rent & Electricity',
      amount: 17300,
      date: dateInMonth(m1, 2),
      category: 'Bills',
      paymentMethod: 'Bank Transfer',
      notes: 'Fixed utilities & rent'
    },
    {
      id: 'tx_m1_04',
      type: 'expense',
      title: 'Groceries & Produce',
      amount: 6900,
      date: dateInMonth(m1, 8),
      category: 'Food',
      paymentMethod: 'UPI',
      notes: 'Monthly provisions'
    },
    {
      id: 'tx_m1_05',
      type: 'expense',
      title: 'Noise-Cancelling Earbuds',
      amount: 6500,
      date: dateInMonth(m1, 14),
      category: 'Shopping',
      paymentMethod: 'Credit Card',
      notes: 'Work commute audio gear'
    },
    {
      id: 'tx_m1_06',
      type: 'expense',
      title: 'Weekend Sports & Gaming',
      amount: 2900,
      date: dateInMonth(m1, 22),
      category: 'Entertainment',
      paymentMethod: 'UPI',
      notes: 'Badminton court & game pass'
    },
    {
      id: 'tx_m1_07',
      type: 'expense',
      title: 'Miscellaneous Courier & Donations',
      amount: 2100,
      date: dateInMonth(m1, 26),
      category: 'Other Expenses',
      paymentMethod: 'Cash',
      notes: 'Parcel shipping & charity'
    },

    // Month - 5 (m0)
    {
      id: 'tx_m0_01',
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 85000,
      date: dateInMonth(m0, 1),
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly salary credit'
    },
    {
      id: 'tx_m0_02',
      type: 'income',
      title: 'Performance Bonus',
      amount: 32000,
      date: dateInMonth(m0, 15),
      category: 'Other Income',
      paymentMethod: 'Bank Transfer',
      notes: 'Mid-year performance payout'
    },
    {
      id: 'tx_m0_03',
      type: 'expense',
      title: 'Rent & Internet',
      amount: 16900,
      date: dateInMonth(m0, 2),
      category: 'Bills',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly flat rent & internet'
    },
    {
      id: 'tx_m0_04',
      type: 'expense',
      title: 'Food & Cafe Meetings',
      amount: 6400,
      date: dateInMonth(m0, 11),
      category: 'Food',
      paymentMethod: 'UPI',
      notes: 'Groceries & cafe lunches'
    },
    {
      id: 'tx_m0_05',
      type: 'expense',
      title: 'Commute & Scooter Service',
      amount: 4200,
      date: dateInMonth(m0, 18),
      category: 'Transport',
      paymentMethod: 'Debit Card',
      notes: 'Routine maintenance & fuel'
    },
    {
      id: 'tx_m0_06',
      type: 'expense',
      title: 'UI Design Masterclass',
      amount: 3600,
      date: dateInMonth(m0, 24),
      category: 'Education',
      paymentMethod: 'Credit Card',
      notes: 'Design systems online cohort'
    }
  ];

  const monthlyBudget = 60000;

  const categoryBudgets = {
    Food: 10000,
    Shopping: 8000,
    Transport: 5000,
    Education: 5000,
    Entertainment: 3500,
    Healthcare: 4000,
    Bills: 20000,
    'Other Expenses': 2500
  };

  const goals = [
    {
      id: 'goal_bike',
      title: 'Buy a Bike',
      icon: 'bi-bicycle',
      targetAmount: 145000,
      savedAmount: 96000,
      targetDate: `${Number(m5.slice(0, 4)) + 1}-06-30`,
      priority: 'High',
      notes: 'Daily commuter motorcycle upgrade'
    },
    {
      id: 'goal_laptop',
      title: 'Buy a Laptop',
      icon: 'bi-laptop',
      targetAmount: 95000,
      savedAmount: 78000,
      targetDate: `${Number(m5.slice(0, 4)) + 1}-03-15`,
      priority: 'High',
      notes: '16-inch workstation for development & design'
    },
    {
      id: 'goal_travel',
      title: 'Travel Fund',
      icon: 'bi-airplane-engines',
      targetAmount: 65000,
      savedAmount: 36000,
      targetDate: `${Number(m5.slice(0, 4)) + 1}-10-01`,
      priority: 'Medium',
      notes: 'Himalayan autumn road trip & stay'
    },
    {
      id: 'goal_emergency',
      title: 'Emergency Fund',
      icon: 'bi-shield-check',
      targetAmount: 250000,
      savedAmount: 175000,
      targetDate: `${Number(m5.slice(0, 4)) + 1}-12-31`,
      priority: 'High',
      notes: '6-month liquid safety reserve'
    }
  ];

  const profile = {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@finesttracker.in',
    role: 'Product Engineer',
    targetSavingsRate: 30,
    avatarColor: '#10B981'
  };

  const settings = {
    currency: 'INR',
    theme: 'light'
  };

  return {
    transactions,
    monthlyBudget,
    categoryBudgets,
    goals,
    profile,
    settings,
    isAuthenticated: false,
    hasInitialized: true
  };
}

export function createEmptyState(existingProfile, existingSettings) {
  return {
    transactions: [],
    monthlyBudget: 0,
    categoryBudgets: {},
    goals: [],
    profile: existingProfile || {
      name: 'Finest User',
      email: 'user@finesttracker.in',
      role: 'Personal Account',
      targetSavingsRate: 25,
      avatarColor: '#10B981'
    },
    settings: existingSettings || {
      currency: 'INR',
      theme: 'light'
    },
    isAuthenticated: true,
    hasInitialized: true
  };
}
