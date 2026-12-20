# アーカイブ済み画面

使用頻度が低いため、アプリ上では非表示（アーカイブ）にした画面の元コードを保管しています。

| ファイル | 元のURL | 現在の表示 |
|---|---|---|
| `PlayerStatsPage.tsx` | `/player/stats` | アーカイブ案内 |
| `CoachStatsPage.tsx` | `/coach/stats` | アーカイブ案内 |
| `PlayerEvaluationPage.tsx` | `/player/evaluation` | アーカイブ案内 |
| `MandalaEvaluationSections.tsx` | `/player/mandala` 下部の評価比較表・推移グラフ | 非表示 |

- データベースのテーブル・過去データは削除していません。
- 復活させる場合は、各 `page.tsx` から該当ファイルを呼び出し、ナビゲーションへのリンクを戻してください。
