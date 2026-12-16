# should fail: accepts-highest
valid = False
while valid == False:
    age = input("Enter age: ")
    if not age.isdigit():
        print("Enter numbers only.")
    elif int(age) < 1 or int(age) >= 20:
        print("Age must be between 1 and 20.")
    else:
        valid = True
print("Age saved:", int(age))
