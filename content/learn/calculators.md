Calculator programs have come up in past papers in two ways: **completing** a calculator you're given, and **building** one from scratch that also stores its last result. They bring together arithmetic, validation and files.

### Arithmetic in Python

| Maths | Python | Example | Result |
| --- | --- | --- | --- |
| add | `+` | `7 + 2` | `9` |
| subtract | `-` | `7 - 2` | `5` |
| multiply | `*` | `7 * 2` | `14` |
| divide | `/` | `7 / 2` | `3.5` |
| whole-number divide | `//` | `7 // 2` | `3` |
| remainder | `%` | `7 % 2` | `1` |

- `input()` always gives text. Use `int()` for whole numbers or `float()` for decimals before doing any maths.
- Dividing by 0 crashes the program. Check first: `if second == 0:`.

### Choosing the operation

```python
def work_out(first, operator, second):
    if operator == "+":
        answer = first + second
    elif operator == "-":
        answer = first - second
    else:
        answer = first * second
    return answer
```

Validate the operator **before** this function runs, so the `else` can only ever be `*`.

### Storing one result

To keep only the latest result, write with `"w"`, which replaces what was there:

```python
def store_answer(answer):
    with open("memory.txt", "w") as memory:
        memory.write(str(answer) + "\n")
    print("Answer stored.")

def get_stored_answer():
    with open("memory.txt", "r") as memory:
        return int(memory.read().strip())
```

`str()` turns the number into text to write it, and `int()` turns it back into a number when it's read.

### A window version

A calculator window has a display and a button for each digit. Each button needs its own command. `lambda` lets every button call the same function with a different digit:

```python
def press(key):
    display.insert(END, key)

for digit in range(10):
    Button(window, text=str(digit), command=lambda d=digit: press(str(d))).grid(row=1 + digit // 3, column=digit % 3)

Button(window, text="Clear", command=lambda: display.delete(0, END)).grid(row=5, column=0)
```

`display.get()` reads what's been typed so far. In the exam, a text calculator and a window calculator can both get full marks if they're clear to use.
