---
created: 2026-11-13
tags: [데이터베이스, sql, sqld, sql문장종류]
publish: true
---

TCL(Transaction Control Language, 트랜잭션 제어어)은 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]]로 조작한 결과를 [[데이터베이스/트랜잭션/트랜잭션.md|트랜잭션]] 단위로 확정하거나 취소하는 [[데이터베이스/SQL/SQL.md|SQL]] 명령어다.

## 명령어

| 명령 | 하는 일 |
|---|---|
| COMMIT | 지금까지의 변경을 영구 확정한다 |
| ROLLBACK | 마지막 COMMIT 시점으로 되돌린다 |
| [[데이터베이스/SQL/SQL 문장 종류/TCL/SAVEPOINT.md\|SAVEPOINT]] | 중간 저장점을 표시한다 (부분 롤백용) |

COMMIT, ROLLBACK, SAVEPOINT는 권한이 아니라 트랜잭션의 확정과 취소를 다루므로 TCL이다. 일부 교재는 이들을 DCL에 묶기도 하지만, SQLD에서는 권한을 다루는 [[데이터베이스/SQL/SQL 문장 종류/DCL/DCL.md|DCL]](GRANT, REVOKE)과 구분해 TCL로 분류한다.

## 암시적 커밋

Oracle에서는 DDL 앞뒤에 [[데이터베이스/SQL/SQL 문장 종류/TCL/암시적 커밋.md|암시적 커밋]]이 일어나 직전 DML의 변경도 함께 확정된다.

## 트랜잭션

TCL이 제어하는 [[데이터베이스/트랜잭션/트랜잭션.md|트랜잭션]]은 [[데이터베이스/트랜잭션/ACID.md|ACID]]라는 네 가지 성질을 갖는다.

