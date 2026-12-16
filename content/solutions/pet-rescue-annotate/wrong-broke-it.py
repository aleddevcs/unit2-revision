# should fail: still-works
# Pets program: stores a pet's details in pets.txt, then finds a pet by its ID.
# Each pet is one line of the file: its seven details separated by commas.

PET_FILE = "pets.txt"  # one place to change the file name if it ever moves


# Length check: keeps asking until the answer is from shortest to longest characters,
# so every detail fits the size planned for it. Returns the valid answer.
def get_text(prompt, shortest, longest):
    valid = False  # nothing valid typed yet, so the loop runs at least once
    while valid == False:
        text = input(prompt)
        if len(text) < shortest:  # too short (also catches a blank answer)
            print("Too short: type at least", shortest, "characters.")
        elif len(text) > longest:  # too long to store
            print("Too long: type no more than", longest, "characters.")
        else:
            valid = True  # passed both checks, so the loop ends
    return text


# Stores one pet. "a" (append) creates pets.txt if it isn't there yet,
# and adds to the end so the pets already stored are kept.
def save_pet(record):
    with open(PET_FILE, "a") as pet_file:
        # join() puts commas between the details; "\n" ends the record's line
        pet_file.write(" ".join(record) + "\n")
    print("Pet", record[0], "saved.")  # confirms the save to the user


# Serial search: reads the file one record at a time, looking for the pet ID.
# Returns that pet's list of details, or None if no record matches.
def find_pet(pet_id):
    with open(PET_FILE, "r") as pet_file:
        for line in pet_file:
            # strip() removes the "\n"; split(",") separates the seven fields
            fields = line.strip().split(",")
            if fields[0] == pet_id:  # the ID is the first field
                return fields
    return None  # only reached after checking every record


# Shows a pet's details neatly, one labelled detail per line.
def show_pet(fields):
    labels = ["Pet ID", "Full name", "Nickname", "Species", "Date of birth", "Size", "Description"]
    for position in range(len(labels)):
        print(labels[position] + ":", fields[position])


# Main program: input each detail with its length check, then store the pet.
pet_id = get_text("Pet ID (5 characters, e.g. P0107): ", 5, 5)
full_name = get_text("Full name (up to 30 characters): ", 1, 30)
nickname = get_text("Nickname (up to 15 characters): ", 1, 15)
species = get_text("Species (up to 15 characters): ", 1, 15)
born = get_text("Date of birth (DD/MM/YYYY): ", 10, 10)
size = get_text("Size (up to 10 characters): ", 1, 10)
description = get_text("Description (up to 50 characters): ", 1, 50)
save_pet([pet_id, full_name, nickname, species, born, size, description])

# Then retrieve a pet: find it by ID and show it, or say it isn't on file.
search = get_text("Pet ID to find: ", 5, 5)
found = find_pet(search)
if found == None:
    print("Pet", search, "was not found.")
else:
    show_pet(found)
