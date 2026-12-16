# College cafe orders
# get_quantity() should keep asking until the quantity is a whole number from 1 to 20.
# Fill in the gap marked with ... and don't change the other lines.


def get_quantity():
    valid = False
    while valid == False:
        quantity = input("Quantity (1-20): ")
        ...  # Check the quantity here. Set valid = True only when it's right.
    return int(quantity)


# Main program
item = input("Item: ")
quantity = get_quantity()
print("Order:", quantity, "x", item)
