---
created: 2026-12-31
tags: [데이터베이스, sql, 제약조건, 무결성제약, sqld]
publish: true
---

NOT NULL은 컬럼에 [[데이터베이스/NULL.md|NULL]]을 넣지 못하게 금지하는 [[데이터베이스/SQL/제약조건/무결성 제약/무결성 제약.md|무결성 제약]]이다. UNIQUE나 CHECK만으로는 NULL이 막히지 않으므로, NULL까지 막으려면 NOT NULL을 함께 지정한다.
