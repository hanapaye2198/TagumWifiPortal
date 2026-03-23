<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $headline }}</title>
    <style>
        :root {
            color-scheme: light;
            --bg: #f4f7f6;
            --card: #ffffff;
            --text: #13201b;
            --muted: #5d6d67;
            --border: #d8e1dd;
            --accent: #0f766e;
            --warn: #9a3412;
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 24px;
            font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
            background:
                radial-gradient(circle at top, #d7efe7 0%, transparent 40%),
                linear-gradient(180deg, var(--bg), #eef3f1);
            color: var(--text);
        }

        main {
            width: min(100%, 720px);
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 24px;
            padding: 32px;
            box-shadow: 0 24px 60px rgba(15, 23, 42, 0.10);
        }

        .eyebrow {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 8px 12px;
            border-radius: 999px;
            background: #e6fffa;
            color: var(--accent);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }

        h1 {
            margin: 18px 0 12px;
            font-size: clamp(28px, 5vw, 40px);
            line-height: 1.05;
        }

        p {
            margin: 0;
            color: var(--muted);
            line-height: 1.6;
        }

        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 14px;
            margin-top: 24px;
        }

        .tile {
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 14px 16px;
            background: #fbfdfc;
        }

        .tile strong,
        .voucher-code {
            display: block;
            margin-top: 6px;
            color: var(--text);
            font-size: 15px;
        }

        .voucher-code {
            font-size: 24px;
            font-weight: 800;
            letter-spacing: 0.08em;
        }

        .footer {
            margin-top: 24px;
            padding-top: 18px;
            border-top: 1px solid var(--border);
        }

        .warning {
            color: var(--warn);
        }
    </style>
</head>
<body>
    <main>
        <span class="eyebrow">Tagum WiFi Mock Checkout</span>
        <h1>{{ $headline }}</h1>
        <p>{{ $message }}</p>

        @if ($transaction)
            <section class="grid" aria-label="Payment transaction details">
                <div class="tile">
                    Reference
                    <strong>{{ $transaction->gateway_reference }}</strong>
                </div>
                <div class="tile">
                    User
                    <strong>{{ $transaction->user_identifier }}</strong>
                </div>
                <div class="tile">
                    Status
                    <strong>{{ str_replace('_', ' ', $transaction->status) }}</strong>
                </div>
                <div class="tile">
                    Amount
                    <strong>PHP {{ number_format((float) $transaction->amount, 2) }}</strong>
                </div>
            </section>

            @if ($transaction->voucher)
                <section class="grid" aria-label="Assigned voucher details">
                    <div class="tile">
                        Voucher Code
                        <span class="voucher-code">{{ $transaction->voucher->code }}</span>
                    </div>
                    <div class="tile">
                        Duration
                        <strong>{{ $transaction->voucher->duration }}</strong>
                    </div>
                    <div class="tile">
                        Voucher Status
                        <strong>{{ $transaction->voucher->status }}</strong>
                    </div>
                </section>
            @endif
        @endif

        <div class="footer">
            <p @class(['warning' => $statusCode >= 400])>
                You can close this page and return to the mobile app.
            </p>
        </div>
    </main>
</body>
</html>
