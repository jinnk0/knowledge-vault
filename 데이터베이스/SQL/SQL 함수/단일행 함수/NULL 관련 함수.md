---
created: 2026-12-12
tags: [데이터베이스, sql, sql함수, sqld, 단일행함수]
publish: true
---

NULL 관련 함수는 [[데이터베이스/NULL.md|NULL]]을 처리하기 위한 함수다. [[데이터베이스/SQL/SQL 함수/단일행 함수/단일행 함수.md|단일행 함수]]의 다섯 가지 종류 중 하나다.

| 함수                    | 설명                                                   |
| --------------------- | ---------------------------------------------------- |
| NVL/ISNULL(식1, 식2)    | 식1이 NULL이면 식2를 반환하고, 아니면 식1을 반환한다.                   |
| NULLIF(식1, 식2)        | 두 식이 같으면 NULL을, 다르면 식1을 반환한다.                        |
| COALESCE(식1, 식2, ...) | 나열된 식 중 NULL이 아닌 첫 번째 값을 반환한다. 모두 NULL이면 NULL을 반환한다. |

COALESCE는 인자를 여러 개 받을 수 있는 NVL의 확장판이라고 볼 수 있다. 값에 따라 서로 다른 결과를 반환해야 할 때는 [[데이터베이스/SQL/CASE 표현식/CASE 표현식.md|CASE 표현식]]이나 Oracle의 DECODE 함수를 쓴다.

```sql
SELECT NVL(NULL, 0),            -- 0
       NULLIF(100, 100),        -- NULL
       NULLIF(100, 200),        -- 100
       COALESCE(NULL, NULL, 3)  -- 3
FROM DUAL;
```
