---
created: 2026-12-12
tags: [데이터베이스, sql, sqld, 계층형질의]
publish: true
---

`CONNECT BY`는 Oracle에서 전용 구문(`START WITH`, `CONNECT BY`, `PRIOR`)으로 [[데이터베이스/SQL/계층형 질의/계층형 질의.md|계층형 질의]]를 작성하는 방식이다.

```sql
SELECT LEVEL, 사원번호, 이름, 관리자번호
FROM 사원
START WITH 관리자번호 IS NULL           -- 루트 데이터: 관리자가 없는 김
CONNECT BY PRIOR 사원번호 = 관리자번호  -- 부모 → 자식 방향(순방향) 전개
ORDER SIBLINGS BY 이름;                 -- 같은 LEVEL의 형제끼리 정렬
```

계층형 질의는 다음 구문으로 구성된다.

- **START WITH 절**: 계층 구조 전개의 시작 위치를 지정하는 구문이다. 즉 루트 데이터를 지정한다(액세스).
- **CONNECT BY 절**: 다음에 전개될 자식 데이터를 지정하는 구문이다. 여기에 PRIOR 키워드를 써서 전개 방향을 정한다.
- **ORDER SIBLINGS BY**: 형제 노드(동일 LEVEL) 사이에서 정렬을 수행한다.

## PRIOR

PRIOR는 CONNECT BY 절에 사용되며, 현재 읽은 컬럼을 지정한다. PRIOR를 어느 쪽에 붙이느냐에 따라 전개 방향이 달라진다.

| 형태 | 전개 방향 | 이름 |
|---|---|---|
| `PRIOR 자식 = 부모` | 부모 데이터 → 자식 데이터 | 순방향 전개 |
| `PRIOR 부모 = 자식` | 자식 데이터 → 부모 데이터 | 역방향 전개 |

위 사원 테이블에서는 사원번호가 자식 쪽, 관리자번호가 부모 쪽 컬럼이다. 그래서 `CONNECT BY PRIOR 사원번호 = 관리자번호`는 방금 읽은 행의 사원번호를 관리자번호로 가진 행, 즉 부하 직원을 찾아 내려가는 순방향 전개다.

```sql
-- 역방향 전개: 최에서 출발해 관리자 방향으로 올라간다 (최 → 이 → 김)
SELECT 사원번호, 이름
FROM 사원
START WITH 이름 = '최'
CONNECT BY PRIOR 관리자번호 = 사원번호;
```

PRIOR 키워드는 CONNECT BY 절뿐만 아니라 SELECT 절, WHERE 절에서도 사용할 수 있다.

## WHERE 절의 역할

Oracle의 계층형 질의에서 [[데이터베이스/SQL/SELECT/WHERE 절.md|WHERE 절]]은 모든 전개를 진행한 이후에 적용되는 필터 조건으로, 조건을 만족하는 데이터만 추출하는 데 활용된다. 따라서 WHERE 절로 특정 행을 걸러내도 계층 전개 자체에는 영향을 주지 않는다.
