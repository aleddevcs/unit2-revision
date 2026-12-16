# should fail: rejects-bad-length
def get_name():
    valid = False
    while valid == False:
        name = input("Item name: ")
        if len(name) == 0:
            print("The name can't be blank.")
        elif len(name) > 20:
            print("The name can't be more than 20 characters.")
        else:
            valid = True
        return name

print("Saved:", get_name())
