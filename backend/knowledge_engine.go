package main

import (
	"sort"
	"strings"
	"unicode"
)

type KnowledgeSection struct {
	Title   string
	Content string
}

type KnowledgeMatch struct {
	Title   string
	Content string
	Score   int
}

type KnowledgeEngine struct {
	Sections []KnowledgeSection
}

var knowledgeStopWords = map[string]bool{
	"a":      true,
	"an":     true,
	"and":    true,
	"are":    true,
	"as":     true,
	"at":     true,
	"be":     true,
	"can":    true,
	"could":  true,
	"do":     true,
	"does":   true,
	"for":    true,
	"from":   true,
	"how":    true,
	"i":      true,
	"in":     true,
	"is":     true,
	"it":     true,
	"me":     true,
	"my":     true,
	"of":     true,
	"on":     true,
	"or":     true,
	"please": true,
	"the":    true,
	"to":     true,
	"what":   true,
	"when":   true,
	"where":  true,
	"which":  true,
	"who":    true,
	"why":    true,
	"would":  true,
	"you":    true,
	"your":   true,
	"tell":   true,
	"about":  true,
	"want":   true,
	"need":   true,
	"help":   true,
}

func NewKnowledgeEngine(content string) *KnowledgeEngine {
	engine := &KnowledgeEngine{}

	lines := strings.Split(content, "\n")

	var currentTitle string
	var currentContent strings.Builder

	saveSection := func() {
		body := strings.TrimSpace(currentContent.String())

		if currentTitle != "" && body != "" {
			engine.Sections = append(
				engine.Sections,
				KnowledgeSection{
					Title:   currentTitle,
					Content: body,
				},
			)
		}

		currentContent.Reset()
	}

	for _, line := range lines {
		trimmed := strings.TrimSpace(line)

		if trimmed == "" {
			if currentTitle != "" {
				currentContent.WriteString("\n")
			}
			continue
		}

		if isKnowledgeHeading(trimmed) {
			saveSection()
			currentTitle = trimmed
			continue
		}

		if currentTitle == "" {
			currentTitle = "GENERAL INFORMATION"
		}

		currentContent.WriteString(trimmed)
		currentContent.WriteString("\n")
	}

	saveSection()

	return engine
}

func isKnowledgeHeading(line string) bool {
	if len(line) < 2 || len(line) > 65 {
		return false
	}

	hasLetter := false

	for _, r := range line {
		if unicode.IsLetter(r) {
			hasLetter = true

			if unicode.IsLower(r) {
				return false
			}

			continue
		}

		if unicode.IsDigit(r) || r == ' ' || r == '-' || r == '&' {
			continue
		}

		return false
	}

	return hasLetter
}

func normalizeKnowledgeText(input string) string {
	var result strings.Builder

	for _, r := range strings.ToLower(input) {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			result.WriteRune(r)
		} else {
			result.WriteRune(' ')
		}
	}

	return strings.Join(strings.Fields(result.String()), " ")
}

func knowledgeTokens(input string) []string {
	normalized := normalizeKnowledgeText(input)
	words := strings.Fields(normalized)

	seen := make(map[string]bool)
	var result []string

	for _, word := range words {
		word = normalizeKnowledgeWord(word)

		if len(word) < 2 || knowledgeStopWords[word] {
			continue
		}

		if seen[word] {
			continue
		}

		seen[word] = true
		result = append(result, word)
	}

	return result
}

func normalizeKnowledgeWord(word string) string {
	switch {
	case strings.HasSuffix(word, "ies") && len(word) > 4:
		return word[:len(word)-3] + "y"
	case strings.HasSuffix(word, "ing") && len(word) > 5:
		return word[:len(word)-3]
	case strings.HasSuffix(word, "ed") && len(word) > 4:
		return word[:len(word)-2]
	case strings.HasSuffix(word, "es") && len(word) > 4:
		return word[:len(word)-2]
	case strings.HasSuffix(word, "s") && len(word) > 3:
		return word[:len(word)-1]
	default:
		return word
	}
}

func scoreKnowledgeSection(
	query string,
	section KnowledgeSection,
) int {
	queryTokens := knowledgeTokens(query)

	if len(queryTokens) == 0 {
		return 0
	}

	title := normalizeKnowledgeText(section.Title)
	content := normalizeKnowledgeText(section.Content)

	score := 0
	matchedTokens := 0

	for _, token := range queryTokens {
		titleWords := strings.Fields(title)
		contentWords := strings.Fields(content)

		titleMatch := false
		contentMatch := false

		for _, word := range titleWords {
			if normalizeKnowledgeWord(word) == token {
				titleMatch = true
				break
			}
		}

		for _, word := range contentWords {
			if normalizeKnowledgeWord(word) == token {
				contentMatch = true
				break
			}
		}

		if titleMatch {
			score += 4
			matchedTokens++
		} else if contentMatch {
			score += 1
			matchedTokens++
		}
	}

	normalizedQuery := normalizeKnowledgeText(query)

	if len(normalizedQuery) >= 5 &&
		strings.Contains(content, normalizedQuery) {
		score += 5
	}

	if matchedTokens == 0 {
		return 0
	}

	return score
}

func (engine *KnowledgeEngine) Search(
	query string,
	maxResults int,
) []KnowledgeMatch {
	if engine == nil || len(engine.Sections) == 0 {
		return nil
	}

	if maxResults < 1 {
		maxResults = 1
	}

	var matches []KnowledgeMatch

	for _, section := range engine.Sections {
		score := scoreKnowledgeSection(query, section)

		if score < 1 {
			continue
		}

		matches = append(matches, KnowledgeMatch{
			Title:   section.Title,
			Content: section.Content,
			Score:   score,
		})
	}

	sort.SliceStable(matches, func(i, j int) bool {
		return matches[i].Score > matches[j].Score
	})

	if len(matches) > maxResults {
		matches = matches[:maxResults]
	}

	return matches
}

func (engine *KnowledgeEngine) SearchContext(
	query string,
) (string, bool) {
	matches := engine.Search(query, 3)

	if len(matches) == 0 {
		return "", false
	}

	var result strings.Builder

	result.WriteString(
		"RELEVANT APPROVED ALTCOINTRADER KNOWLEDGE:\n\n",
	)

	for _, match := range matches {
		result.WriteString("TOPIC: ")
		result.WriteString(match.Title)
		result.WriteString("\n")

		result.WriteString(match.Content)
		result.WriteString("\n\n")
	}

	return strings.TrimSpace(result.String()), true
}
