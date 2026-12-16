In Section A you design algorithms in pseudocode. Section B can give you an algorithm and ask you to write it in Python. The algorithm is already worked out: your job is to **translate** it, line by line, and make it run.

### Translating pseudocode

| Pseudocode | Python |
| --- | --- |
| `declare total is integer` | nothing needed: Python makes a variable when you first set it |
| `set total = 0` | `total = 0` |
| `output "Total: ", total` | `print("Total:", total)` |
| `input reading` | `reading = int(input("Reading: "))` (convert numbers!) |
| `if x > 10 then` … `else if` … `else` … `end if` | `if x > 10:` … `elif` … `else:`, with the lines inside indented |
| `while x <> -1` … `end while` | `while x != -1:`, with the lines inside indented |
| `repeat` … `until x = 0` | a `while` loop with a flag (`valid = False` … `while valid == False:`) |
| `x <> y` | `x != y` |
| `x = y` (in a condition) | `x == y` |

The `end if` and `end while` lines have no Python of their own: in Python, the block ends where the indentation ends.

### The stop value pattern

Many algorithms read values until a special **stop value** (also called a rogue value) is typed, like -1 or 999. The input happens **twice**, once before the loop and once at the end of it:

```text
01 set total = 0
02 set count = 0
03 input temperature
04 while temperature <> 999
05     set total = total + temperature
06     set count = count + 1
07     input temperature
08 end while
09 output "Readings: ", count
```

```python
total = 0
count = 0
temperature = int(input("Temperature (999 to stop): "))
while temperature != 999:
    total = total + temperature
    count = count + 1
    temperature = int(input("Temperature (999 to stop): "))
print("Readings:", count)
```

Why twice? The first input gives the loop something to check. The one at the end reads the next value, so the loop checks it before using it. That way the stop value is never added to the total.

### Counting in bands

To count how many values fall in each band, keep one counter per band and add to the right one:

```python
if temperature < 10:
    cold = cold + 1
elif temperature <= 25:
    mild = mild + 1
else:
    hot = hot + 1
```

Check the boundaries against the algorithm: `<` and `<=` matter. With `elif`, each value goes in exactly one band.

### Tips

- Translate a few lines, run it, then add more. Don't type the whole thing and hope.
- Keep the algorithm's variable names, so it's easy to check your Python against it.
- Add validation where the algorithm says the input must be valid. It's often worth marks of its own.
