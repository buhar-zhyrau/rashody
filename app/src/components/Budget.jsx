import { Card } from './ui/card'
import Balance from './Balance'
import BudgetRow from './BudgetRow'
import { categoryKey, dateKey, formatMoney, sum } from '../expenses'

// Считает общие показатели месяца с учётом истории скрытых категорий.
export default function Budget({ records, now, onSave }) {
  const month = dateKey(now).slice(0, 7)
  const budgets = records.budgets.filter(item => item.month === month)
  const limits = new Map(budgets.map(item => [categoryKey(item.category), item.cents]))
  const expenses = records.expenses.filter(item => item.date.startsWith(month + '-'))
  const spent = new Map()
  for (const item of expenses) {
    const key = categoryKey(item.category)
    spent.set(key, (spent.get(key) ?? 0) + item.cents)
  }
  const active = records.categories.filter(name => !records.hiddenCategories.includes(categoryKey(name)))
  const total = budgets.length ? sum(budgets) : undefined

  return (
    <section className="grid min-w-0 gap-3 wrap-anywhere" aria-labelledby="budget-title">
      <h2 id="budget-title" className="text-xl font-semibold">Бюджет на месяц</h2>
      <Card className="gap-2 bg-primary/5 px-5">
        <p>{now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</p>
        <strong className="text-lg text-primary">
          {total === undefined ? 'Бюджет не задан' : 'Бюджет: ' + formatMoney(total)}
        </strong>
        <Balance monthly limit={total} spent={sum(expenses)} />
        {budgets.length > 0 && active.some(name => !limits.has(categoryKey(name))) &&
          <p>Не для всех категорий задан лимит</p>}
        {records.hiddenCategories.length > 0 && <p>Итоги учитывают и скрытые категории.</p>}
      </Card>
      <p className="text-sm text-muted-foreground">Чтобы снять лимит, очистите поле и сохраните. Ноль означает, что траты не запланированы.</p>
      {active.map(name => {
        const key = categoryKey(name)
        return <BudgetRow key={month + key} name={name} month={month} limit={limits.get(key)}
          spent={spent.get(key) ?? 0} records={records} onSave={onSave} />
      })}
    </section>
  )
}
