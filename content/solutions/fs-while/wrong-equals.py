# should fail: repeats
answer = input("Are we there yet? ")
while answer == "yes":
    answer = input("Are we there yet? ")
print("Hooray!")
