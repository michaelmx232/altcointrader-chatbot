
FROM golang:1.22-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o chatbot .

FROM alpine:3.20

# Install trusted certificates for secure HTTPS connections to Groq
RUN apk add --no-cache ca-certificates

RUN adduser -D -H appuser

WORKDIR /app

COPY --from=builder /app/chatbot ./chatbot
COPY --from=builder /app/knowledge ./knowledge

USER appuser

ENV PORT=10000

EXPOSE 10000

CMD ["./chatbot"]
