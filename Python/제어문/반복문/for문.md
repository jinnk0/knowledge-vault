---
created: 2026-12-31
tags: [python, 제어문, 반복문]
publish: true
---

for문은 주어진 순서형 데이터(시퀀스)의 요소를 차례로 순회하는 [[Python/제어문/반복문/반복문.md|반복문]]이다.

```python
my_list = [1, 2, 3]
for num in my_list:
    print(num)
# 1, 2, 3 출력
```

## range 함수

`range` 함수를 사용하면 숫자 시퀀스를 순회할 수 있다. `range` 함수는 지정된 범위의 숫자가 담긴 시퀀스를 반환하며, 0부터 시작한다. Python 2의 `range`는 [[Python/자료형/컬렉션/리스트/리스트.md|리스트]]를, `xrange`는 더 효율적인 이터레이터를 반환했으나, Python 3의 `range`는 `xrange`처럼 동작한다. (출처: [Python 공식 문서 - What's New In Python 3.0](https://docs.python.org/3/whatsnew/3.0.html))

```python
# 0, 1, 2, 3, 4 출력
for i in range(5):
    print(i)

# 2, 3, 4 출력
for i in range(2, 5):
    print(i)

# 2, 4, 6 출력
for i in range(2, 8, 2):
    print(i)
```
