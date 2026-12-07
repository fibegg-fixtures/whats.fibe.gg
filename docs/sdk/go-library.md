---
title: Go library
description: Embed Fibe in custom Go programs. Client construction, resource managers, auto-retry, circuit breaker, idempotency, structured errors.
slug: /sdk/go-library
sidebar_position: 5
sidebar_label: Go library
image: /img/og/sdk-go-library.png
keywords: [fibe Go library, github.com/fibegg/sdk/fibe, retry, circuit breaker, idempotency, rate limit]
---

The `github.com/fibegg/sdk/fibe` package provides a typed Go client for the Fibe API. Check the target installation's `/openapi.json` to see which edition-specific operations the server exposes, and see the [Go package reference](https://pkg.go.dev/github.com/fibegg/sdk/fibe) for every type and method.

## Install the library

```sh
go get github.com/fibegg/sdk/fibe@latest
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
        fibe.WithDomain("https://fibe.example.net"),
        fibe.WithAPIKey(os.Getenv("FIBE_API_KEY")),
        // optional:
        fibe.WithTimeout(30*time.Second),   // 30s is the default
        fibe.WithUserAgent("my-app/1.2"),
    )

    ctx := context.Background()
    me, err := client.APIKeys.Me(ctx)   // or client.Ping(ctx) for a cheap auth check
    if err != nil {
        log.Fatal(err)
    }
    log.Printf("logged in as %s", me.Username)
}
```

Pass `WithDomain` and `WithAPIKey` explicitly to target a specific self-hosted installation or match a named CLI profile.

## Resource managers

Resources such as `client.Playgrounds`, `client.Agents`, and `client.Tasks` (Enterprise) each expose typed methods and request structs. Playground lifecycle actions go through `Action` with `PlaygroundActionParams`, and `Status`, `WaitForStatus`, and `LogsStream` observe runtime progress. See [Client fields and methods](https://pkg.go.dev/github.com/fibegg/sdk/fibe#Client).

## Failure handling

Use `WithTimeout`, `WithMaxRetries`, and `WithRetryDelay` to bound requests and retries. On operations that support idempotency, pass a reusable key with `WithIdempotencyKey` so retries stay safe. Use the package error helpers to inspect HTTP status codes and request IDs, and enable the built-in circuit breaker with `WithCircuitBreaker` when needed.

This client retries transient failures once with a bounded backoff:

```go
client := fibe.NewClient(
    fibe.WithDomain("https://fibe.example.net"),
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
if err != nil {
    log.Fatal(err)
}

// Wait until it is running (poll every 3s, give up after 5m).
if _, err := client.Playgrounds.WaitForStatus(ctx, pg.ID, "running", 5*time.Minute, 3*time.Second); err != nil {
    log.Fatal(err)
}

// Stream logs from the web service.
for line := range client.Playgrounds.LogsStream(ctx, pg.ID, "web", nil) {
    fmt.Println(line.Text)
}
```

## Example: trigger a Task and inspect results

:::info[Enterprise]
Tasks are Enterprise-only; Community installations do not have them.
:::

Trigger an Enterprise job-mode Spec and read its saved result once the run finishes:

```go
task, err := client.Tasks.Trigger(ctx, &fibe.TaskTriggerParams{
    SpecIdentifier: "99",
})
if err != nil {
    log.Fatal(err)
}

// Wait for the job-mode Playground to reach its terminal status.
final, err := client.Playgrounds.WaitForStatus(ctx, task.ID, "completed", 30*time.Minute, 5*time.Second)
if err != nil {
    log.Fatal(err)
}

// Inspect the recorded job outcome.
if final.JobResult == nil || final.JobResult.Success == nil {
    log.Fatal("task finished without a recorded job outcome")
}
if !*final.JobResult.Success {
    log.Fatalf("task failed: %+v", final.JobResult.Summary)
}
log.Printf("job result: %+v", final.JobResult)
```

## Testing with `fibetest`

Start a local mock HTTP server with `fibetest.NewMockServer()` and point the client at `fibe.WithDomain(mock.Domain())`. Route interceptors let unit tests verify response handling and failure paths without a live installation. See the [`fibetest` package examples](https://pkg.go.dev/github.com/fibegg/sdk/fibetest).

## Concurrency

A `fibe.Client` is safe to share across goroutines; its rate limiter and circuit breaker coordinate internally across concurrent calls.

When issuing many parallel requests, bound concurrency explicitly (for example with `errgroup.Group` and `SetLimit`). All methods honor context cancellation.

## Other clients

- [CLI reference](/sdk/cli-reference/): shell scripts and interactive terminal use.
- [MCP server](/sdk/mcp-server/): tool calls from AI assistants.
