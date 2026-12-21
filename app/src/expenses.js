// Показывает копейки как сумму с двумя десятичными знаками.
export function formatMoney(cents) {
  if (cents < 0) return '−' + formatMoney(-cents)
  const whole = Math.floor(cents / 100).toLocaleString('ru-RU')
  return `${whole},${String(cents % 100).padStart(2, '0')}`
}

const storageKey = 'rashody.v1'
export const defaults = ['Еда', 'Транспорт', 'Дом']

// Формирует дату для поля ввода в местном часовом поясе.
export function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
}

// Проверяет календарную дату.
export function validDate(value) {
  const date = new Date(value + 'T12:00:00')
  return /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) && dateKey(date) === value
}

// Сравнивает названия без учёта регистра и крайних пробелов.
export function categoryKey(name) {
  return name.trim().toLocaleLowerCase('ru-RU')
}

// Складывает суммы в копейках.
export function sum(items) {
  return items.reduce((total, item) => total + item.cents, 0)
}

// Проверяет все разделы старого хранилища перед разрешением записи.
export function readRecords() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
      const data = JSON.parse(saved);
      if (!data || !Array.isArray(data.categories) || !Array.isArray(data.expenses) ||
          !data.categories.every((name) => typeof name === 'string' && name.trim()) ||
          !data.expenses.every((item) => item && Number.isSafeInteger(item.cents) && item.cents > 0 &&
            typeof item.category === 'string' && item.category.trim() && validDate(item.date) && typeof item.comment === 'string') ||
          !Number.isSafeInteger(sum(data.expenses))) throw new Error('Invalid data');
      const budgets = data.budgets === undefined ? [] : data.budgets;
      const hiddenCategories = data.hiddenCategories === undefined ? [] : data.hiddenCategories;
      if (!Array.isArray(hiddenCategories) || !hiddenCategories.every((key) =>
        typeof key === 'string' && key && key === categoryKey(key) && !defaults.some((name) => categoryKey(name) === key))) throw new Error('Invalid hidden categories');
      if (!Array.isArray(budgets)) throw new Error('Invalid budgets');
      const budgetPairs = new Set();
      const monthTotals = new Map();
      for (const item of budgets) {
        if (!item || typeof item.month !== 'string' || !validDate(`${item.month}-01`) ||
            typeof item.category !== 'string' || !item.category.trim() ||
            !Number.isSafeInteger(item.cents) || item.cents < 0) throw new Error('Invalid budget');
        const pair = JSON.stringify([item.month, categoryKey(item.category)]);
        const total = (monthTotals.get(item.month) || 0) + item.cents;
        if (budgetPairs.has(pair) || !Number.isSafeInteger(total)) throw new Error('Invalid budget total');
        budgetPairs.add(pair);
        monthTotals.set(item.month, total);
      }
      return { ...data, categories: [...new Map([...defaults, ...data.categories, ...data.expenses.map((item) => item.category), ...budgets.map((item) => item.category)].map((name) => [categoryKey(name), name.trim()])).values()], expenses: data.expenses, budgets, hiddenCategories };
    }
    return { categories: defaults, expenses: [], budgets: [], hiddenCategories: [] }
  } catch {
    return null
  }
}

// Сохраняет весь набор данных только после успешной проверки.
export function saveRecords(records) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}

// Сортирует копию списка с сохранением ключей исходных записей.
export function sortedExpenses(expenses) {
  return expenses.map((item, sourceIndex) => ({ ...item, sourceIndex }))
    .sort((first, second) => second.date.localeCompare(first.date) || second.sourceIndex - first.sourceIndex)
}

// Суммирует траты за месяц по местному времени.
export function monthTotal(expenses, now) {
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-`
  return expenses.reduce((sum, item) => item.date.startsWith(month) ? sum + item.cents : sum, 0)
}

