# Module plan (topics each module file must teach)

## senior (Senior Software Engineer Course) — remaining stacks
- psd-1 Platform System Design: Beginner — design framework for platform systems (requirements, users = developers, APIs, control plane vs data plane, golden paths, multi-tenancy basics, capacity math).
- psd-2 Platform System Design: Intermediate — worked designs: self-service developer platform (templates, scaffolding, service catalog, provisioning); self-service cloud access platform via GitOps (request as PR, policy checks, required approvals, auto-merge, reconcile, audit, expiry/revocation).
- psd-3 Platform System Design: Advanced — multi-tenant CI/CD with canary analysis and automatic rollback; observability pipeline (collection, agents, Kafka buffering, sampling, storage tiers, cardinality control).
- psd-4 Platform System Design: Expert — distributed rate limiter (algorithms, Redis/Lua, global vs local, failure modes); secrets management with rotation (vault, dynamic secrets, leases, envelope encryption, zero-downtime rotation).
- code-1 Practical Coding in Java: Beginner — token-bucket rate limiter, LRU cache, LRU+TTL cache; full tested solutions, thread-safety discussion.
- code-2 Practical Coding in Java: Intermediate — worker pool (bounded queue, graceful shutdown), retry with exponential backoff + jitter, log parser/aggregator (streaming, top-K).
- code-3 Practical Coding in Java: Advanced — reconcile loop (desired vs actual, idempotent, requeue), IAM policy evaluator (allow/deny, wildcards, conditions, explicit deny wins).
- dsa-1 DSA in Java: Foundations — complexity, arrays/hashmap/hashset patterns, two pointers (~10 problems).
- dsa-2 DSA in Java: Intermediate I — sliding window, stack/monotonic stack, binary search (incl. on answer) (~10 problems).
- dsa-3 DSA in Java: Intermediate II — trees, BFS/DFS, heaps/top-K, intervals (~10 problems).
- dsa-4 DSA in Java: Advanced — graphs, topological sort, union-find, DP basics (1D, 2D, knapsack, LIS) (~10 problems).
  (dsa-rev already exists: fold its facts in.)

## sysdesign (System Design)
- fund-1 Fundamentals I — client-server, HTTP/HTTPS, REST basics, DNS, TCP vs UDP.
- fund-2 Fundamentals II — latency numbers, back-of-envelope estimation, vertical vs horizontal scaling, stateless services.
- blocks-1 Building Blocks I — load balancers (L4/L7, algorithms, health checks), caches (patterns, eviction, invalidation), CDNs.
- blocks-2 Building Blocks II — databases SQL vs NoSQL, indexes, replication (leader/follower, multi-leader, leaderless).
- blocks-3 Building Blocks III — partitioning/sharding, consistent hashing, rebalancing, hot keys.
- blocks-4 Building Blocks IV — message queues, pub/sub, stream processing (Kafka model), blob storage, search (inverted index).
- dist-1 Distributed Systems I — CAP, PACELC, consistency models (linearizable, sequential, causal, eventual, read-your-writes).
- dist-2 Distributed Systems II — consensus (Raft in detail, Paxos basics), leader election, quorums, clocks (Lamport, vector, hybrid), fencing tokens.
- dist-3 Distributed Systems III — idempotency, delivery guarantees and exactly-once myths, distributed transactions, 2PC, sagas, outbox, CDC.
- rel-1 Reliability I — rate limiting, retries/backoff, timeouts, circuit breakers, bulkheads, backpressure, load shedding.
- rel-2 Reliability II — observability (metrics/logs/traces), SLI/SLO/error budgets, DR, RPO/RTO, multi-region.
- sec Security — authn vs authz, sessions vs tokens, JWT, OAuth 2.0 flows, OIDC, RBAC/ABAC, secrets management, TLS/mTLS.
- frame Interview Framework — step-by-step method, requirements, estimation, API, data model, high level, deep dives, trade-offs, worked walkthrough.
- cases-1 Worked Designs I — URL shortener, distributed rate limiter, typeahead.
- cases-2 Worked Designs II — news feed, chat/WhatsApp, notification system.
- cases-3 Worked Designs III — video streaming (YouTube), ride matching (Uber), web crawler.
- cases-4 Worked Designs IV — distributed cache, payment system, ticket booking.
- cases-5 Worked Designs V — collaborative editing (Google Docs: OT/CRDT), distributed job scheduler, metrics/logging system.
- lld-1 Low-Level Design I — OOP, SOLID, UML basics, composition vs inheritance (Java).
- lld-2 Low-Level Design II — design patterns (creational, structural, behavioral) with Java code.
- lld-3 Low-Level Design III — 5 LLD problems with full Java: parking lot, LRU cache, elevator, vending machine, library/booking system.
  (rev.js exists: fold its facts in.)

