---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, ddl, sqld]
publish: true
---

CTAS(`CREATE TABLE ... AS SELECT`)는 조회 결과를 그대로 새 테이블로 빠르게 복제하는 [[데이터베이스/SQL/SQL 문장 종류/DDL/DDL.md|DDL]] 방법이다. 테이블의 구조와 데이터를 함께 복제한다.

```sql
-- 주문 테이블의 구조와 데이터를 주문_백업으로 복제
CREATE TABLE 주문_백업 AS SELECT * FROM 주문;
```

다만 Oracle의 CTAS는 대부분의 [[데이터베이스/SQL/제약조건/제약조건.md|제약조건]]을 가져오지 않는다.

| 복제되는 것 | 복제되지 않는 것 |
|---|---|
| 테이블 구조, 데이터, 일부 명시적 NOT NULL 제약 | PK, FK, UNIQUE, CHECK, DEFAULT, 인덱스, 트리거 |

NOT NULL은 원본 컬럼을 식 없이 그대로 선택하는 등 조건을 충족하면 이어질 수 있다. 그 밖의 제약과 인덱스는 복제 후 필요한 만큼 따로 만들어야 한다.
