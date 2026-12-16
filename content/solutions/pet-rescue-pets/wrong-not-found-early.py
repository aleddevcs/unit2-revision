# should fail: finds-new-pet
PET_FILE = "pets.txt"


def get_text(prompt, shortest, longest):
    valid = False
    while valid == False:
        text = input(prompt)
        if len(text) < shortest:
            print("Too short: type at least", shortest, "characters.")
        elif len(text) > longest:
            print("Too long: type no more than", longest, "characters.")
        else:
            valid = True
    return text


def save_pet(record):
    with open(PET_FILE, "a") as pet_file:
        pet_file.write(",".join(record) + "\n")
    print("Pet", record[0], "saved.")


def find_pet(pet_id):
    with open(PET_FILE, "r") as pet_file:
        for line in pet_file:
            fields = line.strip().split(",")
            if fields[0] == pet_id:
                return fields
            else:
                return None


def show_pet(fields):
    labels = ["Pet ID", "Full name", "Nickname", "Species", "Date of birth", "Size", "Description"]
    for position in range(len(labels)):
        print(labels[position] + ":", fields[position])


pet_id = get_text("Pet ID (5 characters, e.g. P0107): ", 5, 5)
full_name = get_text("Full name (up to 30 characters): ", 1, 30)
nickname = get_text("Nickname (up to 15 characters): ", 1, 15)
species = get_text("Species (up to 15 characters): ", 1, 15)
born = get_text("Date of birth (DD/MM/YYYY): ", 10, 10)
size = get_text("Size (up to 10 characters): ", 1, 10)
description = get_text("Description (up to 50 characters): ", 1, 50)
save_pet([pet_id, full_name, nickname, species, born, size, description])

search = get_text("Pet ID to find: ", 5, 5)
found = find_pet(search)
if found == None:
    print("Pet", search, "was not found.")
else:
    show_pet(found)
