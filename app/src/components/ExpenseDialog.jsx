import { useState } from 'react'
import { categoryKey, dateKey, saveRecords, sum, validDate } from '../expenses'
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'

// Проверяет сумму и переводит её в копейки без округления.
function parseAmount(value, total) {
  const raw = value.trim()
  if (!raw) return { error: 'Введите сумму' }
  if (/^-\d+([.,]\d+)?$/.test(raw)) return { error: 'Введите сумму больше нуля' }
  if (!/^(\d+|\d{1,3}( \d{3})+)([.,]\d{1,2})?$/.test(raw)) {
    return { error: 'Введите сумму цифрами, до двух знаков после запятой' }
  }
  const [whole, fraction = ''] = raw.replaceAll(' ', '').split(/[.,]/)
  const cents = Number(whole + fraction.padEnd(2, '0'))
  if (Number.isNaN(cents) || cents <= 0) return { error: 'Введите сумму больше нуля' }
  if (cents > 1000000000) return { error: 'Введите сумму не больше 10 000 000 ₸' }
  if (!Number.isSafeInteger(total + cents)) return { error: 'Уменьшите сумму' }
  return { cents }
}

// Управляет формой траты и отдельной формой создания категории.
export default function ExpenseDialog({ records, onSave }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Еда')
  const [date, setDate] = useState(() => dateKey(new Date()))
  const [comment, setComment] = useState('')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [nameError, setNameError] = useState('')
  const [storageError, setStorageError] = useState('')
  const [status, setStatus] = useState('')
  const active = records.categories.filter(item => !records.hiddenCategories.includes(categoryKey(item)))
  const parsed = parseAmount(amount, sum(records.expenses))
  const errors = {
    amount: parsed.error,
    category: !active.includes(category) && 'Выберите категорию',
    date: !validDate(date) && 'Укажите корректную дату',
    comment: comment.trim().length > 200 && 'Сократите комментарий до 200 символов',
  }

  // Открывает новую форму с сегодняшней датой.
  function changeOpen(next) {
    setOpen(next)
    if (!next) return
    setAmount('')
    setDate(dateKey(new Date()))
    setComment('')
    setName('')
    setAdding(false)
    setNameError('')
    setSubmitted(false)
    setStorageError('')
    setStatus('')
    if (!active.includes(category)) setCategory(active[0])
  }

  // Обновляет страницу только после успешной записи.
  function persist(next) {
    if (!saveRecords(next)) {
      setStorageError('Не удалось сохранить данные. Проверьте свободное место и доступ к хранилищу браузера.')
      return false
    }
    setStorageError('')
    onSave(next)
    return true
  }

  // Создаёт или возвращает скрытую категорию с прежним названием.
  function addCategory(event) {
    event.preventDefault()
    const title = name.trim()
    const key = categoryKey(title)
    if (!title || active.some(item => categoryKey(item) === key)) {
      setNameError(title ? 'Такая категория уже есть. Выберите её в списке.' : 'Введите название категории.')
      event.currentTarget.elements.namedItem('newCategory').focus()
      return
    }
    const existing = records.categories.find(item => categoryKey(item) === key)
    if (!persist({
      ...records,
      categories: existing ? records.categories : [...records.categories, title],
      hiddenCategories: records.hiddenCategories.filter(item => item !== key),
    })) return
    setCategory(existing || title)
    setName('')
    setAdding(false)
    document.getElementById('category').focus()
  }

  // Проверяет все поля и сохраняет одну запись.
  function addExpense(event) {
    event.preventDefault()
    setSubmitted(true)
    const invalid = Object.keys(errors).find(field => errors[field])
    if (invalid) {
      document.getElementById(invalid).focus()
      return
    }
    const expense = { cents: parsed.cents, category, date, comment: comment.trim() }
    if (!persist({ ...records, expenses: [...records.expenses, expense] })) return
    setOpen(false)
    setStatus('Трата добавлена.')
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger render={<Button size="xl" />}>Добавить трату</DialogTrigger>
      {status && records.expenses.length > 0 && <p role="status">{status}</p>}
      <DialogContent className="max-h-[90dvh] overflow-y-auto grid-cols-1 [&_input]:h-11 [&_button]:min-h-11 [&_[role=alert]]:text-destructive">
        <DialogTitle>Новая трата</DialogTitle>
        <form id="expense" onSubmit={addExpense} noValidate className="grid gap-2">
          <Label htmlFor="amount">Сумма</Label>
          <Input id="amount" inputMode="decimal" placeholder="0,00" value={amount} onChange={event => setAmount(event.target.value)}
            aria-invalid={submitted && !!errors.amount} aria-describedby="amountError" />
          {submitted && errors.amount && <p id="amountError" role="alert">{errors.amount}</p>}
          <Label htmlFor="category">Категория</Label>
          <select id="category" className="h-11 w-full min-w-0 rounded-lg border px-3" value={category} onChange={event => setCategory(event.target.value)}>
            {active.map(item => <option key={item}>{item}</option>)}
          </select>
          {submitted && errors.category && <p role="alert">{errors.category}</p>}
          <Button type="button" variant="outline" aria-expanded={adding} onClick={() => { setAdding(!adding); setNameError('') }}>
            {adding ? 'Скрыть поле категории' : 'Добавить категорию'}
          </Button>
        </form>
        {adding && (
          <form onSubmit={addCategory} className="grid gap-2">
            <Label htmlFor="newCategory">Новая категория</Label>
            <Input autoFocus id="newCategory" name="newCategory" value={name} onChange={event => { setName(event.target.value); setNameError('') }}
              aria-invalid={!!nameError} aria-describedby="nameError" />
            {nameError && <p id="nameError" role="alert">{nameError}</p>}
            <Button type="submit">Сохранить категорию</Button>
          </form>
        )}
        <div className="grid gap-2">
          <Label htmlFor="date">Дата</Label>
          <Input form="expense" id="date" type="date" min="1000-01-01" max="9999-12-31" value={date} onChange={event => setDate(event.target.value)}
            aria-invalid={submitted && !!errors.date} aria-describedby="dateError" />
          {submitted && errors.date && <p id="dateError" role="alert">{errors.date}</p>}
          <Label htmlFor="comment">Комментарий — необязательно</Label>
          <Input form="expense" id="comment" value={comment} onChange={event => setComment(event.target.value)}
            aria-invalid={submitted && !!errors.comment} aria-describedby="commentError" />
          {submitted && errors.comment && <p id="commentError" role="alert">{errors.comment}</p>}
          {storageError && <p role="alert">{storageError}</p>}
          <Button form="expense" type="submit" size="xl">Добавить трату</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
