---
created: 2026-12-31
tags: [python, 자료형, 문자열, 문자열포맷팅]
publish: true
---

`format()` 메서드는 지정된 값을 [[Python/자료형/문자열/문자열.md|문자열]]의 중괄호 `{}` 자리 표시자에 삽입해 새 문자열을 반환하는 [[Python/자료형/문자열/문자열 포맷팅/문자열 포맷팅.md|포맷팅]] 방식이다. 자리 표시자는 이름 지정 인덱스(`{price}`), 숫자 인덱스(`{0}`), 빈 자리 표시자(`{}`) 중 하나를 쓸 수 있다.

```python
qty = 10
item_name = "chocolate"
rs = 100

# 이름 지정 인덱스
s = "You can buy {quantity} {item} in {amt} rupees"
print(s.format(quantity=qty, item=item_name, amt=rs))

# 숫자 인덱스
s = "You can buy {0} {1} in {2} rupees"
print(s.format(qty, item_name, rs))

# 빈 자리 표시자
s = "You can buy {} {} in {} rupees"
print(s.format(qty, item_name, rs))

# 모두 출력: "You can buy 10 chocolate in 100 rupees"
```
