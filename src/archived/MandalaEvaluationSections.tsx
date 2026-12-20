'use client'

// アーカイブ済み：マンダラチャート画面にあった「10ヶ条評価 比較表」「推移グラフ」の部品。
// 復活させる場合は src/app/player/mandala/page.tsx から読み込み、データ取得処理も戻してください。

import { useMemo } from 'react'
import { EvaluationAnswer } from '@/types/database'
import { calcCategoryScores, EVALUATION_CATEGORIES } from '@/lib/data'
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip,
  LineChart, Line, CartesianGrid, XAxis, YAxis,
} from 'recharts'

// 成長履歴データ型（選手ページ用）
export type EvalHistoryEntry = {
  deliveryId: string
  label: string
  deliveredAt: string
  selfTotal: number | null
  othersTotal: number | null
}

// ============================================================
// 10ヶ条評価 比較表コンポーネント（指導者画面と同等のデザイン）
// ============================================================
export function EvaluationComparisonSection({
  userId,
  selfAnswers,
  othersAnswers,
  loading,
}: {
  userId: string
  selfAnswers: EvaluationAnswer[]
  othersAnswers: EvaluationAnswer[]
  loading: boolean
}) {
  const selfScores = useMemo(() => calcCategoryScores(selfAnswers, userId), [selfAnswers, userId])
  const othersScores = useMemo(() => calcCategoryScores(othersAnswers), [othersAnswers])

  const selfValues = Object.values(selfScores).filter((s: number) => s > 0)
  const othersValues = Object.values(othersScores).filter((s: number) => s > 0)

  const selfAvg = selfValues.length > 0
    ? Math.round(selfValues.reduce((a: number, b: number) => a + b, 0) / selfValues.length * 10) / 10
    : null
  const othersAvg = othersValues.length > 0
    ? Math.round(othersValues.reduce((a: number, b: number) => a + b, 0) / othersValues.length * 10) / 10
    : null

  const hasData = selfAnswers.length > 0 || othersAnswers.length > 0

  // レーダーチャート用データ
  const radarData = EVALUATION_CATEGORIES.map(cat => ({
    category: cat,
    自己評価: selfScores[cat] || 0,
    他者評価平均: othersScores[cat] || 0,
  }))

  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold text-gray-700 mb-3">
        📊 今回の自己評価と他者評価の比較
      </h3>

      {loading ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <div className="animate-pulse text-brand-main text-sm font-bold">評価データ読み込み中...</div>
        </div>
      ) : !hasData ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <p className="text-3xl mb-2">📋</p>
          <p className="text-sm text-gray-500">まだ評価データがありません</p>
          <p className="text-xs text-gray-400 mt-1">
            コーチがアンケートを配信し、回答が完了すると比較表がここに表示されます。
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          {/* 平均スコアサマリー */}
          <div className="flex justify-end gap-2 mb-3 text-xs flex-shrink-0">
            {selfAvg !== null && (
              <span className="text-yellow-600 font-bold bg-yellow-50 px-2 py-0.5 rounded-full">
                自己 {selfAvg}
              </span>
            )}
            {othersAvg !== null && (
              <span className="text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full">
                他者 {othersAvg}
              </span>
            )}
          </div>

          {/* レーダーチャート */}
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid />
              <PolarAngleAxis
                dataKey="category"
                tick={{ fontSize: 9, fill: '#374151' }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 5]}
                tick={{ fontSize: 9 }}
                tickCount={6}
              />
              <Radar
                name="自己評価"
                dataKey="自己評価"
                stroke="#e1c614"
                fill="#e1c614"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              {othersAnswers.length > 0 && (
                <Radar
                  name="他者評価平均"
                  dataKey="他者評価平均"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.1}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              )}
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                formatter={(value: number) => [`${value} / 5`, '']}
              />
            </RadarChart>
          </ResponsiveContainer>

          {/* カテゴリ別バー比較（指導者画面と同等） */}
          <div className="space-y-1.5 mt-3">
            {EVALUATION_CATEGORIES.map((cat: string) => {
              const self = selfScores[cat] || 0
              const other = othersScores[cat] || 0
              const catGap = self > 0 && other > 0 ? Math.abs(self - other) : null
              const isCatGap = catGap !== null && catGap >= 1.0
              return (
                <div key={cat}>
                  <div className="flex justify-between items-center mb-0.5">
                    <span className={`text-xs ${isCatGap ? 'font-bold text-red-600' : 'text-gray-500'}`}>
                      {isCatGap && '⚠ '}{cat}
                    </span>
                    <div className="flex gap-2 text-xs">
                      {self > 0 && <span className="text-yellow-600">{self}</span>}
                      {other > 0 && <span className="text-blue-500">{other}</span>}
                    </div>
                  </div>
                  <div className="flex gap-0.5 items-center">
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div
                        className="bg-yellow-400 h-1.5 rounded-full"
                        style={{ width: `${(self / 5) * 100}%` }}
                      />
                    </div>
                    {other > 0 && (
                      <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                        <div
                          className="bg-blue-400 h-1.5 rounded-full opacity-70"
                          style={{ width: `${(other / 5) * 100}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* 凡例 */}
          <div className="flex items-center gap-4 text-xs text-gray-400 justify-end mt-2">
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-2 bg-yellow-400 rounded" /> 自己評価
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-2 bg-blue-400 rounded opacity-70" /> 他者評価
            </span>
            <span className="flex items-center gap-1">
              <span className="text-red-500">⚠</span> ギャップ1.0以上
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// 10ヶ条評価 推移グラフコンポーネント（指導者画面と同等のデザイン）
// ============================================================
export function EvaluationGrowthSection({
  historyData,
  loading,
}: {
  historyData: EvalHistoryEntry[]
  loading: boolean
}) {
  const hasHistory = historyData.length >= 1

  // 最初と最後の差分（成長バッジ用）
  const firstEntry = historyData[0]
  const lastEntry = historyData[historyData.length - 1]
  const selfDelta =
    hasHistory && historyData.length >= 2 && firstEntry.selfTotal !== null && lastEntry.selfTotal !== null
      ? lastEntry.selfTotal - firstEntry.selfTotal
      : null
  const othersDelta =
    hasHistory && historyData.length >= 2 && firstEntry.othersTotal !== null && lastEntry.othersTotal !== null
      ? lastEntry.othersTotal - firstEntry.othersTotal
      : null

  // チャート用データ（null を undefined に変換 → recharts が線を断絶する）
  const chartData = historyData.map(d => ({
    name: d.label,
    自己評価合計: d.selfTotal ?? undefined,
    他者評価平均合計: d.othersTotal ?? undefined,
  }))

  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold text-gray-700 mb-3">
        📈 過去の自己評価・他者評価の推移
      </h3>

      {loading ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <div className="animate-pulse text-brand-main text-sm font-bold">推移データ読み込み中...</div>
        </div>
      ) : !hasHistory ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <p className="text-3xl mb-2">📉</p>
          <p className="text-sm text-gray-500">まだ推移データがありません</p>
          <p className="text-xs text-gray-400 mt-1">
            複数回のアンケートに回答すると、ここに成長の軌跡が表示されます。
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* 成長バッジ（2回以上のデータがある場合） */}
          {(selfDelta !== null || othersDelta !== null) && (
            <div className="grid grid-cols-2 gap-3">
              {selfDelta !== null && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-center">
                  <p className="text-xs text-yellow-700 font-bold mb-1">自己評価の伸び</p>
                  <p className={`text-2xl font-black ${
                    selfDelta > 0 ? 'text-green-600' : selfDelta < 0 ? 'text-red-500' : 'text-gray-500'
                  }`}>
                    {selfDelta > 0 ? '+' : ''}{selfDelta}
                    <span className="text-xs font-normal text-gray-400 ml-1">pt</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">初回→最新</p>
                </div>
              )}
              {othersDelta !== null && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
                  <p className="text-xs text-blue-700 font-bold mb-1">他者評価の伸び</p>
                  <p className={`text-2xl font-black ${
                    othersDelta > 0 ? 'text-green-600' : othersDelta < 0 ? 'text-red-500' : 'text-gray-500'
                  }`}>
                    {othersDelta > 0 ? '+' : ''}{othersDelta}
                    <span className="text-xs font-normal text-gray-400 ml-1">pt</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">初回→最新</p>
                </div>
              )}
            </div>
          )}

          {/* 折れ線グラフ */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h4 className="text-sm font-bold text-gray-700 mb-1">
              合計点の推移
              <span className="text-xs font-normal text-gray-400 ml-2">（満点 150点）</span>
            </h4>
            <p className="text-xs text-gray-400 mb-3">
              横軸：配信回、縦軸：30問の合計スコア
            </p>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#6b7280' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 150]}
                  ticks={[0, 30, 60, 90, 120, 150]}
                  tick={{ fontSize: 10, fill: '#6b7280' }}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', fontSize: '12px', border: '1px solid #e5e7eb' }}
                  formatter={(value: number, name: string) => [`${value} pt`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Line
                  type="monotone"
                  dataKey="自己評価合計"
                  stroke="#e1c614"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#e1c614', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="他者評価平均合計"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* 履歴テーブル */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h4 className="text-sm font-bold text-gray-700 mb-3">回別スコア一覧</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 pr-2 text-gray-500 font-medium">配信回</th>
                    <th className="text-right py-2 px-2 text-yellow-600 font-bold">自己評価</th>
                    <th className="text-right py-2 pl-2 text-blue-500 font-bold">他者評価平均</th>
                  </tr>
                </thead>
                <tbody>
                  {historyData.map((entry, idx) => (
                    <tr
                      key={entry.deliveryId}
                      className={idx % 2 === 0 ? 'bg-gray-50/50' : ''}
                    >
                      <td className="py-2 pr-2 text-gray-700 font-medium">{entry.label}</td>
                      <td className="py-2 px-2 text-right">
                        {entry.selfTotal !== null
                          ? <span className="font-bold text-yellow-700">{entry.selfTotal}<span className="text-gray-400 font-normal">/150</span></span>
                          : <span className="text-gray-300">—</span>
                        }
                      </td>
                      <td className="py-2 pl-2 text-right">
                        {entry.othersTotal !== null
                          ? <span className="font-bold text-blue-600">{entry.othersTotal}<span className="text-gray-400 font-normal">/150</span></span>
                          : <span className="text-gray-300">—</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
