import SpendCard from './components/SpendCard.jsx'
import './App.css'

const spends = [
  { id: 1, category: 'Еда', amount: 5000, date: '21 декабря 2026', comment: 'Продукты на ужин' },
  { id: 2, category: 'Такси', amount: 2500, date: '20 декабря 2026', comment: '' },
  { id: 3, category: 'Кафе', amount: 12000, date: '19 декабря 2026', comment: 'Обед с друзьями' },
]

// Показывает заголовок и список расходов.
export default function App() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1>Учёт расходов на React</h1>
      <ul className="grid gap-4">
        {spends.map((spend) => (
          <SpendCard
            key={spend.id}
            category={spend.category}
            amount={spend.amount}
            date={spend.date}
            comment={spend.comment}
          />
        ))}
      </ul>
    </main>
  )
}
