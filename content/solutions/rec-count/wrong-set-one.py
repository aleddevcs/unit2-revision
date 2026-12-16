# should fail: counts
search_title = input("Enter title to count: ").lower()
count = 0

with open("customers.txt", "r") as file:
    for line in file:
        title = line[10:20].strip().lower()
        if title == search_title:
            count = 1

print("Number of matching customers:", count)
