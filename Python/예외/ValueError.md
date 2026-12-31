---
created: 2026-08-24
tags: [python, 예외]
publish: true
---

ValueError는 내장 연산이나 함수가 올바른 자료형(type)의 값을 받았지만, 그 안에 적절하지 않은 값(value)이 담겨 있을 때 발생하는 [[Python/예외/예외.md|예외]]다.

```python
a = "1"
b = "#"
print(int(a) / int(b))
# ValueError: invalid literal for int() with base 10: '#'
```

`"#"`는 `int()`가 받을 수 있는 문자열 자료형이지만, 정수로 바꿀 수 있는 값이 아니어서 ValueError가 발생한다.
