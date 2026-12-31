---
created: 2026-12-11
tags: [캐시, 캐시활용전략, 캐시읽기전략]
publish: true
---

Read Through는 [[캐시/캐시 활용 전략/캐시 읽기 전략/캐시 읽기 전략.md|읽기 전략]]으로, 애플리케이션은 캐시에만 요청하고, 캐시(라이브러리)가 미스 시 DB를 읽어 채운다.

```mermaid
sequenceDiagram
    participant App as 애플리케이션
    participant Cache as 캐시(라이브러리)
    participant DB as DB
    App->>Cache: ① 요청
    alt 캐시 히트
        Cache-->>App: 데이터 반환
    else 캐시 미스
        Cache->>DB: ② 조회
        DB-->>Cache: 데이터 반환
        Cache->>Cache: ③ 적재
        Cache-->>App: 데이터 반환
    end
```

[[캐시/캐시 활용 전략/캐시 읽기 전략/Cache Aside.md|Cache Aside]]와 달리 애플리케이션은 DB를 직접 읽지 않는다.

## 장단점

**장점**

- 애플리케이션 코드가 단순해진다.

**단점**

- 캐시에 DB 접근 권한이 필요하다.
- 구성이 복잡하다.
- 캐시 장애가 전체 장애로 번지기 쉽다.

## 적합한 경우

미스, 적재, 갱신을 애플리케이션이 직접 관리하고 싶지 않은 경우에 적합하다.
