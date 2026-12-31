---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, dml, sqld]
publish: true
---

DELETE는 테이블에서 조건에 맞는 행을 삭제하는 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]] 명령어다. UPDATE나 DELETE에서 [[데이터베이스/SQL/SELECT/WHERE 절.md|WHERE 절]]을 누락하면 테이블의 모든 행에 적용된다.

자식 테이블이 참조하고 있는 부모 행을 DELETE할 때는 외래 키(FK)의 `ON DELETE CASCADE`, `ON DELETE SET NULL` 설정에 따라 처리되며, 이런 옵션이 없으면 삭제가 거부된다. 외래 키와 참조 무결성은 [[데이터베이스/SQL/제약조건/제약조건.md|제약조건]] 노트에서 자세히 다룬다.

같은 "삭제"라도 DDL인 TRUNCATE·DROP과 달리 DELETE는 커밋 전에 롤백할 수 있다. 자세한 비교는 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]] 노트에서 다룬다.
