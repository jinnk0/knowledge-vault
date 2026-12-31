---
created: 2026-12-31
tags: [데이터베이스, sql, 제약조건, 무결성제약, sqld]
publish: true
---

CHECK는 조건식이 FALSE인 값을 거부하는 [[데이터베이스/SQL/제약조건/무결성 제약/무결성 제약.md|무결성 제약]]이다. Oracle의 CHECK는 조건이 FALSE면 거부하지만, [[데이터베이스/NULL.md|NULL]]이 끼어 UNKNOWN이 되면 통과시킨다. 그래서 `CHECK (COL > 0)`에 NULL을 넣으면 입력이 성공하며, NULL을 막으려면 NOT NULL도 지정해야 한다. 반대로 AND 조건에서 한쪽이 FALSE면 다른 쪽이 UNKNOWN이어도 전체가 FALSE이므로 거부된다.
