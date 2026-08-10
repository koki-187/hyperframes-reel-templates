# 14DNA-ENGINE 無料運用の本番構成

## 正式URL

`https://design.my-agent.work`

## 推奨構成

- PWA / API / Render Node: 手元PCで `127.0.0.1:4314` に起動
- 公開経路: Cloudflare Tunnel
- 認証: Cloudflare Access + 14DNA-ENGINE端末認証
- GPU処理: ローカルComfyUI / FLUX / LTX-Video
- 管理用フォールバック: Tailscale Serve
- 有料API自動フォールバック: 無効

この構成では常時クラウドGPUやVPSを持たず、既存PCをRender Nodeとして使うため、インフラ費用を原則0円で維持できます（既存ドメイン費用・電気代・回線費用は除く）。

## 初回セットアップ

1. `cloudflared` をインストール
2. `cloudflared tunnel login`
3. `cloudflared tunnel create 14dna-design`
4. `deploy/cloudflared/config.example.yml` をCloudflareの設定ディレクトリへコピー
5. `<TUNNEL-UUID>` と `credentials-file` を実値へ変更
6. `cloudflared tunnel route dns 14dna-design design.my-agent.work`
7. Cloudflare Zero Trustで `design.my-agent.work` にAccess Policyを作成
8. `.env` の `DNA_ALLOWED_ORIGINS=https://design.my-agent.work` を設定
9. `npm start`
10. `cloudflared tunnel run 14dna-design`

## セキュリティ原則

- Node/ComfyUIを直接インターネットへBindしない
- `DNA_BIND_HOST=127.0.0.1`
- Cloudflare Accessで入口を制限
- 14DNA側でもBearer Token / Device ID / Replay Protectionを維持
- `PAID_API_AUTO_FALLBACK=false`
- ComfyUIは `127.0.0.1:8188` のまま利用

## Tailscaleフォールバック

Cloudflare側の障害や設定作業時のみTailscale Serveを使います。通常ユーザーにはTailscale URLやRender Tokenを表示しません。

## 本番確認

```bash
npm run readiness
```

必要条件が100%になった後、以下を実機確認します。

- `https://design.my-agent.work` をiPhoneで開く
- PWAインストール
- 画像生成
- 動画生成
- Editor
- Library
- オフライン復帰
- Cloudflare Access再認証

## 課金防止

- VPSを使わない
- Cloud GPUを使わない
- 外部有料生成APIを自動利用しない
- GitHub Actionsはテスト用途のみ
- 大容量生成物はローカル保持し、保持期間を短くする
