---
created: 2026-12-31
tags: [python, 자료형, 문자열, 문자열포맷팅]
publish: true
---

f-strings는 [[Python/자료형/문자열/문자열.md|문자열]] 리터럴 앞에 `f`를 붙이고, 리터럴 안에 직접 Python 표현식을 넣어 값을 끼워 넣는 [[Python/자료형/문자열/문자열 포맷팅/문자열 포맷팅.md|포맷팅]] 방식이다. PEP 498에서 도입된 **Literal String Interpolation** 메커니즘이다.

`str.format()`과 비슷하게 동작하지만, 값을 인자로 따로 넘기지 않고 리터럴 안에 바로 쓰므로 더 간결하다.

```python
name = 'Tushar'
age = 23
print(f"Hello, My name is {name} and I'm {age} years old.")
# 출력: Hello, My name is Tushar and I'm 23 years old.
```

f-strings는 가장 널리 쓰이는 두 포맷팅 방식인 `%` 포맷팅, `str.format()`보다 실행 속도가 빠르다. (출처: [Real Python - F-Strings Speed Considerations & Performance](https://realpython.com/lessons/f-strings-speed-considerations-performance/))
