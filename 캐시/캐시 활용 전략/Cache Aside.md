---
created: 2026-12-11
tags: [캐시, 캐시활용전략]
publish: true
---

Cache Aside는 Look Aside라고도 하며 가장 널리 쓰이는, [[캐시/캐시 활용 전략/캐시 활용 전략.md|캐시 활용 전략]] 중 읽기 전략이다. 애플리케이션이 캐시를 먼저 보고, 없으면 DB에서 읽어 캐시에 적재한다.

```mermaid
sequenceDiagram
    participant App as 애플리케이션
    participant Cache as 캐시
    participant DB as DB
    App->>Cache: ① 조회
    alt 캐시 히트
        Cache-->>App: 데이터 반환
    else 캐시 미스
        Cache-->>App: 데이터 없음
        App->>DB: ② 조회
        DB-->>App: 데이터 반환
        App->>Cache: ③ 적재
    end
```

애플리케이션이 직접 캐시를 조회하고, 캐시 미스가 나면 직접 DB를 읽은 뒤 그 결과를 캐시에 넣는다.

## 장단점

**장점**

- 자주 조회되는 데이터만 캐시에 남아 메모리 효율적이다.
- 구현이 쉽다.
- 캐시 서버가 죽어도 애플리케이션이 DB를 직접 읽을 수 있어 서비스가 멈추지 않는다.

**단점**

- 첫 요청은 항상 캐시 미스다.
- 데이터가 바뀌었는데 캐시를 처리하지 않으면 옛 값이 남는다.

## 적합한 경우와 부적합한 경우

- **적합**: 특정 데이터가 자주 요청되고 DB가 상대적으로 느린 경우
- **부적합**: 데이터가 자주 바뀌거나 사용 패턴이 매우 분산된 경우

[[캐시/캐시 활용 전략/Read Through.md|Read Through]]는 이 조회·적재 과정을 캐시가 대신 맡는 방식이다.
