# should fail: returns-age, uses-it
def get_age():
    age = int(input("Age: "))
    print(age)


age = get_age()
print("Next year you will be", age + 1)
