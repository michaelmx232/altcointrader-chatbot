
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

    <meta
        name="csrf-token"
        content="<?= htmlspecialchars($_SESSION['csrf'], ENT_QUOTES, 'UTF-8') ?>"
    >

    <title>AltCoinTrader AI Support</title>

    <link rel="stylesheet" href="assets/chatbot.css">
</head>
<body>

<div id="act-chatbot">

    <!-- Floating chatbot launcher -->
    <button
        class="act-launcher"
        id="act-launcher"
        type="button"
        aria-label="Open AltCoinTrader support chat"
        aria-expanded="false"
    >
        <span class="act-launcher-icon">✦</span>
        <span class="act-online-dot"></span>
    </button>

    <!-- Chat window -->
    <section
        class="act-window"
        id="act-window"
        aria-label="AltCoinTrader AI Support"
        aria-hidden="true"
    >

        <!-- Header -->
        <header class="act-header">

            <div class="act-brand">
                <div class="act-logo">A</div>

                <div>
                    <strong>AltCoinTrader</strong>
                    <span><i></i> AI Support Assistant</span>
                </div>
            </div>

            <div class="act-header-actions">

                <button
                    id="act-new-chat"
                    class="act-new-chat"
                    type="button"
                    aria-label="Start a new conversation"
                    title="Start a new chat"
                >
                    <span aria-hidden="true">＋</span>
                    <span>New chat</span>
                </button>

                <button
                    id="act-close"
                    class="act-close"
                    type="button"
                    aria-label="Close chat"
                >×</button>

            </div>

        </header>

        <!-- Main chat area -->
        <main class="act-main" id="act-main">

            <!-- Welcome screen -->
            <div class="act-welcome" id="act-welcome">

                <div class="act-welcome-icon">✦</div>

                <span class="act-eyebrow">
                    YOUR CRYPTO & SUPPORT ASSISTANT
                </span>

                <h1>
                    How can we<br>help you today?
                </h1>

                <p>
                    Get help with AltCoinTrader or ask questions
                    about cryptocurrency, blockchain and digital assets.
                </p>

                <div class="act-suggestions">

                    <button
                        type="button"
                        data-question="How do I deposit Rand?"
                    >
                        How do I deposit Rand?
                        <span>↗</span>
                    </button>

                    <button
                        type="button"
                        data-question="How do I deposit cryptocurrency?"
                    >
                        How do I deposit cryptocurrency?
                        <span>↗</span>
                    </button>

                    <button
                        type="button"
                        data-question="How do I verify my account?"
                    >
                        How do I verify my account?
                        <span>↗</span>
                    </button>

                    <button
                        type="button"
                        data-question="Explain how Bitcoin works."
                    >
                        Explain how Bitcoin works.
                        <span>↗</span>
                    </button>

                </div>
            </div>

            <!-- Conversation messages -->
            <div
                class="act-messages"
                id="act-messages"
                aria-live="polite"
                aria-relevant="additions"
            ></div>

        </main>

        <!-- Message input -->
        <footer class="act-footer">

            <form id="act-form">

                <div class="act-input-wrap">

                    <textarea
                        id="act-input"
                        maxlength="2000"
                        rows="1"
                        placeholder="Ask about crypto or AltCoinTrader..."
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
                AI-generated information. Never share passwords,
                OTPs, private keys or recovery phrases.
            </div>

        </footer>

    </section>

    <!-- Custom New Chat Confirmation Dialog -->
    <div
        class="act-confirm-overlay"
        id="act-confirm-overlay"
        aria-hidden="true"
    >
        <div
            class="act-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="act-confirm-title"
            aria-describedby="act-confirm-description"
        >
            <div class="act-confirm-icon">✦</div>

            <h2 id="act-confirm-title">Start a new chat?</h2>

            <p id="act-confirm-description">
                Your current conversation will be cleared.
                Are you sure you want to start fresh?
            </p>

            <div class="act-confirm-actions">

                <button
                    type="button"
                    id="act-confirm-cancel"
                    class="act-confirm-cancel"
                >
                    Keep chatting
                </button>

                <button
                    type="button"
                    id="act-confirm-yes"
                    class="act-confirm-yes"
                >
                    Start new chat
                    <span>↗</span>
                </button>

            </div>
        </div>
    </div>

</div>

<script src="assets/chatbot.js" defer></script>

</body>
</html>
