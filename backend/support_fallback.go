package main

import (
	"net/url"
	"strings"
)

const (
	officialWebsite      = "https://www.altcointrader.co.za/"
	officialHelpCentre   = "https://altcointrader.zendesk.com/hc/en-gb"
	officialSupportEmail = "support@altcointrader.co.za"
	officialFeesPage     = "https://www.altcointrader.co.za/trading-fees"
)

// Creates a Gmail compose URL with the support recipient,
// subject and introductory message already completed.
func gmailSupportURL() string {
	values := url.Values{}

	values.Set("view", "cm")
	values.Set("fs", "1")
	values.Set("to", officialSupportEmail)
	values.Set("su", "AltCoinTrader Support Request")

	values.Set("body",
		"Good day AltCoinTrader Support,\n\n"+
			"I need assistance with the following issue:\n\n"+
			"[Please describe your issue here]\n\n"+
			"Kind regards",
	)

	return "https://mail.google.com/mail/?" + values.Encode()
}

// Creates a clickable Markdown link to Gmail.
func gmailSupportLink() string {
	return "[Compose an email to AltCoinTrader Support](" +
		gmailSupportURL() + ")"
}

// Centralised support escalation responses.
func supportFallback(message string) string {
	question := strings.ToLower(strings.TrimSpace(message))

	// Security-related questions or disclosures.
	if containsSensitiveRequest(question) {
		return "Your account security is important.\n\n" +
			"Please never share passwords, OTPs, 2FA codes, private keys or recovery phrases in this chat.\n\n" +
			"If you have a security concern, contact AltCoinTrader through:\n\n" +
			gmailSupportLink() + "\n\n" +
			"Help Centre: " + officialHelpCentre
	}

	// Individual account or transaction problems.
	if containsAccountSpecificRequest(question) {
		return "I can explain AltCoinTrader's general procedures, but I cannot access individual account records, balances, deposits, withdrawals, verification documents or transaction histories.\n\n" +
			"For assistance with your specific account, please contact the AltCoinTrader support team:\n\n" +
			"**Email:** " + gmailSupportLink() + "\n\n" +
			"**Help Centre:** " + officialHelpCentre + "\n\n" +
			"Please do not include passwords, OTPs, 2FA codes, private keys or recovery phrases in your email."
	}

	// Fees.
	if containsAny(question,
		"fee",
		"fees",
		"trading fee",
		"withdrawal fee",
		"deposit fee",
	) {
		return "AltCoinTrader's trading, deposit and withdrawal fees may vary.\n\n" +
			"You can view the current published fees on the official fees page:\n\n" +
			officialFeesPage + "\n\n" +
			"If you need clarification about a specific fee, contact our support team:\n\n" +
			gmailSupportLink()
	}

	// Deposits.
	if containsAny(question,
		"deposit",
		"deposited",
		"depositing",
		"payment",
		"funding",
	) {
		return "I can explain the general AltCoinTrader deposit process, but I cannot inspect individual deposits or account transaction records.\n\n" +
			"For assistance with a specific deposit, please contact our support team:\n\n" +
			gmailSupportLink() + "\n\n" +
			"Help Centre: " + officialHelpCentre + "\n\n" +
			"Please include a description of the issue in your email. Never include your password or security codes."
	}

	// Withdrawals.
	if containsAny(question,
		"withdrawal",
		"withdrawals",
		"withdrawing",
		"withdraw",
		"payout",
	) {
		return "I can provide general information about AltCoinTrader withdrawals, but I cannot access or investigate individual withdrawal records.\n\n" +
			"For assistance with your specific withdrawal, please contact:\n\n" +
			gmailSupportLink() + "\n\n" +
			"Help Centre: " + officialHelpCentre + "\n\n" +
			"Please review your withdrawal details through the official AltCoinTrader website."
	}

	// Registration and verification.
	if containsAny(question,
		"fica",
		"verification",
		"verified",
		"verification document",
		"registration",
		"register",
	) {
		return "I can help with general AltCoinTrader registration and verification information. However, I cannot access or review individual verification documents or account records.\n\n" +
			"For assistance with your specific registration or verification issue, contact:\n\n" +
			gmailSupportLink() + "\n\n" +
			"Help Centre: " + officialHelpCentre
	}

	// General unsupported questions.
	return "I want to make sure you receive accurate information rather than give you an unverified answer.\n\n" +
		"I can currently assist with verified AltCoinTrader information relating to:\n\n" +
		"• Account registration and verification\n" +
		"• Rand deposits\n" +
		"• Cryptocurrency deposits\n" +
		"• Rand withdrawals\n" +
		"• Fees and general account procedures\n\n" +
		"Could you clarify which AltCoinTrader service or process your question relates to?\n\n" +
		"If you would prefer to contact our support team directly:\n\n" +
		gmailSupportLink() + "\n\n" +
		"Help Centre: " + officialHelpCentre
}

// Checks whether a message contains one of the supplied phrases.
func containsAny(text string, phrases ...string) bool {
	for _, phrase := range phrases {
		if strings.Contains(text, phrase) {
			return true
		}
	}

	return false
}
