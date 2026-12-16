# should fail: shows-count
# Opens the file with "w" instead of "a", so saving wipes the other items.
# College cafe stock
# This program adds one item to stockDetails.txt, then shows how many
# items are on file. Two parts are missing: each is marked with ...

STOCK_FILE = "stockDetails.txt"


def add_item(item_id, name, expiry):
    # Pad each field to 20 characters so every record is the same width
    record = item_id.ljust(20) + name.ljust(20) + expiry.ljust(20)
    with open(STOCK_FILE, "w") as stock_file:
        stock_file.write(record + "\n")


def count_items():
    count = 0
    with open(STOCK_FILE, "r") as stock_file:
        for line in stock_file:
            count = count + 1
    return count


item_id = input("Item ID: ")
name = input("Item name: ")
expiry = input("Expiry date (DD/MM/YYYY): ")
add_item(item_id, name, expiry)
print("Saved.")
print("Items on file:", count_items())
