import { useState } from 'react'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { categoryKey, dateKey, formatMoney, sum, validDate } from '../expenses'

// Собирает расходы по категориям и выбирает три наибольшие суммы.
function topCategories(items) {
  const totals = new Map()
  for (const item of items) {
    const key = categoryKey(item.category)
    const entry = totals.get(key) ?? { name: item.category, cents: 0 }
    entry.cents += item.cents
    totals.set(key, entry)
  }
  return [...totals.values()].sort((first, second) => second.cents - first.cents).slice(0, 3)
}

// Формирует общие строки для экрана и буфера обмена.
function reportLines(expenses, month) {
  const current = expenses.filter(item => item.date.startsWith(month + '-'))
  const total = sum(current)
  const lines = ['Итого: ' + formatMoney(total)]
  if (current.length) {
    lines.push('Самые затратные категории')
    for (const item of topCategories(current)) lines.push(item.name + ': ' + formatMoney(item.cents))
  } else {
    lines.push('За этот месяц трат нет')
  }
  if (month === '1000-01') return lines
  const previous = new Date(month + '-01T12:00:00')
  previous.setMonth(previous.getMonth() - 1)
  const prefix = dateKey(previous).slice(0, 7)
  const before = sum(expenses.filter(item => item.date.startsWith(prefix + '-')))
  const difference = total - before
  const percent = before === 0 ? 'процент не рассчитывается' :
    (difference / before).toLocaleString('ru-RU', { style: 'percent', maximumFractionDigits: 2, signDisplay: 'exceptZero' })
  lines.push('Предыдущий месяц (' + prefix + '): ' + formatMoney(before))
  lines.push('Разница: ' + (difference > 0 ? '+' : '') + formatMoney(difference) + ' (' + percent + ')')
  return lines
}

// Показывает сводку независимо от фильтра списка.
export default function MonthlyReport({ expenses }) {
  const [month, setMonth] = useState(() => dateKey(new Date()).slice(0, 7))
  const [feedback, setFeedback] = useState(null)
  const valid = validDate(month + '-01')
  const lines = valid ? reportLines(expenses, month) : []
  const text = ['Отчёт за месяц: ' + month, ...lines].join('\n')

  // Копирует только сводку по явному нажатию пользователя.
  async function copyReport() {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback({ text, message: 'Отчёт скопирован' })
    } catch {
      setFeedback({ text, message: 'Не удалось скопировать отчёт. Выделите текст и скопируйте вручную.' })
    }
  }

  return (
    <Card className="min-w-0 gap-3 px-5 wrap-anywhere">
      <h2 className="text-xl font-semibold">Отчёт за месяц</h2>
      <Label htmlFor="report-month">Месяц отчёта</Label>
      <Input id="report-month" type="month" className="h-11" min="1000-01" max="9999-12"
        placeholder="ГГГГ-ММ" value={month} onChange={event => { setMonth(event.target.value); setFeedback(null) }}
        aria-invalid={!valid} />
      {valid ? (
        <>
          <div aria-live="polite" className="grid gap-1 tabular-nums">
            {lines.map(line => <p key={line} className="first:text-lg first:font-semibold">{line}</p>)}
          </div>
          <Button className="h-11" onClick={copyReport}>Скопировать отчёт</Button>
          {feedback?.text === text && <p role="status">{feedback.message}</p>}
        </>
      ) : <p role="alert" className="text-destructive">Укажите месяц в формате ГГГГ-ММ.</p>}
    </Card>
  )
}
