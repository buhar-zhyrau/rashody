const tenge = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

// Показывает одну трату и скрывает пустой комментарий.
export default function SpendCard({ category, amount, date, comment }) {
  return (
    <li className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex justify-between gap-4">
        <h2>{category}</h2>
        <strong className="text-rose-900 tabular-nums">{tenge.format(amount)} ₸</strong>
      </div>
      <p className="text-sm text-gray-500">{date}</p>
      {comment?.trim() && <p className="mt-3">{comment}</p>}
    </li>
  )
}
