import Budget from './Budget'
import { useEffect, useState } from 'react'
import { Button } from './ui/button'
import { Card } from './ui/card'
import SpendCard from './SpendCard'
import { readRecords, sortedExpenses, monthTotal, formatMoney } from '../expenses'
import ExpenseDialog from './ExpenseDialog'

const tips = [
  'Записывайте траты сразу после покупки.',
  'Учитывайте даже мелкие покупки.',
  'Раз в неделю просматривайте список трат.',
  'Установите лимиты по категориям.',
  'Отмечайте, на что ушли деньги, в комментарии.',
]

// Подбирает приветствие по местному времени.
function greeting(hour) {
  if (hour < 12) return 'Доброе утро'
  return hour < 18 ? 'Добрый день' : 'Добрый вечер'
}

// Показывает совет, итог текущего месяца и все сохранённые траты.
export default function App() {
  const [records, setRecords] = useState(readRecords)
  const expenses = records && sortedExpenses(records.expenses)
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tips.length))
  const [now, setNow] = useState(() => new Date())

  // Обновляет месяц в открытой вкладке и при возврате к ней.
  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = setInterval(refresh, 60000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  // Переключает советы по кругу.
  function nextTip() {
    setTip((tip + 1) % tips.length)
  }

  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-4 py-8 sm:py-12">
      <header>
        <p className="text-primary font-medium">{greeting(now.getHours())}</p>
        <h1 className="text-3xl font-bold tracking-tight">Учёт расходов</h1>
      </header>
      <Card className="gap-3 bg-primary/5 p-5">
        <p aria-live="polite" className="text-base"><strong>Совет дня:</strong> {tips[tip]}</p>
        <Button className="h-11 self-start" onClick={nextTip}>Ещё совет</Button>
      </Card>
      {expenses === null ? (
        <p role="alert" className="text-destructive">Не удалось прочитать сохранённые данные. Проверьте доступ к хранилищу браузера.</p>
      ) : (
        <>
          <Card className="gap-1 p-5">
            <h2 className="text-lg font-semibold">Итого за текущий месяц</h2>
            <p className="text-muted-foreground">{now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</p>
            <strong className="text-3xl text-primary tabular-nums wrap-anywhere">{formatMoney(monthTotal(expenses, now))}</strong>
          </Card>
          <ExpenseDialog records={records} onSave={setRecords} />
          <Budget records={records} now={now} onSave={setRecords} />
          <section className="grid gap-3">
            <h2 className="text-xl font-semibold">Список трат</h2>
            {expenses.length === 0 ? (
              <p className="rounded-xl border border-dashed py-6 text-center text-muted-foreground">Пока нет трат</p>
            ) : (
              <ul className="grid gap-3">
                {expenses.map(expense => <SpendCard key={expense.sourceIndex} expense={expense} />)}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  )
}
