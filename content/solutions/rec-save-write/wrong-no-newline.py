# should fail: appends
pet_id = input("Pet ID: ")
name = input("Name: ")
species = input("Species: ")

# Build a record: pet ID 6 characters wide, name 20, species 10, then a new line.
# Then add it to the end of pets.txt.
record = pet_id.ljust(6) + name.ljust(20) + species.ljust(10)

with open("pets.txt", "a") as file:
    file.write(record)

print("Pet stored successfully.")
