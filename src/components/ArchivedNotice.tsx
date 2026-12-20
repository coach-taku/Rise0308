'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSession } from '@/lib/session'
import Header from '@/components/Header'
import BottomNav from '@/components/BottomNav'

// ============================================================
// アーカイブ案内画面（共通）
// 使用頻度の低い機能（スタッツ・10ヶ条評価）にURLから直接アクセスされた場合に表示する
// ============================================================

type Props = {
  /** この画面を見ることができるロール（player=選手 / staff=スタッフ） */
  role: 'player' | 'staff'
}

export default function ArchivedNotice({ role }: Props) {
  const router = useRouter()
  const [userName, setUserName] = useState<string | null>(null)

  const dashboardPath = role === 'staff' ? '/coach/dashboard' : '/player/dashboard'

  useEffect(() => {
    const session = getSession()
    if (!session) { router.push('/login'); return }
    // ロールが違う場合は、それぞれのダッシュボードへ移動する
    if (session.role !== role) {
      router.push(session.role === 'staff' ? '/coach/dashboard' : '/player/dashboard')
      return
    }
    setUserName(session.name)
  }, [router, role])

  if (!userName) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-brand-main text-lg font-bold">読み込み中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
      <Header userName={userName} role={role} />
      <main className="max-w-lg mx-auto px-4 py-10">
        <div id="archived-notice" className="bg-white rounded-2xl p-8 shadow-sm text-center space-y-4">
          <div className="text-5xl">📦</div>
          <h2 className="text-lg font-bold text-gray-800">
            現在この機能はアーカイブされています
          </h2>
          <p className="text-sm text-gray-500">
            この機能は使用頻度が低いため、お休み中です。
            <br />
            これまでのデータは消えずに保管されています。
          </p>
          <button
            id="back-to-dashboard"
            onClick={() => router.push(dashboardPath)}
            className="mt-2 bg-brand-main text-brand-dark font-bold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
          >
            ホームに戻る
          </button>
        </div>
      </main>
      <BottomNav role={role} />
    </div>
  )
}
