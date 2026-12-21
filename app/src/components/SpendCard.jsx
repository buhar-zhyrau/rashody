import { Badge } from './ui/badge'
import { Card } from './ui/card'
import { formatMoney } from '../expenses'

// Показывает категорию, сумму, дату и комментарий одной траты.
export default function SpendCard({ expense }) {
  const { category, cents, date, comment } = expense
  return (
    <li>
      <Card className="gap-2 px-5 wrap-anywhere">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge className="max-w-full whitespace-normal">{category}</Badge>
          <strong className="text-lg tabular-nums">{formatMoney(cents)}</strong>
        </div>
        <time className="text-muted-foreground" dateTime={date}>{date.split('-').reverse().join('.')}</time>
        {comment && <p>{comment}</p>}
      </Card>
    </li>
  )
}
