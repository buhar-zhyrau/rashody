import { useId, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Label } from './ui/label'
import { Input } from './ui/input'
import Balance from './Balance'
import { categoryKey, dateKey, defaults, formatMoney, saveRecords, sum } from '../expenses'

// Подготавливает сумму для повторного редактирования без разделителей тысяч.
function editableLimit(cents) {
  return cents === undefined ? '' : formatMoney(cents).replace(/\s/g, '')
}

// Хранит черновик лимита независимо от изменений других строк.
export default function BudgetRow({ name, month, limit, spent, records, onSave }) {
  const id = useId()
  const field = useRef(null)
  const [draft, setDraft] = useState(() => editableLimit(limit))
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const key = categoryKey(name)
  const removeLabel = 'Удалить категорию ' + name

  // Возвращает фокус к полю, сохраняя введённую сумму.
  function invalid(message) {
    setError(message)
    setStatus('')
    field.current.focus()
  }

  // Записывает изменения до обновления интерфейса.
  function persist(next) {
    if (!saveRecords(next)) {
      invalid('Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера.')
      return false
    }
    setError('')
    onSave(next)
    return true
  }

  // Меняет только лимит выбранной категории текущего месяца.
  function saveLimit(event) {
    event.preventDefault()
    if (month !== dateKey(new Date()).slice(0, 7)) return invalid('Месяц изменился. Обновите страницу.')
    const raw = draft.trim()
    if (raw && !/^\d+([.,]\d{1,2})?$/.test(raw)) {
      return invalid('Введите сумму от нуля, не более двух знаков после запятой.')
    }
    const [whole, fraction = ''] = raw.split(/[.,]/)
    const cents = Number(whole + fraction.padEnd(2, '0'))
    const budgets = records.budgets.filter(item => item.month !== month || categoryKey(item.category) !== key)
    const other = sum(budgets.filter(item => item.month === month))
    if (Number.isNaN(cents) || !Number.isSafeInteger(other + cents)) {
      return invalid('Уменьшите слишком большую сумму.')
    }
    if (raw) budgets.push({ month, category: name, cents })
    if (!persist({ ...records, budgets })) return
    setDraft(raw ? editableLimit(cents) : '')
    setStatus(raw ? 'Лимит сохранён' : 'Лимит снят')
  }

  // Скрывает собственную категорию без удаления её истории.
  function hideCategory() {
    if (!window.confirm('Убрать категорию «' + name + '»? Старые траты и лимиты сохранятся')) return
    persist({ ...records, hiddenCategories: [...records.hiddenCategories, key] })
  }

  return (
    <Card className="min-w-0 gap-2 px-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="min-w-0 text-lg font-semibold">{name}</h3>
        {!defaults.some(item => categoryKey(item) === key) && (
          <Button type="button" variant="ghost" className="size-11 text-destructive"
            aria-label={removeLabel} title={removeLabel} onClick={hideCategory}><Trash2 /></Button>
        )}
      </div>
      <p>Лимит: {limit === undefined ? 'Не задан' : formatMoney(limit)}</p>
      <Balance limit={limit} spent={spent} />
      <form onSubmit={saveLimit} className="grid gap-2">
        <Label htmlFor={id}>Лимит на месяц</Label>
        <div className="flex gap-2">
          <Input ref={field} id={id} className="h-11 min-w-0" placeholder="Не задан" inputMode="decimal"
            aria-label={'Лимит на месяц: ' + name} aria-invalid={!!error} aria-describedby={id + '-error'}
            value={draft} onChange={event => {
              setDraft(event.target.value)
              setError('')
              setStatus('')
            }} />
          <Button type="submit" className="h-11" aria-label={'Сохранить лимит: ' + name}>Сохранить</Button>
        </div>
        {error && <p id={id + '-error'} role="alert" className="text-destructive">{error}</p>}
        {status && <p role="status" className="text-primary">{status}</p>}
      </form>
    </Card>
  )
}
