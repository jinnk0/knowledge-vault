---
created: 2026-12-12
tags: [데이터베이스, sql, sqld, 계층형질의]
publish: true
---

재귀 CTE는 SQL Server에서 CTE(Common Table Expression)를 재귀 호출해 [[데이터베이스/SQL/계층형 질의/계층형 질의.md|계층형 질의]]의 계층 구조를 전개하는 방식이다. 먼저 앵커 멤버를 실행하여 기본 결과 집합을 만들고, 이후 재귀 멤버를 지속적으로 실행한다.

```sql
WITH 조직도 AS (
    -- 앵커 멤버: 기본 결과 집합(루트)
    SELECT 사원번호, 이름, 관리자번호, 1 AS 레벨
    FROM 사원
    WHERE 관리자번호 IS NULL
    UNION ALL
    -- 재귀 멤버: 직전 결과의 부하 직원을 찾아 계속 실행된다
    SELECT E.사원번호, E.이름, E.관리자번호, C.레벨 + 1
    FROM 사원 E
    JOIN 조직도 C ON E.관리자번호 = C.사원번호
)
SELECT * FROM 조직도;
```

계층형 데이터를 FROM 절에서 같은 테이블끼리 직접 연결해 조회할 때는 [[데이터베이스/SQL/조인/셀프 조인.md|셀프 조인]]을 쓴다.
