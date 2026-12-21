// Показывает копейки как сумму с двумя десятичными знаками.
export function formatMoney(cents) {
  const whole = Math.floor(cents / 100).toLocaleString('ru-RU')
  return `${whole},${String(cents % 100).padStart(2, '0')}`
}

// Проверяет календарную дату и поля записи старой страницы.
function isExpense(item) {
  if (typeof item?.date !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(item.date)) return false
  const date = new Date(item.date)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(item.date)
    && Number.isSafeInteger(item.cents) && item.cents > 0
    && typeof item.category === 'string' && item.category.trim() !== ''
    && typeof item.comment === 'string'
}

// Читает траты без записи в хранилище и сохраняет исходный порядок для одинаковых дат.
export function readExpenses() {
  try {
    const saved = localStorage.getItem('rashody.v1')
    if (saved === null) return []
    const records = JSON.parse(saved)
    if (!Array.isArray(records.categories) || !Array.isArray(records.expenses)
      || !records.expenses.every(isExpense)
      || !Number.isSafeInteger(records.expenses.reduce((sum, item) => sum + item.cents, 0))) {
      return null
    }
    return records.expenses
      .map((item, index) => ({ ...item, sourceIndex: index }))
      .sort((first, second) => second.date.localeCompare(first.date) || second.sourceIndex - first.sourceIndex)
  } catch {
    return null
  }
}

// Суммирует траты за месяц по местному времени.
export function monthTotal(expenses, now) {
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-`
  return expenses.reduce((sum, item) => item.date.startsWith(month) ? sum + item.cents : sum, 0)
}