## ai (AI Engineering)
- py Python for ML — Python essentials, numpy, pandas, plotting basics, notebooks.
- math Math for ML — linear algebra, calculus/gradients, probability & statistics essentials.
- ml-1 ML Fundamentals I — supervised/unsupervised, linear/logistic regression, gradient descent, train/val/test.
- ml-2 ML Fundamentals II — overfitting, regularization, bias-variance, trees/ensembles, clustering, metrics (precision/recall/F1/ROC-AUC), cross-validation.
- nn Neural Networks — perceptron, MLP, activations, loss functions, backprop step by step with numbers, optimizers.
- dl Deep Learning — CNNs, RNN/LSTM briefly, normalization, dropout, training tricks, PyTorch basics.
- tfm Transformers — attention step by step, multi-head, positional encoding, encoder/decoder, full block.
- llm LLMs — tokenization (BPE), embeddings, pretraining, scaling, instruction tuning, RLHF/DPO concepts, decoding (temperature, top-p).
- prompt Prompt Engineering — principles, few-shot, chain of thought, structured prompts, prompt injection awareness.
- api Using LLM APIs — chat APIs, streaming, tool use/function calling, structured output, cost/latency, retries, caching.
- emb Embeddings and Vector Databases — embedding models, similarity, ANN (HNSW, IVF, PQ), vector DBs, hybrid search.
- rag-1 RAG I — end-to-end pipeline, ingestion, chunking strategies, retrieval.
- rag-2 RAG II — reranking, query rewriting, evaluation (retrieval + generation metrics), advanced patterns.
- agents-1 Agents I — agent loop, planning (ReAct), tools, memory.
- agents-2 Agents II — multi-agent systems, MCP, reliability and safety of agents.
- eval Evaluation and Guardrails — offline/online eval, LLM-as-judge, golden sets, guardrails, red teaming.
- ft Fine-tuning — when to fine-tune, SFT, LoRA/QLoRA in detail, data prep, evaluation.
- serve Serving and Inference Optimization — KV cache, batching (continuous), quantization, speculative decoding, GPU memory math.
- ops LLMOps — observability, tracing, cost tracking, prompt/version management, deployment, monitoring drift.
- aisd AI System Design — 5 worked problems (e.g. enterprise RAG assistant, customer-support agent, code assistant, semantic search, content moderation).
- safety AI Product and Safety — product basics, hallucination, privacy, bias, prompt injection defense, responsible AI.
  (rev.js exists: fold its facts in.)

## backend (Backend Fundamentals)
- db-1 Databases I — relational model, SQL from scratch, joins, aggregations.
- db-2 Databases II — indexes (B-tree, LSM), query plans, transactions, ACID, isolation levels and anomalies.
- db-3 Databases III — locking/MVCC, replication, NoSQL types, schema design, migrations.
- os-1 Operating Systems I — processes, threads, scheduling, memory, virtual memory, syscalls.
- os-2 Operating Systems II — concurrency: locks, deadlock, semaphores, async I/O, event loops.
- net-1 Networking I — OSI/TCP-IP, TCP handshake, flow/congestion control, UDP, DNS, TLS.
- net-2 Networking II — HTTP/1.1/2/3, WebSockets, SSE, long polling, gRPC.
- api-1 APIs I — REST design, versioning, pagination, idempotency keys, error handling, auth.
- api-2 APIs II — service architecture: monolith vs microservices, API gateway, service mesh, caching, deployment.
  (rev.js exists: fold its facts in.)

## behavioral (Behavioral Interviews)
- bh-1 Foundations — what interviewers assess, STAR, building a story bank, intro and "why us".
- bh-2 Core Questions — conflict, failure, leadership, ownership, ambiguity, feedback; worked example answers.
- bh-3 Senior and Staff — influence without authority, technical strategy, mentoring, cross-team, hiring-manager rounds.
  (rev.js exists: fold its facts in.)
