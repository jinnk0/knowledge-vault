---
created: 2026-12-31
tags: [python, 자료형, 문자열, 문자열포맷팅]
publish: true
---

C 스타일 포맷팅은 C 언어처럼 `%` [[Python/연산자/연산자.md|연산자]]로 [[Python/자료형/문자열/문자열.md|문자열]]에 값을 끼워 넣는 [[Python/자료형/문자열/문자열 포맷팅/문자열 포맷팅.md|포맷팅]] 방식이다. 포맷 문자열(일반 텍스트와 `%s`, `%d` 같은 인자 지정자가 포함된 문자열)과 [[Python/자료형/컬렉션/튜플.md|튜플]]로 묶인 변수 집합을 `%`로 연결한다.

```python
my_string = "InterviewBit"
print("Hello %s" % my_string)
# 출력: "Hello InterviewBit"
```

인자 지정자가 두 개 이상이면 튜플을 사용한다.

```python
qty = 10
item_name = "chocolate"
rs = 100
s = "You can buy %d %s in %d rupees"
print(s % (qty, item_name, rs))
# 출력: "You can buy 10 chocolate in 100 rupees"
```

문자열이 아닌 객체도 `%s`로 포맷팅할 수 있다. 이때 해당 객체의 `str` 메서드가 반환하는 문자열이 삽입된다. (`repr` 메서드가 반환하는 문자열을 삽입하려면 `%r`을 쓴다.)

## 인자 지정자

기본 인자 지정자는 다음과 같다.

| 지정자 | 넣는 값 |
|---|---|
| `%s` | 문자열(또는 문자열 표현을 가진 모든 객체) |
| `%d` | 정수 |
| `%f` | 부동 소수점 숫자 |
| `%.<숫자>f` | 소수점 아래 자릿수가 고정된 부동 소수점 숫자 |
| `%x` / `%X` | 16진수 표현의 정수(소문자/대문자) |
