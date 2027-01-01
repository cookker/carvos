import { useState } from 'react'
import { dayKeyOf } from './domain/day'

export default function App() {
  const [today] = useState(() => dayKeyOf(new Date()))

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">carvos</h1>
      <p className="mt-1 text-gray-500">오늘 · {today}</p>
    </main>
  )
}
