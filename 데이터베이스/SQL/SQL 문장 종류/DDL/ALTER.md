---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, ddl, sqld]
publish: true
---

ALTER는 기존 객체의 구조를 변경하는 [[데이터베이스/SQL/SQL 문장 종류/DDL/DDL.md|DDL]] 명령어다. 컬럼을 더하고 빼는 것 말고도 컬럼의 정의를 바꿀 수 있는데, 값이 이미 든 컬럼을 바꿀 때는 제약이 걸린다.

- **컬럼 크기 축소**: 데이터가 없으면 자유롭게 줄일 수 있지만, 이미 저장된 값보다 작게는 줄일 수 없다.
- **DEFAULT 변경**: DEFAULT를 바꿔도 이미 저장된 행에는 소급 적용되지 않는다. 변경 이후에 삽입되는 행부터 새 기본값이 적용된다.
- **NOT NULL 추가**: NOT NULL을 새로 걸 때 그 컬럼에 이미 [[데이터베이스/NULL.md|NULL]]이 있으면 오류가 난다. 먼저 값을 채워야 한다.

```sql
ALTER TABLE 사원 MODIFY (이름 VARCHAR2(10));       -- 10자보다 긴 이름이 있으면 오류
ALTER TABLE 사원 MODIFY (상태 DEFAULT 'Y');        -- 기존 행의 상태 값은 그대로다
UPDATE 사원 SET 전화번호 = '없음' WHERE 전화번호 IS NULL;
ALTER TABLE 사원 MODIFY (전화번호 NOT NULL);       -- NULL을 먼저 채운 뒤에 건다
```
