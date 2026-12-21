import { useState } from 'react'
import { Button } from './ui/button'
import { saveRecords } from '../expenses'

// Удаляет записи за все даты только после подтверждения и успешной записи.
export default function ResetExpenses({ records, onSave }) {
  const [error, setError] = useState(false)
  const [done, setDone] = useState(false)

  // Сохраняет категории, скрытые названия и лимиты всех месяцев.
  function reset() {
    if (!window.confirm('Удалить все траты? Это действие нельзя отменить')) return
    const next = { ...records, expenses: [] }
    const saved = saveRecords(next)
    setError(!saved)
    setDone(saved)
    if (saved) onSave(next)
  }

  return (
    <section className="grid gap-3">
      <h2 className="text-xl font-semibold">Сброс расходов</h2>
      <p id="reset-help">Удалит все траты за все даты. Категории и лимиты сохранятся.</p>
      <Button variant="destructive" className="h-11" aria-describedby="reset-help" onClick={reset}>Сбросить все траты</Button>
      {error && <p role="alert" className="text-destructive">Не удалось сохранить сброс. Траты не удалены. Проверьте свободное место и доступ к хранилищу браузера.</p>}
      {done && records.expenses.length === 0 && <p role="status">Все траты удалены. Суммы расходов обнулены.</p>}
    </section>
  )
}
