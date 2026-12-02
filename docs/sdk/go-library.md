---
title: Go library
description: Embed Fibe in your own Go programs. Client construction, resource managers, auto-retry, circuit breaker, idempotency, structured errors.
slug: /sdk/go-library
sidebar_position: 5
sidebar_label: Go library
image: /img/og/sdk-go-library.png
keywords: [fibe Go library, github.com/fibegg/sdk/fibe, retry, circuit breaker, idempotency, rate limit]
---

The `github.com/fibegg/sdk/fibe` package provides a typed client for the Fibe
API. The examples use the release pinned by this guide. Check the installed
server's OpenAPI document for its operation set. [Go package reference](https://pkg.go.dev/github.com/fibegg/sdk@v0.3.13/fibe)

## Install the library

```sh
go get github.com/fibegg/sdk/fibe@v0.3.13
```

## Construct a client

```go
package main

import (
    "context"
    "log"
    "os"
    "time"
    "github.com/fibegg/sdk/fibe"
)

func main() {
    client := fibe.NewClient(
        fibe.WithAPIKey(os.Getenv("FIBE_API_KEY")),
        // optional:
        fibe.WithDomain("https://fibe.example.net"),
        fibe.WithTimeout(30*time.Second),   // 30s is the default
        fibe.WithUserAgent("my-app/1.2"),
    )

    ctx := context.Background()
    me, err := client.APIKeys.Me(ctx)   // or client.Ping(ctx) for a cheap auth check
    if err != nil { log.Fatal(err) }
    log.Printf("logged in as %s", me.Username)
}
```

Pass the API key and domain explicitly when matching a named CLI profile.

## Resource managers

Resources such as `client.Playgrounds`, `client.Tasks`, and `client.Agents`
have their own methods and request types. Playground lifecycle operations use
`Action` with `PlaygroundActionParams`. Use `Status`, `WaitForStatus`, or
`LogsStream` to observe the result. [Client fields and methods](https://pkg.go.dev/github.com/fibegg/sdk@v0.3.13/fibe#Client)

## Failure handling

Use `WithTimeout`, `WithMaxRetries`, and `WithRetryDelay` to bound requests and
retries. To retry the same mutation on an operation that supports idempotency,
reuse the key supplied through `WithIdempotencyKey`. Use the SDK's error helpers
to handle status codes and extract request IDs. Enable the library circuit
breaker with `WithCircuitBreaker` when needed.

This client retries transient failures once with a bounded delay.

```go
client := fibe.NewClient(
    fibe.WithAPIKey(key),
    fibe.WithMaxRetries(1),
    fibe.WithRetryDelay(200*time.Millisecond, 2*time.Second),
)
```

## Example: launch a Playground and stream logs

```go
ctx := context.Background()

pg, err := client.Playgrounds.Create(ctx, &fibe.PlaygroundCreateParams{
    Name:           "demo",
    SpecID:         42,
    HostIdentifier: "1",
})
if err != nil { log.Fatal(err) }

// Wait until it's reachable (poll every 3s, give up after 5m).
if _, err := client.Playgrounds.WaitForStatus(ctx, pg.ID, "running", 5*time.Minute, 3*time.Second); err != nil {
    log.Fatal(err)
}

// Stream logs.
for line := range client.Playgrounds.LogsStream(ctx, pg.ID, "web", nil) {
    fmt.Println(line.Text)
}
```

## Example: trigger a Task and report results

:::info[Enterprise]
Tasks are Enterprise-only; Community installations do not have them.
:::

Use an Enterprise job-mode Spec. Read the saved result after the Task reaches
its terminal status.

```go
task, err := client.Tasks.Trigger(ctx, &fibe.TaskTriggerParams{
    SpecIdentifier: "99",
})
if err != nil { log.Fatal(err) }

// A task runs as a job-mode playground; wait for its terminal status.
final, err := client.Playgrounds.WaitForStatus(ctx, task.ID, "completed", 30*time.Minute, 5*time.Second)
if err != nil { log.Fatal(err) }

// Then inspect the job outcome.
if final.JobResult == nil || final.JobResult.Success == nil {
    log.Fatal("task finished without a recorded job outcome")
}
if !*final.JobResult.Success {
    log.Fatalf("task failed: %+v", final.JobResult.Summary)
}
log.Printf("job result: %+v", final.JobResult)
```

## Testing with `fibetest`

Start a local mock HTTP server with `fibetest.NewMockServer()` and configure
the client with `fibe.WithDomain(mock.Domain())`. Route interceptors let you
exercise response and failure handling without an installation.
[Package examples](https://pkg.go.dev/github.com/fibegg/sdk@v0.3.13/fibetest)

## Concurrency

The client is safe to share across goroutines. Each call is independent; the rate limiter and circuit breaker coordinate across goroutines so you don't have to.

For workloads doing many parallel calls, bound the parallelism yourself: e.g. an `errgroup.Group` with `SetLimit`: the client respects context cancellation.

## Other clients

Use the CLI for shell scripts and MCP for tool calls from agents. [CLI reference](/sdk/cli-reference/) · [MCP server](/sdk/mcp-server/)
