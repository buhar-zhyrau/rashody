import { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import SpendCard from './SpendCard'
import { dateKey, formatMoney, sum, validDate } from '../expenses'

const periods = [
  { label: 'Сутки', days: 1 },
  { label: '7 дней', days: 7 },
  { label: '14 дней', days: 14 },
  { label: 'Месяц', days: 'month' },
  { label: 'Все траты', days: 'all' },
]

// Ограничивает список и его итог включительно по обеим датам.
export default function ExpenseList({ expenses }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [period, setPeriod] = useState('all')
  const invalid = Boolean((from && !validDate(from)) || (to && !validDate(to)) || (from && to && from > to))
  const visible = expenses.filter(item => (!from || item.date >= from) && (!to || item.date <= to))

  // Выставляет границы по местному календарю до сегодняшнего дня.
  function selectPeriod(days) {
    setPeriod(days)
    const start = new Date()
    setTo(days === 'all' ? '' : dateKey(start))
    if (days === 'month') start.setDate(1)
    if (typeof days === 'number') start.setDate(start.getDate() - days + 1)
    setFrom(days === 'all' ? '' : dateKey(start))
  }

  return (
    <section id="expense-list" className="grid min-w-0 grid-cols-1 gap-3">
      <h2 className="text-xl font-semibold">Список трат</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { id: 'from', label: 'С даты', value: from, update: setFrom },
          { id: 'to', label: 'По дату', value: to, update: setTo },
        ].map(({ id, label, value, update }) => (
          <div key={id} className="grid min-w-0 gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} type="date" min="1000-01-01" max="9999-12-31" className="h-11"
              value={value} aria-invalid={invalid} aria-describedby={invalid ? 'period-error' : undefined}
              onChange={event => { update(event.target.value); setPeriod(null) }} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {periods.map(({ label, days }) => (
          <Button key={days} className="h-11" aria-pressed={period === days}
            variant={period === days ? 'default' : 'outline'} onClick={() => selectPeriod(days)}>{label}</Button>
        ))}
      </div>
      {invalid ? (
        <p id="period-error" role="alert" className="text-destructive">Проверьте период: дата начала должна быть не позже даты окончания.</p>
      ) : (
        <>
          {(from || to) && <strong aria-live="polite">Итого за период: {formatMoney(sum(visible))}</strong>}
          {visible.length ? (
            <ul className="grid gap-3">
              {visible.map(expense => <SpendCard key={expense.sourceIndex} expense={expense} />)}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed py-6 text-center text-muted-foreground">
              {expenses.length ? 'За этот период трат нет' : 'Пока нет трат'}
            </p>
          )}
        </>
      )}
    </section>
  )
}
