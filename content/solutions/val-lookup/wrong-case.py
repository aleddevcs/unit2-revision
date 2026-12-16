# should fail: accepts-lowercase
allowed_species = ["Dog", "Cat", "Rabbit"]

valid = False
while valid == False:
    species = input("Species: ")
    if species not in allowed_species:
        print("Species must be Dog, Cat or Rabbit.")
    else:
        species = species.capitalize()
        valid = True
print("Species saved:", species)
