# Another correct answer: one length-check function used for every detail, and comma-separated records.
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


def add_pet():
    pet_id = get_text("Pet ID (5 characters, e.g. P0107): ", 5, 5)
    full_name = get_text("Full name (up to 30 characters): ", 1, 30)
    nickname = get_text("Nickname (up to 15 characters): ", 1, 15)
    species = get_text("Species (up to 15 characters): ", 1, 15)
    born = get_text("Date of birth (DD/MM/YYYY): ", 10, 10)
    size = get_text("Size (up to 10 characters): ", 1, 10)
    description = get_text("Description (up to 50 characters): ", 1, 50)
    record = [pet_id, full_name, nickname, species, born, size, description]
    with open(PET_FILE, "a") as pet_file:
        pet_file.write(",".join(record) + "\n")
    print("Pet", pet_id, "saved.")


def find_pet():
    search = input("Pet ID to find: ")
    labels = ["Pet ID", "Full name", "Nickname", "Species", "Date of birth", "Size", "Description"]
    try:
        with open(PET_FILE, "r") as pet_file:
            for line in pet_file:
                fields = line.strip().split(",")
                if fields[0] == search:
                    for position in range(len(labels)):
                        print(labels[position] + ":", fields[position])
                    return
        print("Pet", search, "was not found.")
    except FileNotFoundError:
        print("There are no pets on file yet.")


choice = ""
while choice != "3":
    print("1 Add a pet   2 Find a pet   3 Exit")
    choice = input("Choice: ")
    if choice == "1":
        add_pet()
    elif choice == "2":
        find_pet()
    elif choice != "3":
        print("Please choose 1, 2 or 3.")
