---
created: 2026-08-07
tags: [numpy, python]
publish: true
---

NumPy 배열은 [[NumPy/NumPy.md|NumPy]]에서 쓰는 자료구조로, [[Python/Python.md|Python]]의 [[Python/자료형/컬렉션/리스트/리스트.md|리스트]] 대신 쓸 수 있으며 속도가 빠르고 다루기 쉽다. 배열 전체에 대해 한 번에 연산을 수행할 수 있다.

NumPy의 배열 객체는 `ndarray`라 부르며, `array()` 함수로 생성한다.

```python
import numpy as np
my_arr = np.array([1, 2, 3, 4, 5])

print(my_arr)
print(type(my_arr))
# numpy.ndarray
```

`ndim` 속성은 배열의 차원 수를 반환한다.

```python
import numpy as np

a = np.array(42)
b = np.array([1, 2, 3, 4, 5])
c = np.array([[1, 2, 3], [4, 5, 6]])
d = np.array([[[1, 2, 3], [4, 5, 6]], [[1, 2, 3], [4, 5, 6]]])

print(a.ndim) # 0
print(b.ndim) # 1
print(c.ndim) # 2
print(d.ndim) # 3
```

## 요소 접근

1차원 배열은 리스트와 동일하게 인덱싱한다.

```python
import numpy as np

my_arr = np.array([1, 2, 3, 4])
print(my_arr[0]) # 1
```

2차원 배열은 차원과 요소 인덱스를 쉼표로 구분해서 접근한다.

```python
import numpy as np

my_arr = np.array([[1,2,3,4,5], [6,7,8,9,10]])
print(my_arr[1, 4]) # 10 (2번째 차원의 5번째 요소)
```

음수 인덱싱으로 뒤에서부터 접근할 수도 있다.

```python
import numpy as np

my_arr = np.array([[1,2,3,4,5], [6,7,8,9,10]])
print(my_arr[1, -1]) # 10 (2번째 차원의 마지막 요소)
```

## 배열 검색

`np.where()` 함수로 특정 값과 일치하는 인덱스를 모두 찾을 수 있다.

```python
import numpy as np

my_arr = np.array([1, 2, 3, 4, 5, 4, 4])

x = np.where(my_arr == 4)
print(x) # 4가 위치한 모든 인덱스
```
