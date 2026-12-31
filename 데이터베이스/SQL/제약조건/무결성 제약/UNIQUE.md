---
created: 2026-12-31
tags: [데이터베이스, sql, 제약조건, 무결성제약, sqld]
publish: true
---

UNIQUE는 값의 중복을 금지하는 [[데이터베이스/SQL/제약조건/무결성 제약/무결성 제약.md|무결성 제약]]이다. 중복은 막지만 항상 NOT NULL인 것은 아니다. Oracle의 고유키는 NULL을 허용하며, NULL 처리 방식은 DBMS마다 다르다. 예를 들어 SQL Server의 UNIQUE 제약은 NULL을 하나만 허용한다. (출처: Microsoft Learn) NULL까지 막으려면 NOT NULL을 함께 지정한다.
