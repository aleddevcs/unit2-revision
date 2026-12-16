sizes = ["Small", "Medium", "Large"]

valid = False
while valid == False:
    size = input("Size: ")
    if size.capitalize() not in sizes:
        print("Size must be Small, Medium or Large.")
    else:
        size = size.capitalize()
        valid = True

print("Size saved:", size)
