import { useState } from 'react'
import { dayKeyOf } from './domain/day'
import { supabase } from './lib/supabase'

export default function App() {
  const [today] = useState(() => dayKeyOf(new Date()))

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">carvos</h1>
      <p className="mt-1 text-gray-500">오늘 · {today}</p>
      {!supabase && (
        <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
          Supabase 설정이 아직 없어요. <code>.env.example</code>을 <code>.env.local</code>로 복사해 값을 채워 주세요.
        </p>
      )}
    </main>
  )
}
