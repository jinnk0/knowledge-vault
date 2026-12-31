---
created: 2026-11-13
tags: [데이터베이스, sql, sqld, sql문장종류]
publish: true
---

DDL(Data Definition Language, 데이터 정의어)은 테이블·인덱스·뷰 같은 데이터 구조(스키마) 자체를 정의·변경·삭제하는 [[데이터베이스/SQL/SQL.md|SQL]] 명령어다. 테이블 안의 데이터를 다루는 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]]과 달리, DDL은 데이터를 담는 틀을 다룬다. (출처: 문어CBT SQLD 개념 로드맵)

## 주요 명령어

| 명령 | 하는 일 | 롤백 (Oracle) |
|---|---|---|
| CREATE | 테이블·인덱스·뷰 등 객체를 생성한다 | 불가 |
| ALTER | 기존 객체의 구조를 변경한다 (컬럼 추가 등) | 불가 |
| DROP | 객체 자체를 삭제한다. 구조까지 사라진다 | 불가 |
| TRUNCATE | 테이블의 전체 행을 한 번에 비운다. 구조는 유지된다 | 불가 |
| RENAME | 객체의 이름을 바꾼다 | 불가 |

```sql
CREATE TABLE 주문 (주문번호 NUMBER, 고객명 VARCHAR2(20));
ALTER TABLE 주문 ADD (주문일 DATE);  -- 컬럼 추가
TRUNCATE TABLE 주문;                 -- 행은 모두 지우고 테이블 구조는 남긴다
DROP TABLE 주문;                     -- 테이블 자체를 삭제한다
```

## 암시적 커밋

Oracle에서는 DDL 앞뒤에 [[데이터베이스/SQL/SQL 문장 종류/TCL/암시적 커밋.md|암시적 커밋]]이 실행되어, DDL 자체를 ROLLBACK으로 되돌릴 수 없다. 그래서 같은 "삭제"라도 DML인 DELETE와 DDL인 TRUNCATE·DROP은 롤백 가능 여부가 다르다. 세 명령의 자세한 비교는 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]] 노트에서 다룬다.

## ALTER

[[데이터베이스/SQL/SQL 문장 종류/DDL/ALTER.md|ALTER]]로 값이 이미 든 컬럼의 정의를 바꿀 때는 제약이 걸린다.

## CTAS

조회 결과로 새 테이블을 만드는 방법은 [[데이터베이스/SQL/SQL 문장 종류/DDL/CTAS.md|CTAS]]에서 다룬다.

## Oracle 객체 이름 규칙

Oracle에서 테이블·컬럼 같은 객체 이름을 따옴표 없이 쓰는 경우(비인용 식별자)에는 다음 규칙을 따른다.

- 문자로 시작해야 하며, 숫자로 시작할 수 없다.
- 예약어를 그대로 사용할 수 없다.

큰따옴표로 감싼 인용 식별자는 이 규칙에 예외가 있지만, 대소문자까지 구분되므로 일반적으로 지양한다.

```sql
CREATE TABLE 2024주문 (번호 NUMBER);    -- 오류: 숫자로 시작
CREATE TABLE 주문2024 (번호 NUMBER);    -- 가능
CREATE TABLE "2024주문" (번호 NUMBER);  -- 가능하지만, 이후에도 항상 "2024주문"으로 써야 한다
```
