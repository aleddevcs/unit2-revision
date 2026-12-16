Programs in the exam usually **store** data in a text file and **retrieve** it later, so it's still there next time the program runs. Each line of the file is one **record**, with its **fields** separated by commas, like `AB12CD,Red,2026`.

### Opening a file

Always use `with open(...)`. Python closes the file for you at the end of the block, even if something goes wrong.

| Mode | What it does |
| --- | --- |
| `"r"` | read the file (it must already exist) |
| `"a"` | **append**: add to the end, keeping what's there |
| `"w"` | **write**: empty the file first, then write |

Use `"a"` to add a record. Use `"w"` only when you want to replace everything, for example to store just the last result.

### Saving a record

```python
def save_permit(registration, colour):
    with open("permits.txt", "a") as permits:
        permits.write(registration + "," + colour + "\n")
```

- The comma separates the fields, so they can be split apart again.
- `"\n"` ends the line. Without it, the next record joins this one.
- Numbers must be turned into text first: `str(year)`.

### Reading records back

```python
def count_colour(colour):
    count = 0
    with open("permits.txt", "r") as permits:
        for line in permits:
            fields = line.strip().split(",")
            if fields[1] == colour:
                count = count + 1
    return count
```

- `for line in permits:` visits each line once.
- `.strip()` removes the `"\n"` from the end, and `.split(",")` makes a list: `["AB12CD", "Red"]`. `fields[0]` is the first field and `fields[1]` the second.
- Everything read from a file is **text**. To compare numbers, convert with `int(fields[2])`, or `"9"` will count as bigger than `"10"`.

### Searching

To find one record, return as soon as you find it. Only after the loop has checked **every** line do you know it isn't there:

```python
def find_colour(registration):
    with open("permits.txt", "r") as permits:
        for line in permits:
            fields = line.strip().split(",")
            if fields[0] == registration:
                return fields[1]
    return "Not found"
```

### Common mistakes

- Opening with `"w"` when you meant `"a"`, which wipes earlier records.
- Forgetting `"\n"`, so every record ends up on one line.
- `return "Not found"` in an `else` inside the loop, which gives up after the first line.
- Comparing the whole line (`line == registration`) instead of one field.
- Comparing numbers as text after reading them.
