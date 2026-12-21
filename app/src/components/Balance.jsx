import { formatMoney } from '../expenses'

// Показывает остаток и предупреждает о превышении лимита.
export default function Balance({ limit, spent, monthly = false }) {
  const remaining = limit === undefined ? undefined : limit - spent
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1 tabular-nums">
      <span>Потрачено: {formatMoney(spent)}</span>
      <span>Осталось: {remaining === undefined ? '—' : formatMoney(remaining)}</span>
      {remaining < 0 && (
        <strong className="w-full text-destructive">
          {monthly ? 'Перерасход месяца' : 'Перерасход'}: {formatMoney(-remaining)}
        </strong>
      )}
    </div>
  )
}
