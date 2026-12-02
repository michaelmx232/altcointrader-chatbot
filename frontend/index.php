<?php
require_once __DIR__ . '/config.php';

// Regenerate session ID once for a new session
if (empty($_SESSION['session_initialized'])) {
    session_regenerate_id(true);
    $_SESSION['session_initialized'] = true;
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="<?= htmlspecialchars($_SESSION['csrf'], ENT_QUOTES, 'UTF-8') ?>">

    <title>AltCoinTrader AI Support</title>

    <link rel="stylesheet" href="assets/chatbot.css">
</head>
<body>

<div id="act-chatbot">
    <button
        class="act-launcher"
        id="act-launcher"
        aria-label="Open AltCoinTrader support chat"
        aria-expanded="false"
    >
        <span class="act-launcher-icon">✦</span>
        <span class="act-online-dot"></span>
    </button>

    <section
        class="act-window"
        id="act-window"
        aria-label="AltCoinTrader AI Support"
        aria-hidden="true"
    >
        <header class="act-header">
            <div class="act-brand">
                <div class="act-logo">A</div>
                <div>
                    <strong>AltCoinTrader</strong>
                    <span><i></i> AI Support Assistant</span>
                </div>
            </div>

            <button
                id="act-close"
                class="act-close"
                aria-label="Close chat"
            >×</button>
        </header>

        <main class="act-main" id="act-main">
            <div class="act-welcome" id="act-welcome">
                <div class="act-welcome-icon">✦</div>

                <span class="act-eyebrow">WELCOME TO SUPPORT</span>

                <h1>How can we<br>help you today?</h1>

                <p>
                    Ask us anything about AltCoinTrader.
                    We're here to help you find the information you need.
                </p>

                <div class="act-suggestions">
                    <button data-question="How do I deposit Rand?">
                        How do I deposit Rand?
                        <span>↗</span>
                    </button>

                    <button data-question="How do I deposit cryptocurrency?">
                        How do I deposit cryptocurrency?
                        <span>↗</span>
                    </button>

                    <button data-question="How do I verify my account?">
                        How do I verify my account?
                        <span>↗</span>
                    </button>

                    <button data-question="Where can I find the trading fees?">
                        Trading fees
                        <span>↗</span>
                    </button>
                </div>
            </div>

            <div
                class="act-messages"
                id="act-messages"
                aria-live="polite"
            ></div>
        </main>

        <footer class="act-footer">
            <form id="act-form">
                <div class="act-input-wrap">
                    <textarea
                        id="act-input"
                        maxlength="2000"
                        rows="1"
                        placeholder="Ask us anything..."
                        aria-label="Your message"
                    ></textarea>

                    <button
                        type="submit"
                        id="act-send"
                        aria-label="Send message"
                    >↑</button>
                </div>
            </form>

            <div class="act-disclaimer">
                AI-generated responses. Never share passwords,
                OTPs or private keys.
            </div>
        </footer>
    </section>
</div>

<script src="assets/chatbot.js" defer></script>

</body>
</html>
