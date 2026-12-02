
(() => {
    'use strict';

    const launcher = document.getElementById('act-launcher');
    const close = document.getElementById('act-close');
    const windowEl = document.getElementById('act-window');
    const form = document.getElementById('act-form');
    const input = document.getElementById('act-input');
    const messages = document.getElementById('act-messages');
    const welcome = document.getElementById('act-welcome');
    const send = document.getElementById('act-send');

    // Check that the chatbot elements exist.
    if (
        !launcher || !close || !windowEl ||
        !form || !input || !messages || !welcome || !send
    ) {
        console.error('[ACT Chatbot] Required elements are missing.');
        return;
    }

    const csrfElement = document.querySelector(
        'meta[name="csrf-token"]'
    );

    if (!csrfElement) {
        console.error('[ACT Chatbot] CSRF token is missing.');
        return;
    }

    const csrf = csrfElement.content;

    let busy = false;

    // Only allow links to trusted AltCoinTrader and Gmail destinations.
    const allowedHosts = [
        'mail.google.com',
        'www.altcointrader.co.za',
        'altcointrader.co.za',
        'altcointrader.zendesk.com'
    ];

    function isTrustedURL(value) {
        try {
            const url = new URL(value);

            return (
                url.protocol === 'https:' &&
                allowedHosts.includes(url.hostname)
            );
        } catch {
            return false;
        }
    }

    function createSafeLink(label, url) {
        if (!isTrustedURL(url)) {
            return document.createTextNode(label);
        }

        const link = document.createElement('a');

        link.href = url;
        link.textContent = label;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'act-message-link';

        return link;
    }

    // Safely render Markdown links and approved plain HTTPS URLs.
    
function renderMessage(bubble, text) {
    const content = String(text || '');

    // Supports:
    // **Bold text**
    // [Clickable links](https://...)
    // Plain approved HTTPS URLs
    const pattern =
        /\*\*(.+?)\*\*|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|(https:\/\/[^\s<]+)/g;

    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(content)) !== null) {
        if (match.index > lastIndex) {
            bubble.appendChild(
                document.createTextNode(
                    content.slice(lastIndex, match.index)
                )
            );
        }

        if (match[1] !== undefined) {
            // Bold Markdown.
            const strong = document.createElement('strong');
            strong.textContent = match[1];
            bubble.appendChild(strong);

        } else if (match[2] !== undefined) {
            // Markdown link.
            bubble.appendChild(
                createSafeLink(match[2], match[3])
            );

        } else {
            // Plain URL.
            let url = match[4];
            let trailing = '';

            while (/[.,!?;:]$/.test(url)) {
                trailing = url.slice(-1) + trailing;
                url = url.slice(0, -1);
            }

            bubble.appendChild(
                createSafeLink(url, url)
            );

            if (trailing) {
                bubble.appendChild(
                    document.createTextNode(trailing)
                );
            }
        }

        lastIndex = pattern.lastIndex;
    }

    if (lastIndex < content.length) {
        bubble.appendChild(
            document.createTextNode(
                content.slice(lastIndex)
            )
        );
    }
}


    function openChat() {
        windowEl.classList.add('is-open');
        windowEl.setAttribute('aria-hidden', 'false');
        launcher.setAttribute('aria-expanded', 'true');

        setTimeout(() => input.focus(), 300);
    }

    function closeChat() {
        windowEl.classList.remove('is-open');
        windowEl.setAttribute('aria-hidden', 'true');
        launcher.setAttribute('aria-expanded', 'false');
    }

    launcher.addEventListener('click', openChat);
    close.addEventListener('click', closeChat);

    // Display messages safely.
    function addMessage(text, sender) {
        const message = document.createElement('div');

        message.className = `act-message ${sender}`;

        const bubble = document.createElement('div');
        bubble.className = 'act-bubble';

        if (sender === 'bot') {
            renderMessage(bubble, text);
        } else {
            bubble.textContent = String(text || '');
        }

        message.appendChild(bubble);
        messages.appendChild(message);

        messages.scrollTop = messages.scrollHeight;

        return message;
    }

    // Typing indicator.
    function showTyping() {
        const typing = document.createElement('div');

        typing.className = 'act-message bot act-typing';

        const bubble = document.createElement('div');
        bubble.className = 'act-bubble';

        for (let i = 0; i < 3; i++) {
            bubble.appendChild(document.createElement('span'));
        }

        typing.appendChild(bubble);
        messages.appendChild(typing);

        messages.scrollTop = messages.scrollHeight;

        return typing;
    }

    // Send a message to the PHP backend.
    async function sendMessage(text) {
        text = text.trim();

        if (!text || busy) return;

        busy = true;
        send.disabled = true;

        welcome.classList.add('is-hidden');

        addMessage(text, 'user');

        const typing = showTyping();

        console.log('[ACT Chatbot] Sending request to chat.php');

        try {
            const response = await fetch('chat.php', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrf
                },
                body: JSON.stringify({
                    message: text
                })
            });

            const data = await response.json();

            console.log(
                '[ACT Chatbot] Server response:',
                response.status,
                data
            );

            typing.remove();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Request failed'
                );
            }

            if (typeof data.reply !== 'string') {
                throw new Error('Invalid chatbot response');
            }

            addMessage(data.reply, 'bot');

        } catch (error) {
            typing.remove();

            console.error(
                '[ACT Chatbot] Request failed:',
                error
            );

            addMessage(
                'We are experiencing a technical issue. Please try again shortly.',
                'bot'
            );

        } finally {
            busy = false;
            send.disabled = false;
            input.focus();
        }
    }

    // Chat form submission.
    form.addEventListener('submit', event => {
        event.preventDefault();

        const text = input.value.trim();

        if (!text) return;

        input.value = '';
        input.style.height = 'auto';

        sendMessage(text);
    });

    // Automatically resize the input.
    input.addEventListener('input', () => {
        input.style.height = 'auto';

        input.style.height =
            Math.min(input.scrollHeight, 110) + 'px';
    });

    // Enter sends; Shift + Enter creates a new line.
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            form.requestSubmit();
        }
    });

    // Suggested questions.
    document.querySelectorAll('[data-question]').forEach(button => {
        button.addEventListener('click', () => {
            sendMessage(button.dataset.question);
        });
    });

    console.log('[ACT Chatbot] Secure link rendering enabled.');

})();
