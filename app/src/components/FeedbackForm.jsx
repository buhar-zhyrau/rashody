import { useState } from 'react'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'

const fields = [
  { name: 'name', label: 'Имя', invalid: /[^\p{L}]/gu, hint: 'Только буквы' },
  { name: 'email', label: 'Электронная почта', mode: 'email', invalid: /[^a-zA-Z.@]/g, hint: 'Используйте латинские буквы, точку и @' },
  { name: 'phone', label: 'Номер телефона', mode: 'numeric', invalid: /[^0-9]/g, hint: 'Только цифры' },
]
const emptyHint = 'Заполните хотя бы одно поле'
const initial = { name: '', email: '', phone: '', message: '' }

// Оставляет разрешённые символы и только первый знак @.
function clean(value, field) {
  const allowed = value.replace(field.invalid, '')
  const start = allowed.indexOf('@') + 1
  return start ? allowed.slice(0, start) + allowed.slice(start).replaceAll('@', '') : allowed
}

// Проверяет наличие букв с обеих сторон знака @.
function emailError(value) {
  if (!value) return ''
  if (!value.includes('@')) return 'Добавьте знак @'
  return value.split('@').every(part => /[a-z]/i.test(part)) ? '' : 'Введите адрес целиком'
}

// Проверяет обратную связь только в текущей форме.
export default function FeedbackForm() {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  // При вводе и вставке сохраняет допустимый текст и позицию курсора.
  function edit(event, field) {
    const input = event.currentTarget
    const original = input.value
    const value = field && !event.nativeEvent.isComposing ? clean(original, field) : original
    const next = { ...errors }
    if (next.name === emptyHint) delete next.name
    if (value !== original) {
      const cursor = clean(original.slice(0, input.selectionStart), field).length
      input.value = value
      input.setSelectionRange(cursor, cursor)
      next[input.name] = field.hint
    } else {
      delete next[input.name]
    }
    setValues({ ...values, [input.name]: value })
    setErrors(next)
    setSent(false)
  }

  // Проверяет заполненный адрес при выходе из поля.
  function checkEmail() {
    const error = emailError(values.email)
    if (error) setErrors({ ...errors, email: error })
  }

  // Возвращает фокус к ошибке или очищает форму без сетевого запроса.
  function submit(event) {
    event.preventDefault()
    const controls = event.currentTarget.elements
    const error = emailError(values.email)
    setSent(false)
    if (!Object.values(values).some(value => value.trim())) {
      setErrors({ name: emptyHint })
      controls.namedItem('name').focus()
    } else if (error) {
      setErrors({ ...errors, email: error })
      controls.namedItem('email').focus()
    } else {
      setValues(initial)
      setErrors({})
      setSent(true)
    }
  }

  return (
    <Card className="min-w-0 px-5">
      <h2 id="feedback-title" className="text-xl font-semibold">Обратная связь</h2>
      <form id="feedback" aria-labelledby="feedback-title" autoComplete="off" noValidate onSubmit={submit} className="grid grid-cols-1 gap-4">
        {fields.map(field => {
          const id = 'feedback-' + field.name
          const error = errors[field.name]
          return (
            <div key={field.name} className="grid gap-2">
              <Label htmlFor={id}>{field.label}</Label>
              <Input id={id} name={field.name} className="h-11" inputMode={field.mode}
                type={field.name === 'phone' ? 'tel' : 'text'} value={values[field.name]}
                onChange={event => edit(event, field)} onCompositionEnd={event => edit(event, field)}
                onBlur={field.name === 'email' ? checkEmail : undefined}
                aria-invalid={!!error} aria-describedby={error ? id + '-error' : undefined} />
              {error && <p id={id + '-error'} role="alert" className="text-destructive">{error}</p>}
            </div>
          )
        })}
        <div className="grid gap-2">
          <Label htmlFor="feedback-message">Сообщение</Label>
          <textarea id="feedback-message" name="message" rows={4} className="min-h-11 min-w-0 rounded-lg border border-input p-3 text-base"
            value={values.message} onChange={event => edit(event)} />
        </div>
        <Button type="submit" className="h-11">Отправить</Button>
      </form>
      {sent && <p role="status" className="text-primary">Спасибо, сообщение получено</p>}
    </Card>
  )
}
