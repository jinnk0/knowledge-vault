---
created: 2026-12-12
tags: [데이터베이스, sql, sqld]
publish: true
---

SQL 문장 종류는 [[데이터베이스/SQL/SQL.md|SQL]] 문장을 하는 일에 따라 나눈 분류로, 데이터 조작어(DML), 데이터 정의어(DDL), 데이터 제어어(DCL), 트랜잭션 제어어(TCL)의 네 가지다.

| 종류 | 명령어 |
|---|---|
| [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md\|데이터 조작어 (DML, Data Manipulation Language)]] | SELECT, INSERT, UPDATE, DELETE, MERGE |
| [[데이터베이스/SQL/SQL 문장 종류/DDL/DDL.md\|데이터 정의어 (DDL, Data Definition Language)]] | CREATE, ALTER, DROP, TRUNCATE, RENAME |
| [[데이터베이스/SQL/SQL 문장 종류/DCL/DCL.md\|데이터 제어어 (DCL, Data Control Language)]] | GRANT, REVOKE |
| [[데이터베이스/SQL/SQL 문장 종류/TCL/TCL.md\|트랜잭션 제어어 (TCL, Transaction Control Language)]] | COMMIT, ROLLBACK, SAVEPOINT |

- **[[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]]**: 데이터를 다루는 명령어다. [[데이터베이스/SQL/SELECT/SELECT.md|SELECT]]는 데이터베이스에 들어 있는 데이터를 조회하거나 검색하는 명령어로, RETRIEVE라고도 한다. INSERT, UPDATE, DELETE는 테이블에 들어 있는 데이터에 변형을 가하는 명령어로, 테이블의 새로운 행에 데이터를 집어넣거나 원하지 않는 데이터를 삭제하거나 수정한다.
- **[[데이터베이스/SQL/SQL 문장 종류/DDL/DDL.md|DDL]]**: 테이블과 같은 데이터 구조를 정의하는 명령어다. 그러한 구조를 생성(CREATE)하거나, 변경(ALTER)하거나, 삭제(DROP)하거나, 전체 행을 비우거나(TRUNCATE), 이름을 바꾸는(RENAME) 데 쓴다.
- **[[데이터베이스/SQL/SQL 문장 종류/DCL/DCL.md|DCL]]**: 데이터베이스에 접근하고 객체들을 사용하도록 권한을 주고(GRANT) 회수하는(REVOKE) 명령어다.
- **[[데이터베이스/SQL/SQL 문장 종류/TCL/TCL.md|TCL]]**: 논리적인 작업 단위를 묶어서, DML로 조작한 결과를 작업 단위(트랜잭션)별로 제어하는 명령어다.

데이터를 조회만 하는 SELECT를 DML에서 분리해 DQL(Data Query Language, 데이터 질의어)로 따로 분류하기도 한다. 이 경우 SQL 문장은 DDL, DML, DQL, DCL, TCL의 다섯 가지가 된다.
