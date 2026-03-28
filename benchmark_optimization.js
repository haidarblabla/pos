
import { performance } from 'perf_hooks';

function generateData(count) {
  const transactions = [];
  const transactionItems = [];
  const payments = [];

  for (let i = 0; i < count; i++) {
    const id = `t-${i}`;
    transactions.push({
      id,
      transactionNumber: `TRX-${i}`,
      date: '2023-10-27',
      status: 'completed',
      total: 100,
      createdAt: new Date().toISOString(),
    });

    // Each transaction has 3 items
    for (let j = 0; j < 3; j++) {
      transactionItems.push({
        id: `ti-${i}-${j}`,
        transactionId: id,
      });
    }

    payments.push({
      id: `p-${i}`,
      transactionId: id,
      method: 'cash',
    });
  }

  return { transactions, transactionItems, payments };
}

function benchmarkCurrent(transactions, transactionItems, payments) {
  const start = performance.now();

  const filteredTransactions = transactions.filter((t) => {
    const matchesDate = t.date === '2023-10-27';
    const matchesSearch = t.transactionNumber.toLowerCase().includes('');
    const matchesStatus = true;
    const payment = payments.find((p) => p.transactionId === t.id);
    const matchesPayment = true;
    return matchesDate && matchesSearch && matchesStatus && matchesPayment;
  });

  const results = filteredTransactions.map((transaction) => {
    const items = transactionItems.filter((ti) => ti.transactionId === transaction.id);
    const payment = payments.find((p) => p.transactionId === transaction.id);
    return { transaction, items, payment };
  });

  const end = performance.now();
  return { time: end - start, count: results.length };
}

function benchmarkOptimized(transactions, transactionItems, payments) {
  const start = performance.now();

  // Optimization: Group items and payments by transactionId
  const itemsMap = new Map();
  for (const item of transactionItems) {
    if (!itemsMap.has(item.transactionId)) {
      itemsMap.set(item.transactionId, []);
    }
    itemsMap.get(item.transactionId).push(item);
  }

  const paymentsMap = new Map();
  for (const payment of payments) {
    paymentsMap.set(payment.transactionId, payment);
  }

  const filteredTransactions = transactions.filter((t) => {
    const matchesDate = t.date === '2023-10-27';
    const matchesSearch = t.transactionNumber.toLowerCase().includes('');
    const matchesStatus = true;
    const payment = paymentsMap.get(t.id);
    const matchesPayment = true;
    return matchesDate && matchesSearch && matchesStatus && matchesPayment;
  });

  const results = filteredTransactions.map((transaction) => {
    const items = itemsMap.get(transaction.id) || [];
    const payment = paymentsMap.get(transaction.id);
    return { transaction, items, payment };
  });

  const end = performance.now();
  return { time: end - start, count: results.length };
}

const counts = [100, 1000, 5000, 10000];

console.log('--- Performance Benchmark ---');
for (const count of counts) {
  const { transactions, transactionItems, payments } = generateData(count);

  const current = benchmarkCurrent(transactions, transactionItems, payments);
  const optimized = benchmarkOptimized(transactions, transactionItems, payments);

  console.log(`\nTransactions: ${count}`);
  console.log(`Current Logic:   ${current.time.toFixed(4)}ms`);
  console.log(`Optimized Logic: ${optimized.time.toFixed(4)}ms`);
  console.log(`Improvement:     ${((current.time - optimized.time) / current.time * 100).toFixed(2)}%`);
}
