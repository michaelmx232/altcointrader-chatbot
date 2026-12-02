
(() => {
    'use strict';

    const launcher = document.getElementById('act-launcher');
    const close = document.getElementById('act-close');
    const newChat = document.getElementById('act-new-chat');
    const confirmOverlay = document.getElementById('act-confirm-overlay');
    const confirmCancel = document.getElementById('act-confirm-cancel');
    const confirmYes = document.getElementById('act-confirm-yes');

    const windowEl = document.getElementById('act-window');
    const main = document.getElementById('act-main');
    const form = document.getElementById('act-form');
    const input = document.getElementById('act-input');
    const messages = document.getElementById('act-messages');
    const welcome = document.getElementById('act-welcome');
    const send = document.getElementById('act-send');

    if (
        !confirmOverlay || !confirmCancel || !confirmYes ||!launcher || !close || !newChat || !windowEl ||
        !main || !form || !input || !messages ||
        !welcome || !send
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

    const allowedHosts = [
        'mail.google.com',
        'www.altcointrader.co.za',
        'altcointrader.co.za',
        'altcointrader.zendesk.com'
    ];

    function scrollToLatest(behavior = 'smooth') {
        requestAnimationFrame(() => {
            main.scrollTo({
                top: main.scrollHeight,
                behavior
            });
        });
    }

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

    // Safely render supported Markdown formatting.
    function renderMessage(bubble, text) {
        const content = String(text || '');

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
                const strong = document.createElement('strong');
                strong.textContent = match[1];
                bubble.appendChild(strong);

            } else if (match[2] !== undefined) {
                bubble.appendChild(
                    createSafeLink(match[2], match[3])
                );

            } else {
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

        scrollToLatest();

        return message;
    }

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

        scrollToLatest();

        return typing;
    }

    function setBusy(value) {
        busy = value;

        send.disabled = value;
        newChat.disabled = value;

        input.disabled = value;

        if (value) {
            send.setAttribute('aria-busy', 'true');
        } else {
            send.removeAttribute('aria-busy');
        }
    }

    async function sendMessage(text) {
        text = text.trim();

        if (!text || busy) return;

        setBusy(true);

        welcome.classList.add('is-hidden');

        addMessage(text, 'user');

        const typing = showTyping();

        console.log('[ACT Chatbot] Sending message.');

        try {
            const response = await fetch('chat.php', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrf
                },
                body: JSON.stringify({
                    action: 'message',
                    message: text
                })
            });

            const data = await response.json();

            typing.remove();

            if (!response.ok) {
                throw new Error(
                    data.error || `Request failed (${response.status})`
                );
            }

            if (typeof data.reply !== 'string' || !data.reply.trim()) {
                throw new Error('Invalid chatbot response.');
            }

            addMessage(data.reply, 'bot');

        } catch (error) {
            typing.remove();

            console.error('[ACT Chatbot] Request failed:', error);

            addMessage(
                error.message === 'Failed to fetch'
                    ? 'We could not connect to the support service. Please check your connection and try again.'
                    : 'We are experiencing a technical issue. Please try again shortly.',
                'bot'
            );

        } finally {
            setBusy(false);
            input.focus();
            scrollToLatest();
        }
    }

    
let previousFocus = null;

function openNewChatConfirmation() {
    if (busy) return;

    if (messages.children.length === 0) {
        startNewChat();
        return;
    }

    previousFocus = document.activeElement;

    confirmOverlay.classList.add('is-visible');
    confirmOverlay.setAttribute('aria-hidden', 'false');

    confirmCancel.focus();
}

function closeNewChatConfirmation() {
    confirmOverlay.classList.remove('is-visible');
    confirmOverlay.setAttribute('aria-hidden', 'true');

    if (previousFocus) {
        previousFocus.focus();
    }
}

async function startNewChat() {
    if (busy) return;

    setBusy(true);
    newChat.classList.add('is-loading');
    confirmYes.disabled = true;

    try {
        const response = await fetch('chat.php', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': csrf
            },
            body: JSON.stringify({
                action: 'new_chat'
            })
        });

        const data = await response.json();

        if (!response.ok || data.ok !== true) {
            throw new Error(
                data.error || 'Could not start a new conversation.'
            );
        }

        messages.replaceChildren();

        input.value = '';
        input.style.height = 'auto';

        welcome.classList.remove('is-hidden');

        closeNewChatConfirmation();

        main.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        console.log('[ACT Chatbot] New conversation started.');

    } catch (error) {
        console.error('[ACT Chatbot] New chat failed:', error);

        addMessage(
            'We could not start a new conversation. Please try again.',
            'bot'
        );

        closeNewChatConfirmation();

    } finally {
        newChat.classList.remove('is-loading');
        confirmYes.disabled = false;

        setBusy(false);
        input.focus();
    }
}

newChat.addEventListener('click', openNewChatConfirmation);

confirmCancel.addEventListener('click', closeNewChatConfirmation);

confirmYes.addEventListener('click', startNewChat);

confirmOverlay.addEventListener('click', event => {
    if (event.target === confirmOverlay) {
        closeNewChatConfirmation();
    }
});

document.addEventListener('keydown', event => {
    if (
        event.key === 'Escape' &&
        confirmOverlay.classList.contains('is-visible')
    ) {
        closeNewChatConfirmation();
    }
});


    newChat.addEventListener('click', startNewChat);

    // Chat form submission.
    form.addEventListener('submit', event => {
        event.preventDefault();

        const text = input.value.trim();

        if (!text || busy) return;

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

    console.log('[ACT Chatbot] Initialised successfully.');

})();
